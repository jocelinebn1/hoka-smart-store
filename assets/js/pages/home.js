import { initApp } from "../app.js";
import { loadJson } from "../store.js";
import { shoeSvg } from "../ui/shoeSvg.js";

async function init() {
  const { config } = await initApp("index.html");
  const datesEl = document.getElementById("hero-promo-dates");
  if (datesEl && config?.promo?.dates) datesEl.textContent = config.promo.dates;

  try {
    const products = await loadJson("./assets/js/data/products.json");
    const heroShoe = products.find((p) => p.id === "clifton-11") || products[0];
    const heroVisual = document.getElementById("hero-visual");
    if (heroVisual && heroShoe) {
      heroVisual.innerHTML = shoeSvg(heroShoe, heroShoe.colors?.[1]?.hex || "#0077c0", 320);
    }
  } catch (err) {
    console.warn("Home init:", err);
  }
}

init();
