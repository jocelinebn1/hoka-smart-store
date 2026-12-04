import { initApp, escapeHtml, formatIdr } from "../app.js";
import { loadJson, getSessionUser, readKey } from "../store.js";
import { shoeSvg } from "../ui/shoeSvg.js";
import { renderStars } from "../ui/stars.js";
import { addToCart } from "../cart.js";
import { openCartDrawer } from "../ui/cartDrawer.js";
import { showToast } from "../ui/toast.js";
import { trackEvent } from "../events.js";
import { renderStockPanel } from "../ui/stockPanel.js";

const CUSHION_LABELS = { 5: "Max Plush", 4: "Plush", 3: "Balanced", 2: "Firm", 1: "Minimal" };
const RESPONSE_LABELS = { 5: "Very Snappy", 4: "Snappy", 3: "Balanced", 2: "Soft", 1: "Relaxed" };

async function init() {
  await initApp("product.html");
  const mount = document.getElementById("product-mount");
  if (!mount) return;

  const products = await loadJson("./assets/js/data/products.json");
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") || "clifton-11";
  const product = products.find((p) => p.id === id);

  if (!product) {
    mount.innerHTML = `
      <div class="inline-alert bad">
        <h1>Product Not Found</h1>
        <p>We could not find a shoe with ID “${escapeHtml(id)}”.</p>
        <a class="btn" href="/shop">Back to Shop</a>
      </div>
    `;
    return;
  }

  document.title = `${product.name} | HOKA Indonesia – Smart Store`;
  trackEvent("view_product", { productId: product.id });

  const user = getSessionUser();
  const profile = user ? readKey("profile", {})[user.id] : null;
  let selectedColorIdx = 0;
  let selectedWidth = profile?.explicit?.width && (product.widths || []).includes(profile.explicit.width)
    ? profile.explicit.width
    : (product.widths?.[0] || "regular");
  let selectedSize = profile?.explicit?.size && (product.sizes || []).includes(Number(profile.explicit.size))
    ? Number(profile.explicit.size)
    : null;

  const activeColor = () => product.colors?.[selectedColorIdx] || { name: "Default", hex: "#0077c0" };

  mount.innerHTML = `
    <nav aria-label="Breadcrumb" class="mu" style="font-size:13px;margin-bottom:14px">
      <a href="/">Home</a> / <a href="/shop">Shop</a> / <span>${escapeHtml(product.name)}</span>
    </nav>

    <div class="two-col">
      <div>
        <div class="box" style="margin-top:0;text-align:center;padding:30px;background:var(--cd)" id="pdp-gallery">
          ${shoeSvg(product, activeColor().hex, 320)}
        </div>
        <div class="box">
          <strong>Ride &amp; Feel Profile</strong>
          <div class="bar-row">
            <span>Cushioning</span>
            <div class="bar"><span style="width:${product.cushion * 20}%"></span></div>
            <span>${CUSHION_LABELS[product.cushion] || product.cushion} (${product.cushion}/5)</span>
          </div>
          <div class="bar-row">
            <span>Response</span>
            <div class="bar"><span style="width:${product.response * 20}%"></span></div>
            <span>${RESPONSE_LABELS[product.response] || product.response} (${product.response}/5)</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;font-size:13px">
            <div><span class="mu">Weight</span><br><strong>${product.weightG} g</strong></div>
            <div><span class="mu">Heel drop</span><br><strong>${product.dropMm} mm</strong></div>
            <div><span class="mu">Support</span><br><strong>${escapeHtml(product.support)}</strong></div>
          </div>
        </div>
      </div>

      <div>
        <div class="mu" style="font-size:12px;font-weight:700;text-transform:uppercase">${escapeHtml(product.line)} · ${escapeHtml((product.category || []).join(" / "))}</div>
        <h1 style="margin:4px 0 6px">${escapeHtml(product.name)}</h1>
        <div style="margin-bottom:8px">
          <a href="#reviews" style="text-decoration:none">${renderStars(product.rating)} <strong>${Number(product.rating).toFixed(1)}</strong> <span class="mu">(${product.reviewCount} verified reviews)</span></a>
        </div>
        <div style="font-size:22px;margin-bottom:10px">
          ${product.originalPrice ? `<s class="bad" style="font-size:16px;margin-right:8px">${formatIdr(product.originalPrice)}</s>` : ""}
          <strong>${formatIdr(product.price)}</strong>
        </div>
        <p class="mu">${escapeHtml(product.desc)}</p>

        <div style="margin:14px 0">
          <strong>Color:</strong> <span id="pdp-color-name">${escapeHtml(activeColor().name)}</span>
          <div class="swatch-row" role="group" aria-label="Choose colorway">
            ${(product.colors || []).map((c, idx) => `
              <button type="button" class="swatch" data-color-idx="${idx}" aria-label="${escapeHtml(c.name)}" aria-pressed="${idx === selectedColorIdx}" style="background:${escapeHtml(c.hex)}"></button>
            `).join("")}
          </div>
        </div>

        <div style="margin:14px 0">
          <strong>Width:</strong>
          <div style="display:flex;gap:8px;margin-top:6px" role="group" aria-label="Choose width">
            ${(product.widths || ["regular"]).map((w) => `
              <button type="button" class="chip width-btn" data-width="${w}" aria-pressed="${w === selectedWidth}">${w === "wide" ? "Wide (2E)" : "Regular (D)"}</button>
            `).join("")}
          </div>
        </div>

        <div style="margin:14px 0">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong>Size (US):</strong>
            <a href="help.html#sizing" style="font-size:13px">Sizing guide</a>
          </div>
          <div class="size-grid" id="pdp-size-grid" role="group" aria-label="Choose US size">
            ${(product.sizes || []).map((sz) => `
              <button type="button" class="size-btn" data-size="${sz}" aria-pressed="${sz === selectedSize}">${sz}</button>
            `).join("")}
          </div>
          <div id="pdp-size-msg" class="inline-alert bad" hidden></div>
        </div>

        <button type="button" class="btn neon" id="pdp-add-btn" style="width:100%;padding:14px;font-size:16px">Add to Basket</button>

        <div id="f1-stock-mount" class="box">
          <strong>Find Nearby Stock &amp; Reserve</strong>
          <p class="mu" style="margin:6px 0 0">${selectedSize ? `Selected US ${selectedSize}. Nearby store stock panel activates in Phase 3.` : "Select a size above to check store stock near you."}</p>
        </div>

        <div style="margin-top:16px">
          <details class="box" open>
            <summary><strong>Best For &amp; Specs</strong></summary>
            <p class="mu" style="margin:8px 0 0">Ideal for: <strong>${escapeHtml(product.bestFor)}</strong>. Drop: ${product.dropMm} mm. Approx. weight: ${product.weightG} g.</p>
          </details>
          <details class="box">
            <summary><strong>30-Day Trial Guarantee &amp; Shipping</strong></summary>
            <p class="mu" style="margin:8px 0 0">Try them for 30 days under our sample policy. Members receive free standard shipping across Jabodetabek and Bandung.</p>
          </details>
        </div>
      </div>
    </div>

    <section id="reviews" class="section" style="margin-top:28px;border-top:1px solid var(--bd)">
      <div id="f2-reviews-mount"></div>
    </section>

    <section class="section" style="border-top:1px solid var(--bd)">
      <div id="f4-similar-mount"></div>
    </section>
  `;

  mount.querySelectorAll("[data-color-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedColorIdx = Number(btn.dataset.colorIdx);
      mount.querySelectorAll("[data-color-idx]").forEach((b) =>
        b.setAttribute("aria-pressed", String(Number(b.dataset.colorIdx) === selectedColorIdx))
      );
      mount.querySelector("#pdp-color-name").textContent = activeColor().name;
      mount.querySelector("#pdp-gallery").innerHTML = shoeSvg(product, activeColor().hex, 320);
    });
  });

  mount.querySelectorAll(".width-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedWidth = btn.dataset.width;
      mount.querySelectorAll(".width-btn").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.width === selectedWidth))
      );
    });
  });

  mount.querySelectorAll(".size-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSize = Number(btn.dataset.size);
      mount.querySelectorAll(".size-btn").forEach((b) =>
        b.setAttribute("aria-pressed", String(Number(b.dataset.size) === selectedSize))
      );
      const errEl = mount.querySelector("#pdp-size-msg");
      if (errEl) errEl.hidden = true;
      document.dispatchEvent(new CustomEvent("pdp:size-change", { detail: { size: selectedSize } }));
      const spMount = mount.querySelector("#f1-stock-mount");
      renderStockPanel(spMount, { product, size: selectedSize });
    });
  });

  mount.querySelector("#pdp-add-btn").addEventListener("click", () => {
    const errEl = mount.querySelector("#pdp-size-msg");
    if (!selectedSize) {
      errEl.textContent = "Please select a US shoe size before adding to your basket.";
      errEl.hidden = false;
      mount.querySelector(".size-btn")?.focus();
      return;
    }
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      size: selectedSize,
      width: selectedWidth,
      color: activeColor().name,
      qty: 1
    });
    showToast(`Added ${product.name} (US ${selectedSize}) to basket.`, "ok");
    openCartDrawer();
  });
  if (selectedSize) {
    const spMount = mount.querySelector("#f1-stock-mount");
    renderStockPanel(spMount, { product, size: selectedSize });
  }
}

init();
