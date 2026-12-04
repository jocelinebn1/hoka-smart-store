import { ensureSeeded, getSessionUser, readKey, writeKey, subscribe } from "./store.js";
import { iconSvg } from "./ui/icons.js";
import { mountDemoPanel } from "./ui/demoPanel.js";
import { openCartDrawer } from "./ui/cartDrawer.js";

export function formatIdr(amount) {
  return "Rp " + Math.round(Number(amount) || 0).toLocaleString("id-ID");
}

export function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (ch) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
  ));
}

export async function loadSiteConfig() {
  try {
    const res = await fetch("./site.config.json");
    if (res.ok) return await res.json();
  } catch { /* fallback */ }
  return {
    siteName: "HOKA Indonesia – Smart Store",
    promo: {
      title: "Year-End Sale",
      badge: "YEAR-END SALE UP TO 30% OFF + FREE SHIPPING FOR MEMBERS",
      dates: "1 – 31 December 2026",
      cta: "Shop Year-End Sale"
    },
    disclaimer: "Unofficial student concept prototype for a university course. Not affiliated with HOKA or Deckers. Products, stock, reviews and stores are sample data.",
    shipping: { freeShippingThreshold: 2500000, standardFee: 35000, memberFreeShipping: true },
    defaultArea: { name: "Jakarta Pusat", lat: -6.1754, lng: 106.8272 }
  };
}

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === "dark" || theme === "light") {
    root.setAttribute("data-theme", theme);
  } else {
    root.removeAttribute("data-theme");
  }
}

function renderShellHeader(config, activePath) {
  const dismissed = readKey("disclaimer_dismissed", false);
  const user = getSessionUser();
  const cart = readKey("cart", []);
  const cartCount = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  const pointsMap = readKey("points", {});
  const userPts = user ? (pointsMap[user.id]?.balance ?? 0) : 0;

  const navItems = [
    { href: "/shop?tag=new", label: "New" },
    { href: "/shop?gender=women", label: "Women" },
    { href: "/shop?gender=men", label: "Men" },
    { href: "/shop?gender=kids", label: "Kids" },
    { href: "/shop?type=apparel", label: "Apparel" },
    { href: "/shop?sale=1", label: "Sale" },
    { href: "/finder", label: "Shoe Finder" },
    { href: "/stores", label: "Stores" }
  ];

  const headerHost = document.getElementById("site-chrome-top");
  if (!headerHost) return;

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  headerHost.innerHTML = `
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <div class="disclaimer-strip ${dismissed ? "hidden" : ""}" id="disclaimer-strip" role="region" aria-label="Prototype disclaimer">
      <span>${escapeHtml(config.disclaimer)}</span>
      <button type="button" id="dismiss-disclaimer" aria-label="Dismiss disclaimer banner">Dismiss</button>
    </div>
    <div class="promo-bar">
      <span>${escapeHtml(config.promo?.badge || "Year-End Sale")}</span>
      <a href="/shop?sale=1">${escapeHtml(config.promo?.cta || "Shop Now")}</a>
    </div>
    <header class="site-header">
      <div class="header-inner">
        <a class="logo" href="/" aria-label="HOKA Indonesia Smart Store Home">HOKA</a>
        <button class="nav-toggle" type="button" id="nav-toggle" aria-expanded="false" aria-controls="main-nav">
          ${iconSvg("menu", 18)} <span class="sr-only">Menu</span>
        </button>
        <nav class="main-nav" id="main-nav" aria-label="Primary navigation">
          ${navItems.map((n) => {
            const slug = activePath ? "/" + activePath.replace(/\.html$/, "") : "";
            const current = slug && n.href.startsWith(slug) ? 'aria-current="page"' : "";
            return `<a href="${n.href}" ${current}>${escapeHtml(n.label)}</a>`;
          }).join("")}
        </nav>
        <form class="header-search" id="header-search-form" role="search">
          <input id="header-search-input" type="search" placeholder="Search or say “plush shoes for long runs”" aria-label="Search shoes">
          ${SR ? `<button type="button" id="header-voice-btn" aria-label="Voice search" title="Voice search">${iconSvg("mic", 17)}</button>` : ""}
          <button type="submit" aria-label="Submit search">${iconSvg("search", 17)}</button>
        </form>
        <div class="header-actions">
          <button type="button" class="icon-btn" id="theme-toggle" aria-label="Toggle dark mode" title="Toggle theme">
            ${iconSvg("moon", 15)} <span class="sr-only">Theme</span>
          </button>
          ${user ? `<a class="points-pill" href="/rewards" id="header-points-pill" title="Smart Store Rewards">${iconSvg("sparkle", 12)} <span id="header-points-val">${userPts}</span> pts</a>` : ""}
          <a class="icon-btn" href="/account" id="header-account-link">
            ${iconSvg("user", 15)} <span>${user ? escapeHtml(user.name.split(" ")[0]) : "Sign in"}</span>
          </a>
          <a class="icon-btn" href="/cart" id="header-cart-link" aria-label="Shopping cart with ${cartCount} items">
            ${iconSvg("cart", 15)} <span class="badge-count" id="header-cart-count">${cartCount}</span>
          </a>
        </div>
      </div>
    </header>
  `;

  document.getElementById("dismiss-disclaimer")?.addEventListener("click", () => {
    writeKey("disclaimer_dismissed", true);
    document.getElementById("disclaimer-strip")?.classList.add("hidden");
  });

  const navToggle = document.getElementById("nav-toggle");
  const mainNav = document.getElementById("main-nav");
  navToggle?.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });

  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = cur === "dark" ? "light" : "dark";
    writeKey("theme", next);
    applyTheme(next);
  });

  document.getElementById("header-search-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = document.getElementById("header-search-input")?.value.trim();
    if (val) {
      window.location.href = `/shop?q=${encodeURIComponent(val)}`;
    } else {
      window.location.href = "/shop";
    }
  });

  if (SR) {
    document.getElementById("header-voice-btn")?.addEventListener("click", () => {
      const rec = new SR();
      rec.lang = "en-ID";
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || "";
        if (transcript) {
          window.location.href = `/shop?q=${encodeURIComponent(transcript)}`;
        }
      };
      rec.start();
    });
  }
}

