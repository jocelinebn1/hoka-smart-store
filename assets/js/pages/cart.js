import { initApp, escapeHtml, formatIdr } from "../app.js";
import { getSessionUser } from "../store.js";
import {
  getCart,
  updateCartQty,
  removeCartItem,
  computeCartSummary,
  getCheckoutPref,
  setCheckoutPref,
  findVoucherForUser
} from "../cart.js";
import { openAuthModal } from "../auth.js";

async function init() {
  const { config } = await initApp("cart.html");
  const mount = document.getElementById("cart-mount");
  if (!mount) return;

  const render = () => {
    const cart = getCart();
    const user = getSessionUser();
    const pref = getCheckoutPref();
    const sum = computeCartSummary(cart, config, user);

    if (!cart.length) {
      mount.innerHTML = `
        <div class="inline-alert">
          <p>Your basket is currently empty.</p>
          <a class="btn" href="shop.html">Browse Running Shoes</a>
        </div>
      `;
      return;
    }

    mount.innerHTML = `
      <div class="two-col">
        <div>
          ${cart.map((it, idx) => `
            <div class="box" style="margin-top:0;margin-bottom:12px">
              <div style="display:flex;justify-content:space-between;align-items:start;gap:12px">
                <div>
                  <strong><a href="product.html?id=${encodeURIComponent(it.productId)}">${escapeHtml(it.name)}</a></strong>
                  <div class="mu" style="font-size:13px">US ${it.size} · ${escapeHtml(it.width)} · ${escapeHtml(it.color)}</div>
                  <div style="margin-top:4px">${formatIdr(it.price)} each</div>
                </div>
                <button type="button" class="btn sm alt" data-rm="${idx}">Remove</button>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
                <div style="display:flex;gap:8px;align-items:center">
                  <button type="button" class="btn sm alt" data-dec="${idx}" aria-label="Decrease quantity">−</button>
                  <strong>${it.qty}</strong>
                  <button type="button" class="btn sm alt" data-inc="${idx}" aria-label="Increase quantity">+</button>
                </div>
                <strong>${formatIdr(it.price * it.qty)}</strong>
              </div>
            </div>
          `).join("")}
        </div>

        <div>
          <div class="box" style="margin-top:0">
            <h2>Order Summary</h2>
            <form id="voucher-form" style="display:flex;gap:8px;margin-bottom:12px">
              <input id="voucher-input" type="text" value="${escapeHtml(pref.voucherCode || "")}" placeholder="Voucher code (e.g. HOKA-XXXXXX)" aria-label="Voucher code" style="flex:1;padding:8px;border:1px solid var(--bd);background:var(--bg)">
              <button type="submit" class="btn sm alt">Apply</button>
            </form>
            <div id="voucher-msg" class="inline-alert" hidden></div>

            <div style="display:flex;justify-content:space-between;margin:6px 0">
              <span>Subtotal</span><strong>${formatIdr(sum.subtotal)}</strong>
            </div>
            ${sum.discount > 0 ? `
              <div style="display:flex;justify-content:space-between;margin:6px 0" class="ok">
                <span>Voucher Discount (${escapeHtml(sum.voucher.code)})</span><strong>−${formatIdr(sum.discount)}</strong>
              </div>
            ` : ""}
            <div style="display:flex;justify-content:space-between;margin:6px 0">
              <span>Shipping</span>
              <strong>${sum.shippingFee === 0 ? "Free" : formatIdr(sum.shippingFee)}</strong>
            </div>
            ${!user && sum.remainingForFree > 0 ? `
              <div class="inline-alert" style="font-size:13px">
                Add <strong>${formatIdr(sum.remainingForFree)}</strong> more for free guest shipping (Rp 2.500.000 threshold), or sign in for free member shipping.
              </div>
            ` : ""}
            ${user ? `<div class="ok" style="font-size:13px;margin:4px 0">✓ Member free shipping applied</div>` : ""}
            <hr style="border:0;border-top:1px solid var(--bd);margin:12px 0">
            <div style="display:flex;justify-content:space-between;font-size:18px;margin-bottom:14px">
              <strong>Total</strong><strong>${formatIdr(sum.total)}</strong>
            </div>
            <button type="button" class="btn neon" id="go-checkout-btn" style="width:100%;padding:13px">Proceed to Checkout</button>
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll("[data-rm]").forEach((b) =>
      b.addEventListener("click", () => { removeCartItem(Number(b.dataset.rm)); render(); })
    );
    mount.querySelectorAll("[data-dec]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.dataset.dec);
        updateCartQty(i, (getCart()[i]?.qty || 1) - 1);
        render();
      })
    );
    mount.querySelectorAll("[data-inc]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.dataset.inc);
        updateCartQty(i, (getCart()[i]?.qty || 1) + 1);
        render();
      })
    );

    mount.querySelector("#voucher-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = mount.querySelector("#voucher-input").value.trim().toUpperCase();
      const msgEl = mount.querySelector("#voucher-msg");
      if (!code) {
        setCheckoutPref({ voucherCode: "" });
        render();
        return;
      }
      if (!user) {
        msgEl.className = "inline-alert wa";
        msgEl.textContent = "Sign in to apply an account voucher code.";
        msgEl.hidden = false;
        return;
      }
      const found = findVoucherForUser(code, user);
      if (!found) {
        msgEl.className = "inline-alert bad";
        msgEl.textContent = "Voucher code not found or already used.";
        msgEl.hidden = false;
        return;
      }
      setCheckoutPref({ voucherCode: found.code });
      render();
    });

    mount.querySelector("#go-checkout-btn")?.addEventListener("click", () => {
      if (!getSessionUser()) {
        openAuthModal({
          reason: "Sign in to complete checkout. Your basket stays saved.",
          onSuccess: () => { window.location.href = "checkout.html"; }
        });
      } else {
        window.location.href = "checkout.html";
      }
    });
  };

  render();
}

init();
