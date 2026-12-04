import { initApp } from "../app.js";
import { loadJson } from "../store.js";
import { shoeSvg } from "../ui/shoeSvg.js";
import { renderProductCard } from "../ui/productCard.js";

async function init() {
  try {
    const { config } = await initApp("index.html");
    const datesEl = document.getElementById("hero-promo-dates");
    if (datesEl && config?.promo?.dates) datesEl.textContent = config.promo.dates;

    const products = await loadJson("./assets/js/data/products.json");
    const heroShoe = products.find((p) => p.id === "clifton-11") || products[0];
    const heroVisual = document.getElementById("hero-visual");
    if (heroVisual && heroShoe) {
      heroVisual.innerHTML = shoeSvg(heroShoe, heroShoe.colors?.[1]?.hex || "#0077c0", 320);
    }

    const mount = document.getElementById("home-personalized-mount");
    if (mount) {
      const popular = products
        .filter((p) => p.type !== "apparel")
        .slice()
        .sort((a, b) => (b.reviewCount * b.rating) - (a.reviewCount * a.rating))
        .slice(0, 6);

      mount.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:end;flex-wrap:wrap;gap:12px;margin-bottom:14px">
          <div>
            <h2>Popular This Week</h2>
            <p class="mu" style="margin:0">Top-rated HOKA road, trail, and gym favorites.</p>
          </div>
          <a class="btn alt sm" href="/shop">View all shoes</a>
        </div>
        <div class="rail">
          ${popular.map((p) => renderProductCard(p)).join("")}
        </div>
      `;
    }
  } catch (err) {
    console.warn("Home init failed:", err);
  }
}

init();