function renderShellFooter(config) {
  const footerHost = document.getElementById("site-chrome-bottom");
  if (!footerHost) return;
  footerHost.innerHTML = `
    <footer class="site-footer">
      <div class="footer-grid">
        <div>
          <h3>Shop</h3>
          <ul>
            <li><a href="/shop?category=road">Road Running</a></li>
            <li><a href="/shop?category=trail">Trail Running</a></li>
            <li><a href="/shop?category=gym">Gym &amp; Training</a></li>
            <li><a href="/shop?category=walking">Walking &amp; Recovery</a></li>
            <li><a href="/finder">Shoe Finder Quiz</a></li>
          </ul>
        </div>
        <div>
          <h3>Smart Features</h3>
          <ul>
            <li><a href="/product?id=clifton-11">Find Nearby Stock (F1)</a></li>
            <li><a href="/rewards">Reviews &amp; Rewards (F2)</a></li>
            <li><a href="/account">Running Profile (F4)</a></li>
            <li><a href="/compare?ids=bondi-9,clifton-11">Compare Shoes (F5)</a></li>
          </ul>
        </div>
        <div>
          <h3>Customer Care</h3>
          <ul>
            <li><a href="/help">Help &amp; Policies</a></li>
            <li><a href="/help#returns">30-Day Trial Guarantee</a></li>
            <li><a href="/help#sizing">Sizing Guide</a></li>
            <li><a href="/stores">Store Locator</a></li>
          </ul>
        </div>
        <div>
          <h3>Prototype Info</h3>
          <ul>
            <li><a href="/account">Account &amp; Demo Personas</a></li>
            <li><a href="/admin">Admin Demo Console</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-disclaimer">
        <strong>Concept Prototype Notice:</strong> ${escapeHtml(config.disclaimer)}
        Group 2, LB81, Creativepreneurship, Binus University Bandung.
      </div>
    </footer>
  `;
}

function mountGlobalPlaceholderControls() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("demo") !== "0" && !document.getElementById("demo-fab")) {
    const demoBtn = document.createElement("button");
    demoBtn.type = "button";
    demoBtn.id = "demo-fab";
    demoBtn.className = "demo-fab";
    demoBtn.innerHTML = `${iconSvg("wrench", 14)} <span>Demo tools</span>`;
    document.body.appendChild(demoBtn);
  }
  if (!document.getElementById("chat-fab")) {
    const chatBtn = document.createElement("button");
    chatBtn.type = "button";
    chatBtn.id = "chat-fab";
    chatBtn.className = "chat-fab";
    chatBtn.innerHTML = `${iconSvg("chat", 16)} <span>Ask HOKA</span>`;
    document.body.appendChild(chatBtn);
  }
}

export async function initApp(activePath = "") {
  const savedTheme = readKey("theme", null);
  if (savedTheme) applyTheme(savedTheme);

  await ensureSeeded(false);
  const config = await loadSiteConfig();
  renderShellHeader(config, activePath);
  renderShellFooter(config);
  mountGlobalPlaceholderControls();

  subscribe("cart", () => renderShellHeader(config, activePath));
  subscribe("session", () => renderShellHeader(config, activePath));
  subscribe("points", () => renderShellHeader(config, activePath));

  try { mountDemoPanel(); } catch (err) { console.warn("Demo panel init:", err); }

  document.addEventListener("click", (e) => {
    const cartLink = e.target.closest("#header-cart-link");
    if (cartLink && !activePath.includes("cart.html") && !activePath.includes("checkout.html")) {
      e.preventDefault();
      openCartDrawer();
    }
  });

  return { config };
}
