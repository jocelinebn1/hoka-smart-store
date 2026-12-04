import { initApp, escapeHtml, formatIdr } from "../app.js";
import { ensureSeeded, getSessionUser, readKey } from "../store.js";
import { openAuthModal, signOut } from "../auth.js";
import { getOrdersForUser } from "../orders.js";
import { showToast } from "../ui/toast.js";

async function init() {
  await initApp("account.html");
  const mount = document.getElementById("account-mount");
  if (!mount) return;

  const render = () => {
    const user = getSessionUser();
    if (!user) {
      mount.innerHTML = `
        <div class="inline-alert">
          <h2>Sign in to Your Smart Store Account</h2>
          <p class="mu">Access your orders, store reservations, personalized running profile, and Smart Store Rewards.</p>
          <button type="button" class="btn neon" id="acc-signin-btn">Sign in / Choose Demo Persona</button>
        </div>
      `;
      mount.querySelector("#acc-signin-btn").addEventListener("click", () => {
        openAuthModal({ onSuccess: render });
      });
      return;
    }

    const orders = getOrdersForUser(user.id);
    const pointsMap = readKey("points", {});
    const userPoints = pointsMap[user.id]?.balance ?? 0;

    mount.innerHTML = `
      <div class="two-col">
        <div class="box" style="margin-top:0">
          <div style="display:flex;justify-content:space-between;align-items:start;gap:10px">
            <div>
              <h2 style="margin-bottom:4px">${escapeHtml(user.name)}</h2>
              <div class="mu">${escapeHtml(user.email)} · ${escapeHtml(user.city)}</div>
              ${user.personaNote ? `<div class="tag" style="margin-top:8px">${escapeHtml(user.personaNote)}</div>` : ""}
            </div>
            <button type="button" class="btn sm alt" id="acc-signout-btn">Sign out</button>
          </div>
          <hr style="border:0;border-top:1px solid var(--bd);margin:14px 0">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div>
              <strong>Smart Store Rewards</strong>
              <div class="mu">${userPoints} points available</div>
            </div>
            <a class="btn sm" href="rewards.html">Open Rewards</a>
          </div>
          <div style="margin-top:16px">
            <button type="button" class="btn sm danger" id="acc-reset-btn">Reset my data</button>
          </div>
        </div>

        <div id="f4-account-prefs-mount" class="box" style="margin-top:0">
          <h2>Running Profile &amp; Preferences</h2>
          <p class="mu">Personalization controls and learned traits mount here in Phase 3.</p>
        </div>
      </div>

      <section class="section" id="f1-account-reservations-mount"></section>

      <section class="section">
        <h2>Order History &amp; Tracking</h2>
        ${!orders.length ? `<p class="mu">No orders yet.</p>` : orders.map((o) => {
          const allSteps = o.fulfilment === "pickup"
            ? ["Paid", "Ready for pick-up", "Collected"]
            : ["Paid", "Packed", "Shipped", "Delivered"];
          return `
            <div class="box">
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
                <div>
                  <strong>Order <a href="order.html?id=${encodeURIComponent(o.id)}">${escapeHtml(o.id)}</a></strong>
                  <span class="mu"> · ${escapeHtml(o.createdAt.slice(0, 10))} · ${escapeHtml(o.paymentMethod)}</span>
                </div>
                <strong>${formatIdr(o.total)}</strong>
              </div>
              <div style="margin:6px 0">${o.items.map((it) => `${escapeHtml(it.name)} (US ${it.size}) × ${it.qty}`).join(", ")}</div>
              <div class="timeline" aria-label="Order tracking timeline">
                ${allSteps.map((st) => `<span class="timeline-step ${(o.timeline || []).includes(st) ? "reached" : ""}">${escapeHtml(st)}</span>`).join("")}
              </div>
            </div>
          `;
        }).join("")}
      </section>
    `;

    mount.querySelector("#acc-signout-btn")?.addEventListener("click", () => {
      signOut();
      showToast("Signed out.", "info");
      render();
    });

    mount.querySelector("#acc-reset-btn")?.addEventListener("click", async () => {
      await ensureSeeded(true);
      showToast("All browser-local prototype data has been reset.", "ok");
      window.location.reload();
    });
  };

  render();
}

init();
