import { initApp, escapeHtml, formatIdr } from "../app.js";
import { loadJson } from "../store.js";
import { getOrderById } from "../orders.js";
import { renderQrSvg } from "../ui/qr.js";

async function init() {
  await initApp("order.html");
  const mount = document.getElementById("order-mount");
  if (!mount) return;

  const params = new URLSearchParams(window.location.search);
  const orderId = params.get("id");
  const order = orderId ? getOrderById(orderId) : null;
  const stores = await loadJson("./assets/js/data/stores.json");

  if (!order) {
    mount.innerHTML = `
      <div class="inline-alert">
        <p>No order found for that ID.</p>
        <a class="btn" href="account.html">View My Orders</a>
      </div>
    `;
    return;
  }

  const store = order.storeId ? stores.find((s) => s.id === order.storeId) : null;
  const pts = Math.floor((order.total || 0) / 20000);

  mount.innerHTML = `
    <div class="inline-alert ok">
      <strong>✓ Order ${escapeHtml(order.id)} Confirmed</strong>
      <p style="margin:6px 0 0">
        ${order.paymentMethod === "Pay at store"
          ? "Pay at the store counter when you collect your order."
          : `Payment received via ${escapeHtml(order.paymentMethod)}.`}
        You earned <strong>+${pts} Smart Store points</strong>!
      </p>
    </div>

    <div class="two-col">
      <div class="box" style="margin-top:0">
        <h2>Items &amp; Totals</h2>
        ${order.items.map((it) => `
          <div style="display:flex;justify-content:space-between;margin:8px 0">
            <span>${escapeHtml(it.name)} (US ${it.size}, ${escapeHtml(it.width)}) × ${it.qty}</span>
            <strong>${formatIdr(it.price * it.qty)}</strong>
          </div>
        `).join("")}
        <hr style="border:0;border-top:1px solid var(--bd);margin:10px 0">
        <div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>${formatIdr(order.subtotal)}</span></div>
        ${order.discount > 0 ? `<div style="display:flex;justify-content:space-between" class="ok"><span>Discount</span><span>−${formatIdr(order.discount)}</span></div>` : ""}
        <div style="display:flex;justify-content:space-between"><span>Shipping</span><span>${order.shippingFee === 0 ? "Free" : formatIdr(order.shippingFee)}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:18px;margin-top:8px">
          <strong>Total</strong><strong>${formatIdr(order.total)}</strong>
        </div>
      </div>

      <div class="box" style="margin-top:0">
        <h2>${order.fulfilment === "pickup" ? "Store Pick-Up Pass" : "Delivery Tracking"}</h2>
        ${order.fulfilment === "pickup" && store ? `
          <p>Ready for pick-up in ~2 hours at <strong>${escapeHtml(store.name)}</strong>.</p>
          <div>${renderQrSvg(order.id, 150, `Pick-up QR code for order ${order.id}`)}</div>
          <p class="mu" style="font-size:13px;margin-top:8px">Show this QR code (${escapeHtml(order.id)}) at the store counter.</p>
        ` : `
          <p>Current status: <strong>${escapeHtml(order.status)}</strong></p>
          <p class="mu">Use <strong>Demo tools → Simulate delivery</strong> to advance this order to Delivered and unlock Verified Reviews.</p>
        `}
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
          <a class="btn" href="account.html">Track in Account</a>
          <a class="btn alt" href="shop.html">Continue Shopping</a>
        </div>
      </div>
    </div>
  `;
}

init();
