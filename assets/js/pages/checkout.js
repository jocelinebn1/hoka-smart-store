import { initApp, escapeHtml, formatIdr } from "../app.js";
import { getFlags, getSessionUser, loadJson } from "../store.js";
import { computeCartSummary, getCart, getCheckoutPref, setCheckoutPref } from "../cart.js";
import { placeOrder } from "../orders.js";
import { openAuthModal } from "../auth.js";
import { openModal, closeModal } from "../ui/modal.js";
import { showToast } from "../ui/toast.js";
import { iconSvg } from "../ui/icons.js";

const PAYMENT_METHODS = [
  { id: "QRIS", group: "QRIS", desc: "Scan with any Indonesian bank or e-wallet app", badge: "No fee · Fastest" },
  { id: "GoPay", group: "e-wallet", desc: "Pay directly in the GoPay app" },
  { id: "OVO", group: "e-wallet", desc: "Pay with OVO Cash or Points" },
  { id: "DANA", group: "e-wallet", desc: "Pay in the DANA app" },
  { id: "ShopeePay", group: "e-wallet", desc: "Pay in the ShopeePay app" },
  { id: "Kredivo / Akulaku PayLater", group: "PayLater", desc: "Split into 3, 6, or 12 monthly installments", badge: "0% promo > Rp 2M" },
  { id: "Credit / debit card", group: "Card", desc: "Visa, Mastercard, JCB" },
  { id: "Virtual Account", group: "Bank Transfer", desc: "BCA, Mandiri, BNI, BRI, Permata" }
];

