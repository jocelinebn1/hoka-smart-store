import { initApp, escapeHtml, loadSiteConfig } from "../app.js";
import { loadJson, readKey, writeKey } from "../store.js";

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getJakartaHHMM() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

function toMins(hhmm) {
  const [h, m] = String(hhmm).split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

async function init() {
  await initApp("stores.html");
  const mount = document.getElementById("stores-mount");
  if (!mount) return;

  const [stores, config] = await Promise.all([
    loadJson("./assets/js/data/stores.json"),
    loadSiteConfig()
  ]);

  const areas = config.areas || [{ name: "Jakarta Pusat", lat: -6.1754, lng: 106.8272 }];

  const render = () => {
    const curArea = readKey("area", areas[0]);
    const nowMin = getJakartaHHMM();

    const sorted = stores
      .map((s) => ({
        ...s,
        distKm: haversineKm(curArea.lat, curArea.lng, s.lat, s.lng)
      }))
      .sort((a, b) => a.distKm - b.distKm);

    mount.innerHTML = `
      <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:18px">
        <label for="stores-area-select"><strong>Reference Area:</strong></label>
        <select id="stores-area-select" style="padding:7px 10px">
          ${areas.map((a) => `<option value="${escapeHtml(a.name)}" ${a.name === curArea.name ? "selected" : ""}>${escapeHtml(a.name)}</option>`).join("")}
        </select>
        <span class="mu" style="font-size:13px">Store hours evaluated in WIB (Asia/Jakarta). Locations are illustrative sample data.</span>
      </div>

      <div id="stores-map-mount"></div>

      <div class="grid">
        ${sorted.map((s) => {
          const openM = toMins(s.hours.open);
          const closeM = toMins(s.hours.close);
          const isOpen = nowMin >= openM && nowMin < closeM;
          const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.lat},${s.lng}`)}`;
          return `
            <article class="card">
              <div class="card-body">
                <span class="card-eyebrow">${escapeHtml(s.city)}</span>
                <h2 style="font-size:18px;margin:2px 0">${escapeHtml(s.name)}</h2>
                <div class="mu" style="font-size:13px">${s.distKm.toFixed(1)} km approx.</div>
                <div class="${isOpen ? "ok" : "wa"}" style="font-size:13px;margin:4px 0">
                  ${isOpen ? `Open until ${escapeHtml(s.hours.close)} WIB` : `Closed · Opens ${escapeHtml(s.hours.open)} WIB`}
                </div>
                <p class="mu" style="font-size:13px">${escapeHtml(s.address)}</p>
                <p class="mu" style="font-size:13px">${escapeHtml(s.phone)}</p>
                <div class="card-actions">
                  <a class="btn sm alt" href="${mapUrl}" target="_blank" rel="noopener noreferrer">Open in Maps</a>
                </div>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;

    mount.querySelector("#stores-area-select")?.addEventListener("change", (e) => {
      const next = areas.find((a) => a.name === e.target.value) || areas[0];
      writeKey("area", next);
      render();
    });
  };

  render();
}

init();
