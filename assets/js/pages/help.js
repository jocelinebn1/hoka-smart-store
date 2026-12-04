import { initApp, escapeHtml } from "../app.js";
import { loadJson, readKey } from "../store.js";

async function init() {
  await initApp("help.html");
  const mount = document.getElementById("help-mount");
  if (!mount) return;

  const baseKb = await loadJson("./assets/js/data/kb.json");
  const overrides = readKey("kb_overrides", null);
  const passages = Array.isArray(overrides) && overrides.length ? overrides : baseKb;

  let query = "";
  const render = () => {
    const q = query.trim().toLowerCase();
    const filtered = !q
      ? passages
      : passages.filter((p) =>
          `${p.title} ${p.category} ${(p.tags || []).join(" ")} ${p.content}`.toLowerCase().includes(q)
        );

    mount.innerHTML = `
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px;align-items:center">
        <input id="help-search" type="search" value="${escapeHtml(query)}" placeholder="Search FAQs (e.g. shipping, sizing, QRIS, 30-day)" aria-label="Search help articles" style="flex:1;min-width:220px;padding:9px 12px;border:1px solid var(--bd);background:var(--bg)">
        <a class="chip" href="#shipping">Shipping</a>
        <a class="chip" href="#returns">30-Day Returns</a>
        <a class="chip" href="#sizing">Sizing Guide</a>
        <a class="chip" href="#payments">Payments</a>
      </div>
      <div style="display:grid;gap:12px">
        ${filtered.map((p) => `
          <article class="box" style="margin-top:0" id="${escapeHtml(p.category)}">
            <span class="tag">${escapeHtml(p.category)}</span>
            <h2 style="font-size:18px;margin:6px 0">${escapeHtml(p.title)}</h2>
            <p class="mu" style="margin:0">${escapeHtml(p.content)}</p>
          </article>
        `).join("")}
      </div>
    `;

    const input = mount.querySelector("#help-search");
    input?.addEventListener("input", () => {
      query = input.value;
      render();
      const el = mount.querySelector("#help-search");
      el?.focus();
      el?.setSelectionRange(query.length, query.length);
    });
  };

  render();
}

init();