async function init() {
  const { config } = await initApp("checkout.html");
  const mount = document.getElementById("checkout-mount");
  if (!mount) return;

  const stores = await loadJson("./assets/js/data/stores.json");
  let step = 1;
  const pref = getCheckoutPref();
  const state = {
    fulfilment: pref.fulfilment || "delivery",
    storeId: pref.storeId || stores[0]?.id || "grand-indonesia",
    address: "Jl. Jend. Sudirman Kav. 52, Jakarta (sample)",
    phone: "+62 812-0000-0000",
    paymentMethod: "QRIS",
    vaBank: "BCA",
    tenor: "3",
    errorMsg: ""
  };

  const render = () => {
    const user = getSessionUser();
    const cart = getCart();

    if (!cart.length) {
      mount.innerHTML = `
        <div class="inline-alert">
          <p>Your basket is empty.</p>
          <a class="btn" href="shop.html">Back to Shop</a>
        </div>
      `;
      return;
    }

    if (!user) {
      mount.innerHTML = `
        <div class="inline-alert">
          <h2>Sign in required for checkout</h2>
          <p class="mu">Your basket is saved. Sign in with a demo persona or create an account to continue.</p>
          <button type="button" class="btn neon" id="co-signin-btn">Sign in to Continue</button>
        </div>
      `;
      mount.querySelector("#co-signin-btn").addEventListener("click", () => {
        openAuthModal({ reason: "Sign in to complete your order.", onSuccess: render });
      });
      return;
    }

    setCheckoutPref({ fulfilment: state.fulfilment, storeId: state.storeId });
    const sum = computeCartSummary(cart, config, user);
    const methods = state.fulfilment === "pickup"
      ? [...PAYMENT_METHODS, { id: "Pay at store", group: "In-store", desc: "Pay at the counter when you collect your order", badge: "Pick-up only" }]
      : PAYMENT_METHODS;

    if (!methods.some((m) => m.id === state.paymentMethod)) {
      state.paymentMethod = "QRIS";
    }

    const smartTip = sum.total >= 2000000
      ? "QRIS is instant with zero fee. Your order also qualifies for Kredivo / Akulaku 0% PayLater installments (orders above Rp 2.000.000)."
      : "QRIS is the fastest option with zero fee across all Indonesian banks and e-wallets.";

    const selectedStore = stores.find((s) => s.id === state.storeId);

    mount.innerHTML = `
      <div class="stepper" role="navigation" aria-label="Checkout steps">
        <span class="step-pill ${step === 1 ? "active" : step > 1 ? "done" : ""}">1. Contact &amp; Fulfilment</span>
        <span class="step-pill ${step === 2 ? "active" : step > 2 ? "done" : ""}">2. Payment Method</span>
        <span class="step-pill ${step === 3 ? "active" : ""}">3. Review &amp; Pay</span>
      </div>

      ${state.errorMsg ? `<div class="inline-alert bad" role="alert">${escapeHtml(state.errorMsg)}</div>` : ""}

      <div class="two-col">
        <div>
          ${step === 1 ? `
            <div class="box" style="margin-top:0">
              <h2>1. Contact &amp; Fulfilment</h2>
              <p class="mu">Signed in as <strong>${escapeHtml(user.name)}</strong> (${escapeHtml(user.email)})</p>
              <div class="field">
                <label for="co-phone">Mobile phone (for delivery / pick-up updates)</label>
                <input id="co-phone" type="tel" value="${escapeHtml(state.phone)}">
              </div>
              <fieldset style="border:1px solid var(--bd);padding:12px;margin-bottom:12px">
                <legend><strong>Fulfilment Method</strong></legend>
                <label style="display:flex;gap:8px;align-items:center;margin-bottom:8px">
                  <input type="radio" name="fulfilment" value="delivery" ${state.fulfilment === "delivery" ? "checked" : ""}>
                  <span><strong>Standard Delivery</strong> — ${sum.shippingFee === 0 ? "Free for members" : formatIdr(config.shipping?.standardFee || 35000)}</span>
                </label>
                <label style="display:flex;gap:8px;align-items:center">
                  <input type="radio" name="fulfilment" value="pickup" ${state.fulfilment === "pickup" ? "checked" : ""}>
                  <span><strong>Pick up at store (BOPIS)</strong> — Ready in ~2 hours · Free</span>
                </label>
              </fieldset>
              ${state.fulfilment === "delivery" ? `
                <div class="field">
                  <label for="co-addr">Delivery Address</label>
                  <textarea id="co-addr" rows="2">${escapeHtml(state.address)}</textarea>
                </div>
              ` : `
                <div class="field">
                  <label for="co-store">Pick-up Store</label>
                  <select id="co-store">
                    ${stores.map((s) => `<option value="${escapeHtml(s.id)}" ${s.id === state.storeId ? "selected" : ""}>${escapeHtml(s.name)} (${escapeHtml(s.city)})</option>`).join("")}
                  </select>
                </div>
              `}
              <button type="button" class="btn neon" id="co-step1-next">Continue to Payment</button>
            </div>
          ` : ""}

          ${step === 2 ? `
            <div class="box" style="margin-top:0">
              <h2>2. Payment Method</h2>
              <div class="ai-box">
                <div class="ai-box-head">
                  <strong>${iconSvg("sparkle", 15)} Smart Payment Tip</strong>
                  <span class="tag">Rule-based</span>
                </div>
                <p style="margin:0;font-size:14px">${escapeHtml(smartTip)}</p>
              </div>
              <div role="radiogroup" aria-label="Payment methods">
                ${methods.map((m) => `
                  <label class="pm-card">
                    <input type="radio" name="co-pm" value="${escapeHtml(m.id)}" ${state.paymentMethod === m.id ? "checked" : ""}>
                    <span>
                      <strong>${escapeHtml(m.id)}</strong>
                      <small style="display:block" class="mu">${escapeHtml(m.group)} · ${escapeHtml(m.desc)}</small>
                    </span>
                    ${m.badge ? `<em>${escapeHtml(m.badge)}</em>` : ""}
                  </label>
                `).join("")}
              </div>
              ${state.paymentMethod === "Virtual Account" ? `
                <div class="field" style="margin-top:10px">
                  <label for="co-va-bank">Select Bank</label>
                  <select id="co-va-bank">
                    ${["BCA", "Mandiri", "BNI", "BRI", "Permata"].map((b) => `<option ${state.vaBank === b ? "selected" : ""}>${b}</option>`).join("")}
                  </select>
                </div>
              ` : ""}
              ${state.paymentMethod.includes("PayLater") ? `
                <div class="field" style="margin-top:10px">
                  <label for="co-tenor">Installment Plan</label>
                  <select id="co-tenor">
                    <option value="3" ${state.tenor === "3" ? "selected" : ""}>3 months (0% promo)</option>
                    <option value="6" ${state.tenor === "6" ? "selected" : ""}>6 months (0% promo)</option>
                    <option value="12" ${state.tenor === "12" ? "selected" : ""}>12 months</option>
                  </select>
                </div>
              ` : ""}
              <div style="display:flex;gap:10px;margin-top:14px">
                <button type="button" class="btn alt" id="co-step2-back">Back</button>
                <button type="button" class="btn neon" id="co-step2-next">Review Order</button>
              </div>
            </div>
          ` : ""}

          ${step === 3 ? `
            <div class="box" style="margin-top:0">
              <h2>3. Review &amp; Pay</h2>
              <p><strong>Customer:</strong> ${escapeHtml(user.name)} · ${escapeHtml(state.phone)}</p>
              <p><strong>Fulfilment:</strong> ${state.fulfilment === "pickup" ? `Pick up at ${escapeHtml(selectedStore?.name || "")}` : `Delivery to ${escapeHtml(state.address)}`}</p>
              <p><strong>Payment:</strong> ${escapeHtml(state.paymentMethod)}${state.paymentMethod === "Virtual Account" ? ` (${escapeHtml(state.vaBank)})` : state.paymentMethod.includes("PayLater") ? ` (${state.tenor} months)` : ""}</p>
              <div style="display:flex;gap:10px;margin-top:14px">
                <button type="button" class="btn alt" id="co-step3-back">Back to Payment</button>
                <button type="button" class="btn neon" id="co-pay-btn">Pay ${formatIdr(sum.total)}</button>
              </div>
            </div>
          ` : ""}
        </div>

        <div>
          <div class="box" style="margin-top:0">
            <h3>Order Summary (${cart.length} ${cart.length === 1 ? "line" : "lines"})</h3>
            ${cart.map((it) => `
              <div style="display:flex;justify-content:space-between;font-size:14px;margin:6px 0">
                <span>${escapeHtml(it.name)} (US ${it.size}) × ${it.qty}</span>
                <strong>${formatIdr(it.price * it.qty)}</strong>
              </div>
            `).join("")}
            <hr style="border:0;border-top:1px solid var(--bd);margin:10px 0">
            <div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>${formatIdr(sum.subtotal)}</span></div>
            ${sum.discount > 0 ? `<div style="display:flex;justify-content:space-between" class="ok"><span>Voucher</span><span>−${formatIdr(sum.discount)}</span></div>` : ""}
            <div style="display:flex;justify-content:space-between"><span>Shipping</span><span>${sum.shippingFee === 0 ? "Free" : formatIdr(sum.shippingFee)}</span></div>
            <div style="display:flex;justify-content:space-between;font-size:18px;margin-top:10px">
              <strong>Total</strong><strong>${formatIdr(sum.total)}</strong>
            </div>
            <p class="mu" style="font-size:12px;margin-top:8px">You will earn <strong>+${Math.floor(sum.total / 20000)} Smart Store points</strong> on confirmation.</p>
          </div>
        </div>
      </div>
    `;

    // Bind Step 1
    mount.querySelectorAll("input[name='fulfilment']").forEach((r) => {
      r.addEventListener("change", () => {
        state.fulfilment = r.value;
        render();
      });
    });
    mount.querySelector("#co-store")?.addEventListener("change", (e) => {
      state.storeId = e.target.value;
    });
    mount.querySelector("#co-step1-next")?.addEventListener("click", () => {
      state.phone = mount.querySelector("#co-phone")?.value.trim() || state.phone;
      if (state.fulfilment === "delivery") {
        state.address = mount.querySelector("#co-addr")?.value.trim() || state.address;
      } else {
        state.storeId = mount.querySelector("#co-store")?.value || state.storeId;
      }
      state.errorMsg = "";
      step = 2;
      render();
    });

    // Bind Step 2
    mount.querySelectorAll("input[name='co-pm']").forEach((r) => {
      r.addEventListener("change", () => {
        state.paymentMethod = r.value;
        render();
      });
    });
    mount.querySelector("#co-va-bank")?.addEventListener("change", (e) => { state.vaBank = e.target.value; });
    mount.querySelector("#co-tenor")?.addEventListener("change", (e) => { state.tenor = e.target.value; });
    mount.querySelector("#co-step2-back")?.addEventListener("click", () => { step = 1; render(); });
    mount.querySelector("#co-step2-next")?.addEventListener("click", () => { state.errorMsg = ""; step = 3; render(); });

    // Bind Step 3
    mount.querySelector("#co-step3-back")?.addEventListener("click", () => { step = 2; render(); });
    mount.querySelector("#co-pay-btn")?.addEventListener("click", () => {
      const flags = getFlags();
      openModal({
        title: `Simulated Payment Gateway (${state.paymentMethod})`,
        render(body) {
          body.innerHTML = `
            <p>Amount due: <strong>${formatIdr(sum.total)}</strong></p>
            <p class="mu">Choose an outcome below to test normal payment or payment-failure recovery (alt flow A1).</p>
            ${flags.forcePayFail ? `<div class="inline-alert wa">Demo flag “Force payment failure” is enabled.</div>` : ""}
            <div style="display:grid;gap:10px;margin-top:14px">
              <button type="button" class="btn neon" id="sim-pay-success">Confirm Payment (Success)</button>
              <button type="button" class="btn danger" id="sim-pay-fail">Simulate Payment Failure</button>
            </div>
          `;

          const failPayment = () => {
            closeModal();
            state.errorMsg = `Payment via ${state.paymentMethod} failed or timed out. Please retry or choose another payment method.`;
            step = 2;
            showToast("Payment failed. Select another method or retry.", "bad");
            render();
          };

          body.querySelector("#sim-pay-fail").addEventListener("click", failPayment);
          body.querySelector("#sim-pay-success").addEventListener("click", () => {
            if (getFlags().forcePayFail) {
              failPayment();
              return;
            }
            const res = placeOrder({
              user,
              items: cart,
              subtotal: sum.subtotal,
              discount: sum.discount,
              shippingFee: sum.shippingFee,
              total: sum.total,
              fulfilment: state.fulfilment,
              storeId: state.storeId,
              paymentMethod: state.paymentMethod,
              voucherCode: sum.voucher?.code || ""
            });
            closeModal();
            if (!res.ok) {
              state.errorMsg = res.error;
              showToast(res.error, "bad");
              if (res.reason === "out_of_stock") {
                setTimeout(() => { window.location.href = "cart.html"; }, 1200);
              } else {
                render();
              }
              return;
            }
            window.location.href = `order.html?id=${encodeURIComponent(res.order.id)}`;
          });
        }
      });
    });
  };

  render();
}

init();
