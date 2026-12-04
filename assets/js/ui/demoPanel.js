import { ensureSeeded, getFlags, getSessionUser, readKey, setFlag, writeKey } from "../store.js";
import { signInAs, signOut } from "../auth.js";
import { getOrdersForUser, simulateOrderDelivery } from "../orders.js";
import { clearEvents, getEvents } from "../events.js";
import { openModal } from "./modal.js";
import { showToast } from "./toast.js";
import { iconSvg } from "./icons.js";

export function mountDemoPanel() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("demo") === "0") {
    document.getElementById("demo-fab")?.remove();
    return;
  }
  const fab = document.getElementById("demo-fab");
  if (!fab || fab.dataset.wired === "1") return;
  fab.dataset.wired = "1";

  let drawer = document.getElementById("demo-drawer");
  if (!drawer) {
    drawer = document.createElement("aside");
    drawer.id = "demo-drawer";
    drawer.className = "demo-drawer";
    drawer.setAttribute("aria-label", "Demo and evaluator tools");
    document.body.appendChild(drawer);
  }

  const renderDrawer = () => {
    const user = getSessionUser();
    const flags = getFlags();
    const clock = readKey("clock", { offsetMs: 0 });
    const hoursAhead = Math.round((clock.offsetMs || 0) / 3600000);
    const lastEngine = readKey("last_ai_engine", "none (not invoked yet)", true);

    drawer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <strong>${iconSvg("wrench", 14)} Demo &amp; Evaluator Tools</strong>
        <button type="button" class="btn sm alt" id="demo-close" aria-label="Close demo panel">×</button>
      </div>
      <div class="mu" style="margin-bottom:8px">Active user: <strong>${user ? user.name : "Guest"}</strong></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px">
        <button type="button" class="btn sm ${user?.id === "dimas" ? "neon" : "alt"}" id="demo-dimas">Dimas</button>
        <button type="button" class="btn sm ${user?.id === "sari" ? "neon" : "alt"}" id="demo-sari">Sari</button>
        <button type="button" class="btn sm ${!user ? "neon" : "alt"}" id="demo-guest">Guest</button>
      </div>
      <div style="display:grid;gap:6px;margin-bottom:10px">
        <button type="button" class="btn sm" id="demo-deliver">Simulate delivery (latest order)</button>
        <button type="button" class="btn sm alt" id="demo-ff24">Fast-forward +24 h (${hoursAhead}h offset)</button>
        <button type="button" class="btn sm danger" id="demo-reset">Reset all data</button>
      </div>
      <label style="display:flex;align-items:center;gap:8px;margin:6px 0">
        <input type="checkbox" id="demo-pay-fail" ${flags.forcePayFail ? "checked" : ""}>
        Force payment failure
      </label>
      <label style="display:flex;align-items:center;gap:8px;margin:6px 0">
        <input type="checkbox" id="demo-offline" ${flags.forceOffline ? "checked" : ""}>
        Force Basic mode / templates
      </label>
      <div class="mu" style="font-size:12px;margin:6px 0">Last AI engine: <strong>${lastEngine}</strong></div>
      <button type="button" class="btn sm alt" style="width:100%" id="demo-events">View analytics events (${getEvents().length})</button>
    `;

    drawer.querySelector("#demo-close").addEventListener("click", () => drawer.classList.remove("open"));
    drawer.querySelector("#demo-dimas").addEventListener("click", () => {
      signInAs("dimas");
      showToast("Switched persona to Dimas Pratama", "ok");
      window.location.reload();
    });
    drawer.querySelector("#demo-sari").addEventListener("click", () => {
      signInAs("sari");
      showToast("Switched persona to Sari Wulandari", "ok");
      window.location.reload();
    });
    drawer.querySelector("#demo-guest").addEventListener("click", () => {
      signOut();
      showToast("Switched to Guest", "info");
      window.location.reload();
    });
    drawer.querySelector("#demo-deliver").addEventListener("click", () => {
      const u = getSessionUser();
      if (!u) {
        showToast("Sign in first to simulate delivery for your latest order.", "wa");
        return;
      }
      const orders = getOrdersForUser(u.id);
      const pending = orders.find((o) => o.status !== "Delivered" && o.status !== "Collected") || orders[0];
      if (!pending) {
        showToast("No orders found for this user.", "wa");
        return;
      }
      const updated = simulateOrderDelivery(pending.id);
      showToast(`Order ${updated.id} marked ${updated.status}. Reviews unlocked!`, "ok");
      window.location.reload();
    });
    drawer.querySelector("#demo-ff24").addEventListener("click", () => {
      const cur = readKey("clock", { offsetMs: 0 });
      writeKey("clock", { offsetMs: (cur.offsetMs || 0) + 24 * 3600 * 1000 });
      showToast("Demo clock fast-forwarded by 24 hours.", "info");
      window.location.reload();
    });
    drawer.querySelector("#demo-reset").addEventListener("click", async () => {
      await ensureSeeded(true);
      showToast("All prototype data reset to initial seed.", "ok");
      window.location.reload();
    });
    drawer.querySelector("#demo-pay-fail").addEventListener("change", (e) => {
      setFlag("forcePayFail", e.target.checked);
      showToast(`Force payment failure: ${e.target.checked ? "ON" : "OFF"}`, "info");
    });
    drawer.querySelector("#demo-offline").addEventListener("change", (e) => {
      setFlag("forceOffline", e.target.checked);
      showToast(`Force Basic mode / templates: ${e.target.checked ? "ON" : "OFF"}`, "info");
    });
    drawer.querySelector("#demo-events").addEventListener("click", () => {
      const events = getEvents().slice().reverse().slice(0, 60);
      openModal({
        title: `Analytics Events (${getEvents().length})`,
        wide: true,
        render(body) {
          body.innerHTML = `
            <div style="display:flex;justify-content:space-between;margin-bottom:10px">
              <span class="mu">Showing latest ${events.length} events (max 500 stored locally).</span>
              <button type="button" class="btn sm alt" id="clear-events-btn">Clear buffer</button>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Time</th><th>Event</th><th>Payload</th></tr></thead>
                <tbody id="events-tbody"></tbody>
              </table>
            </div>
          `;
          const tbody = body.querySelector("#events-tbody");
          for (const ev of events) {
            const tr = document.createElement("tr");
            const td1 = document.createElement("td");
            td1.textContent = ev.ts.replace("T", " ").slice(0, 19);
            const td2 = document.createElement("td");
            td2.textContent = ev.name;
            const td3 = document.createElement("td");
            td3.textContent = JSON.stringify(ev.payload || {});
            tr.append(td1, td2, td3);
            tbody.appendChild(tr);
          }
          body.querySelector("#clear-events-btn").addEventListener("click", () => {
            clearEvents();
            tbody.innerHTML = "";
            renderDrawer();
          });
        }
      });
    });
  };

  fab.addEventListener("click", () => {
    renderDrawer();
    drawer.classList.toggle("open");
  });
}
