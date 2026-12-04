import { initApp, escapeHtml } from "../app.js";
import { loadJson } from "../store.js";
import { renderProductCard } from "../ui/productCard.js";
import { trackEvent } from "../events.js";

async function init() {
  await initApp("shop.html");
  const mount = document.getElementById("shop-mount");
  if (!mount) return;

  const products = await loadJson("./assets/js/data/products.json");
  const params = new URLSearchParams(window.location.search);

  const state = {
    q: params.get("q") || "",
    gender: params.get("gender") || "",
    category: params.get("category") || "",
    line: params.get("line") || "",
    support: params.get("support") || "",
    width: params.get("width") || "",
    cushion: params.get("cushion") || "",
    maxPrice: params.get("maxPrice") || "",
    sale: params.get("sale") === "1",
    tag: params.get("tag") || "",
    type: params.get("type") || "",
    sort: params.get("sort") || "recommended"
  };

  if (state.q) {
    const searchInput = document.getElementById("header-search-input");
    if (searchInput) searchInput.value = state.q;
    trackEvent("search", { q: state.q });
  }

  const lines = [...new Set(products.map((p) => p.line))];

  const filterProducts = () => {
    const qWords = state.q.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
    let list = products.filter((p) => {
      if (state.type === "apparel" && p.type !== "apparel") return false;
      if (!state.type && p.type === "apparel") return false;
      if (state.gender && !(p.gender || []).includes(state.gender)) return false;
      if (state.category && !(p.category || []).includes(state.category)) return false;
      if (state.line && p.line !== state.line) return false;
      if (state.support && p.support !== state.support) return false;
      if (state.width && !(p.widths || []).includes(state.width)) return false;
      if (state.cushion === "plush" && p.cushion < 4) return false;
      if (state.cushion === "balanced" && p.cushion !== 3) return false;
      if (state.cushion === "firm" && p.cushion > 2) return false;
      if (state.maxPrice && p.price > Number(state.maxPrice)) return false;
      if (state.sale && !p.originalPrice) return false;
      if (state.tag === "new" && !p.isNew) return false;
      if (qWords.length) {
        const hay = `${p.name} ${p.line} ${p.bestFor} ${p.support} ${(p.category || []).join(" ")} ${(p.tags || []).join(" ")} ${p.desc}`.toLowerCase();
        if (!qWords.some((w) => hay.includes(w))) return false;
      }
      return true;
    });

    if (state.sort === "price_asc") list.sort((a, b) => a.price - b.price);
    else if (state.sort === "price_desc") list.sort((a, b) => b.price - a.price);
    else if (state.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    else if (state.sort === "newest") list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.popularity - a.popularity);
    else list.sort((a, b) => b.popularity - a.popularity);

    return list;
  };

  const activeChips = () => {
    const chips = [];
    if (state.q) chips.push(["q", `Search: "${state.q}"`]);
    if (state.gender) chips.push(["gender", `Gender: ${state.gender}`]);
    if (state.category) chips.push(["category", `Activity: ${state.category}`]);
    if (state.line) chips.push(["line", `Line: ${state.line}`]);
    if (state.support) chips.push(["support", `Support: ${state.support}`]);
    if (state.width) chips.push(["width", `Width: ${state.width}`]);
    if (state.cushion) chips.push(["cushion", `Cushion: ${state.cushion}`]);
    if (state.maxPrice) chips.push(["maxPrice", `Under Rp ${(Number(state.maxPrice) / 1000000).toFixed(1)}M`]);
    if (state.sale) chips.push(["sale", "On Sale"]);
    if (state.tag) chips.push(["tag", "New Arrivals"]);
    if (state.type) chips.push(["type", `Type: ${state.type}`]);
    return chips;
  };

  const render = () => {
    const filtered = filterProducts();
    const chips = activeChips();

    mount.innerHTML = `
      <div class="shop-layout">
        <aside class="filter-panel" aria-label="Product filters">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <strong>Filters</strong>
            <button type="button" class="btn sm alt" id="clear-all-filters">Reset</button>
          </div>
          <div class="filter-group">
            <label for="f-gender"><strong>Gender</strong></label>
            <select id="f-gender" style="width:100%;margin-top:4px;padding:6px">
              <option value="">All</option>
              <option value="men" ${state.gender === "men" ? "selected" : ""}>Men</option>
              <option value="women" ${state.gender === "women" ? "selected" : ""}>Women</option>
              <option value="kids" ${state.gender === "kids" ? "selected" : ""}>Kids</option>
            </select>
          </div>
          <div class="filter-group">
            <label for="f-category"><strong>Activity</strong></label>
            <select id="f-category" style="width:100%;margin-top:4px;padding:6px">
              <option value="">All activities</option>
              <option value="road" ${state.category === "road" ? "selected" : ""}>Road Running</option>
              <option value="trail" ${state.category === "trail" ? "selected" : ""}>Trail Running</option>
              <option value="walking" ${state.category === "walking" ? "selected" : ""}>Walking &amp; Recovery</option>
              <option value="gym" ${state.category === "gym" ? "selected" : ""}>Gym &amp; Training</option>
              <option value="hiking" ${state.category === "hiking" ? "selected" : ""}>Hiking</option>
            </select>
          </div>
          <div class="filter-group">
            <label for="f-line"><strong>Shoe Line</strong></label>
            <select id="f-line" style="width:100%;margin-top:4px;padding:6px">
              <option value="">All lines</option>
              ${lines.map((l) => `<option value="${escapeHtml(l)}" ${state.line === l ? "selected" : ""}>${escapeHtml(l)}</option>`).join("")}
            </select>
          </div>
          <div class="filter-group">
            <label for="f-cushion"><strong>Cushioning</strong></label>
            <select id="f-cushion" style="width:100%;margin-top:4px;padding:6px">
              <option value="">Any cushion</option>
              <option value="plush" ${state.cushion === "plush" ? "selected" : ""}>Plush (4–5/5)</option>
              <option value="balanced" ${state.cushion === "balanced" ? "selected" : ""}>Balanced (3/5)</option>
              <option value="firm" ${state.cushion === "firm" ? "selected" : ""}>Firm / Race (2/5)</option>
            </select>
          </div>
          <div class="filter-group">
            <label for="f-support"><strong>Support</strong></label>
            <select id="f-support" style="width:100%;margin-top:4px;padding:6px">
              <option value="">Any support</option>
              <option value="Neutral" ${state.support === "Neutral" ? "selected" : ""}>Neutral</option>
              <option value="Stable" ${state.support === "Stable" ? "selected" : ""}>Stable</option>
            </select>
          </div>
          <div class="filter-group">
            <label for="f-width"><strong>Width</strong></label>
            <select id="f-width" style="width:100%;margin-top:4px;padding:6px">
              <option value="">Any width</option>
              <option value="regular" ${state.width === "regular" ? "selected" : ""}>Regular</option>
              <option value="wide" ${state.width === "wide" ? "selected" : ""}>Wide available</option>
            </select>
          </div>
          <div class="filter-group">
            <label for="f-price"><strong>Max Price</strong></label>
            <select id="f-price" style="width:100%;margin-top:4px;padding:6px">
              <option value="">Any price</option>
              <option value="2000000" ${state.maxPrice === "2000000" ? "selected" : ""}>Up to Rp 2.000.000</option>
              <option value="2500000" ${state.maxPrice === "2500000" ? "selected" : ""}>Up to Rp 2.500.000</option>
              <option value="3000000" ${state.maxPrice === "3000000" ? "selected" : ""}>Up to Rp 3.000.000</option>
            </select>
          </div>
          <div class="filter-group">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
              <input type="checkbox" id="f-sale" ${state.sale ? "checked" : ""}> On Sale (Year-End)
            </label>
          </div>
        </aside>

        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:12px">
            <div>
              <strong>${filtered.length}</strong> <span class="mu">${filtered.length === 1 ? "result" : "results"}</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <label for="f-sort" class="mu">Sort by</label>
              <select id="f-sort" style="padding:6px 10px">
                <option value="recommended" ${state.sort === "recommended" ? "selected" : ""}>Recommended</option>
                <option value="price_asc" ${state.sort === "price_asc" ? "selected" : ""}>Price: Low to High</option>
                <option value="price_desc" ${state.sort === "price_desc" ? "selected" : ""}>Price: High to Low</option>
                <option value="rating" ${state.sort === "rating" ? "selected" : ""}>Highest Rated</option>
                <option value="newest" ${state.sort === "newest" ? "selected" : ""}>Newest</option>
              </select>
            </div>
          </div>

          ${chips.length ? `
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px" aria-label="Active filters">
              ${chips.map(([k, label]) => `<button type="button" class="chip" data-clear-key="${k}">${escapeHtml(label)} ×</button>`).join("")}
            </div>
          ` : ""}

          ${filtered.length ? `
            <div class="grid">
              ${filtered.map((p) => renderProductCard(p)).join("")}
            </div>
          ` : `
            <div class="inline-alert">
              <strong>No matching items found.</strong>
              <p class="mu" style="margin:4px 0 10px">${state.type === "apparel" ? "Apparel stubs are planned in Phase 7; explore our full footwear lineup below." : "Try clearing one or more filters to see more HOKA shoes."}</p>
              <button type="button" class="btn sm" id="empty-reset-btn">Show all footwear</button>
            </div>
          `}
        </div>
      </div>
    `;

    const bind = (id, key, isBool = false) => {
      const el = mount.querySelector(id);
      el?.addEventListener("change", () => {
        state[key] = isBool ? el.checked : el.value;
        render();
      });
    };
    bind("#f-gender", "gender");
    bind("#f-category", "category");
    bind("#f-line", "line");
    bind("#f-cushion", "cushion");
    bind("#f-support", "support");
    bind("#f-width", "width");
    bind("#f-price", "maxPrice");
    bind("#f-sale", "sale", true);
    bind("#f-sort", "sort");

    mount.querySelectorAll("[data-clear-key]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const k = btn.dataset.clearKey;
        state[k] = k === "sale" ? false : "";
        render();
      })
    );

    const resetAll = () => {
      Object.assign(state, { q: "", gender: "", category: "", line: "", support: "", width: "", cushion: "", maxPrice: "", sale: false, tag: "", type: "", sort: "recommended" });
      render();
    };
    mount.querySelector("#clear-all-filters")?.addEventListener("click", resetAll);
    mount.querySelector("#empty-reset-btn")?.addEventListener("click", resetAll);
  };

  render();
}

init();
