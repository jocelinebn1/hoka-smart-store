import { computeCartSummary, getCart, removeCartItem, updateCartQty } from "../cart.js";
import { getSessionUser } from "../store.js";
import { escapeHtml, formatIdr, loadSiteConfig } from "../app.js";

let drawerBackdrop = null;

export async function openCartDrawer() {
  const config = await loadSiteConfig();
  if (!drawerBackdrop) {
    drawerBackdrop = document.createElement("div");
    drawerBackdrop.className = "drawer-backdrop";
    drawerBackdrop.setAttribute("role", "dialog");
    drawerBackdrop.setAttribute("aria-modal", "true");
    drawerBackdrop.setAttribute("aria-label", "Shopping basket drawer");
    drawerBackdrop.addEventListener("click", (e) => {
      if (e.target === drawerBackdrop) closeCartDrawer();
    });
    document.body.appendChild(drawerBackdrop);
  }

  const render = () => {
    const cart = getCart();
    const user = getSessionUser();
    const sum = computeCartSummary(cart, config, user);

    drawerBackdrop.innerHTML = `
      <div class="drawer-panel">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h2 style="margin:0;font-size:20px">Your Basket (${cart.reduce((s, i) => s + i.qty, 0)})</h2>
          <button type="button" class="btn sm alt" id="drawer-close" aria-label="Close basket">×</button>
        </div>
        ${!cart.length ? `<p class="mu">Your basket is empty. Explore running and training shoes in Shop.</p><a class="btn" href="/shop">Shop Footwear</a>` : `
          <div style="flex:1;display:flex;flex-direction:column;gap:10px">
            ${cart.map((it, idx) => `
              <div class="box" style="margin-top:0">
                <div style="display:flex;justify-content:space-between;gap:8px">
                  <strong>${escapeHtml(it.name)}</strong>
                  <button type="button" class="btn sm alt" data-rm="${idx}" aria-label="Remove ${escapeHtml(it.name)}">Remove</button>
                </div>
                <div class="mu" style="font-size:13px">US ${it.size} · ${escapeHtml(it.width)} · ${escapeHtml(it.color)}</div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
                  <div style="display:flex;gap:6px;align-items:center">
                    <button type="button" class="btn sm alt" data-dec="${idx}" aria-label="Decrease quantity">−</button>
                    <span>${it.qty}</span>
                    <button type="button" class="btn sm alt" data-inc="${idx}" aria-label="Increase quantity">+</button>
                  </div>
                  <strong>${formatIdr(it.price * it.qty)}</strong>
                </div>
              </div>
            `).join("")}
          </div>
          <div style="border-top:1px solid var(--bd);padding-top:12px">
            <div style="display:flex;justify-content:space-between"><span>Subtotal</span><strong>${formatIdr(sum.subtotal)}</strong></div>
            <div style="display:flex;justify-content:space-between" class="mu"><span>Shipping</span><span>${sum.shippingFee === 0 ? "Free" : formatIdr(sum.shippingFee)}</span></div>
            ${!user && sum.remainingForFree > 0 ? `<div class="mu" style="font-size:12px;margin-top:4px">Add ${formatIdr(sum.remainingForFree)} more for free guest shipping, or sign in for free member shipping.</div>` : ""}
            <div style="display:grid;gap:8px;margin-top:12px">
              <a class="btn neon" href="/checkout">Proceed to Checkout</a>
              <a class="btn alt" href="/cart">View Full Basket</a>
            </div>
          </div>
        `}
      </div>
    `;

    drawerBackdrop.querySelector("#drawer-close")?.addEventListener("click", closeCartDrawer);
    drawerBackdrop.querySelectorAll("[data-rm]").forEach((b) =>
      b.addEventListener("click", () => { removeCartItem(Number(b.dataset.rm)); render(); })
    );
    drawerBackdrop.querySelectorAll("[data-dec]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.dataset.dec);
        updateCartQty(i, (getCart()[i]?.qty || 1) - 1);
        render();
      })
    );
    drawerBackdrop.querySelectorAll("[data-inc]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.dataset.inc);
        updateCartQty(i, (getCart()[i]?.qty || 1) + 1);
        render();
      })
    );
  };

  render();
  drawerBackdrop.classList.add("open");
  drawerBackdrop.querySelector("#drawer-close")?.focus();
}

export function closeCartDrawer() {
  drawerBackdrop?.classList.remove("open");
}
