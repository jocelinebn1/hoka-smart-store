# Implementation Plan & Task List: HOKA Indonesia – Smart Store

> **Single Source of Truth:** `PRD.md` (v1.0, 3 Dec 2026)  
> **Build Track:** Vanilla HTML5, CSS3, ES2022 Modules (no framework, no build step) + 2 Vercel Serverless Functions (`/api/chat.js`, `/api/summarize.js`)  
> **Workspace Findings:** `HOKA Indonesia – Smart Store Prototype.html` is present in the workspace root (instead of `/reference/`), and `AoL_Group_2.pdf` is not present on disk; `PRD.md` provides the complete specification. Node `v26.13.1`, npm/npx `11.20.0`, and Git `2.52.0` are available; global `vercel` CLI is not currently installed.

---

## 1. Exact File Tree

```text
/ (repo root; static site)
├─ index.html                  # Home: F4 Picked for you / Guest Popular + Personalize, F5 Shoe Finder CTA, Year-End Sale hero
├─ shop.html                   # Shop: B-01 filters/sort/search, F5 compare tray + NL/voice search, F4 Recommended sort + AI match %
├─ product.html                # Product (?id=): B-02 PDP, F1 Stock & Reserve + QR + alternatives, F2 Reviews + AI summary + Write Review, F4 You may also like
├─ compare.html                # Compare (?ids=): F5 side-by-side table, best-value highlights (★ + bold), AI verdict + template fallback
├─ finder.html                 # Shoe Finder: F5 5-question quiz, top 3 picks, F1 stock in user size, Compare 3
├─ cart.html                   # Cart: B-03 line items, qty, remove, voucher code, member/Flyer free shipping
├─ checkout.html               # Checkout: B-05 3-step flow, B-06 8+1 payment methods + Smart tip, B-07 simulated payment & stock recheck
├─ order.html                  # Order confirmation (?id=): B-08 HK-##### receipt, pick-up QR, points earned
├─ account.html                # Account: B-09 profile, F4 preferences & learned traits + reset, orders & timeline, F1 reservations, F2 points
├─ rewards.html                # Rewards: F2 points balance, tier progress (Starter/Pacer/Flyer), 8 badges, voucher redemption, ledger
├─ stores.html                 # Store Locator: B-10 7 stores (Jakarta×3, Depok, Bekasi, Karawang, Bandung), hours, distance, Maps link + SVG map
├─ help.html                   # Help & Policies: FAQ, shipping, 30-day guarantee, returns, sizing guide, payments (synced with kb.json)
├─ admin.html                  # Admin Demo (SHOULD): stock editor, review moderation, gamification rules, chatbot KB editor
├─ 404.html                    # Custom 404 page
├─ site.config.json            # Year-End Sale promo copy/dates, WhatsApp placeholder, free-shipping threshold, feature flags
├─ vercel.json                 # cleanUrls, security headers (CSP, nosniff, Referrer-Policy, Permissions-Policy), X-Robots-Tag: noindex, caching, 404
├─ .env.example                # LLM_PROVIDER, LLM_API_KEY, LLM_MODEL, RATE_LIMIT_PER_MIN
├─ .gitignore                  # .env, .vercel, node_modules, OS artifacts
├─ README.md                   # Run instructions, env vars, deploy steps, live URL, demo script
├─ ASSET_CREDITS.md            # Every local SVG/image and vendored library + license
├─ DECISIONS.md                # Assumptions, design choices, and any PRD clarifications
├─ HOKA Indonesia – Smart Store Prototype.html  # Existing reference prototype (preserved untouched)
│
├─ assets/
│  ├─ css/
│  │  ├─ tokens.css            # Light/dark/prefers-color-scheme tokens, focus ring, reduced-motion tokens
│  │  ├─ base.css              # Reset, typography, landmarks, top disclaimer strip, header/mega-nav/mobile drawer, footer
│  │  ├─ components.css        # Cards, chips, size grid, stock rows, review cards, bars, AI dashed box, toasts, focus-trapped modal, chat widget, demo panel
│  │  └─ pages.css             # Page layouts (hero, shop filters, PDP 2-col, compare sticky col, finder wizard, checkout stepper, account/rewards/admin)
│  ├─ img/                     # Local generated static visual assets if needed (hero graphic/badges), all credited in ASSET_CREDITS.md
│  ├─ vendor/
│  │  ├─ qrcode.js             # Vendored MIT-licensed QR generator (Kazuhiko Arase qrcode-generator ESM wrapper)
│  │  └─ LICENSE-qrcode-generator.txt
│  └─ js/
│     ├─ app.js                # Global bootstrap: header/footer/disclaimer, theme, i18n, cart drawer, auth modal, demo panel, lazy chat mount
│     ├─ store.js              # Namespaced localStorage (hoka.smart.v1.*), schemaVersion, try/catch safe storage, event bus, seed/reset, demo clock
│     ├─ i18n.js               # EN/ID translation loader & DOM helper (SHOULD)
│     ├─ auth.js               # Mock auth (Dimas, Sari, guest/sign-up), action continuation after sign-in modal
│     ├─ cart.js               # Cart CRUD, voucher code application, shipping rules
│     ├─ orders.js             # Order creation (HK-#####), stock consumption, points credit, timeline progression
│     ├─ inventory.js          # Seeded PRNG inventory[productId][storeId][size], hold/release/consume
│     ├─ reservations.js       # RSV-##### creation, 24h expiry check against demo clock, cancel, collect
│     ├─ rewards.js            # Bridges store state with rewardsEngine (points ledger, tiers, 8 badges, voucher redeem)
│     ├─ events.js             # Analytics-lite ring buffer (max 500 events)
│     ├─ data/
│     │  ├─ products.json      # 13 footwear products (6 exact prototype + Speedgoat, Challenger, Transport, Kawana, Gaviota, Kaha, ORA) + 4 apparel stubs
│     │  ├─ stores.json        # 7 sample stores (Grand Indonesia, Plaza Senayan, Pondok Indah Mall, Margo City Depok, Summarecon Bekasi, PVJ Bandung, Karawang)
│     │  ├─ reviews.json       # Seeded verified reviews (≥12 Clifton 11, ≥12 Bondi 9, ≥6 each other shoe; EN+ID; ~80/10/10 fit)
│     │  ├─ kb.json            # ≥25 FAQ/policy passages (shipping, 30-day guarantee, returns, payments, sizing, hours, points, promo, contact)
│     │  ├─ rewards.json       # Points rules, tiers (Starter/Pacer/Flyer), 8 badges, redeem catalog
│     │  ├─ moderation.json    # EN + ID profanity/spam word list
│     │  └─ i18n/
│     │     ├─ en.json         # English UI strings
│     │     └─ id.json         # Bahasa Indonesia UI strings (SHOULD)
│     ├─ engines/              # PURE MODULES: Zero DOM/window/localStorage access (node --test runnable)
│     │  ├─ storeRanker.js     # Haversine + exact PRD §6.1 formula (0.45 dist + 0.35 stock + 0.15 hours + 0.05 overstock)
│     │  ├─ recommender.js     # 12-dim product vector, online preference vector (α=0.2), cosine + budget + stock bonus, diversity cap, reason chips
│     │  ├─ summarizer.js      # Hard stats calc, ±1% validator, deterministic template summary & compare verdict fallbacks
│     │  ├─ rewardsEngine.js   # Pure points, tier, badge evaluation, voucher generation math
│     │  ├─ compareEngine.js   # Pure best-value per row computation
│     │  ├─ chatTools.js       # 9 tool implementations (search_products, get_product, check_stock, recommend_products, compare_products, get_order_status, search_policies, get_user_context, handoff_to_human)
│     │  ├─ chatBasic.js       # Basic-mode fallback FAQ search over kb.json + quick replies
│     │  ├─ chatAgent.js       # Client-side LLM tool-calling loop (≤4 iterations), 8s timeout, rich card extraction, fallback trigger
│     │  └─ nlsearch.js        # EN/ID natural-language query → facet parser
│     ├─ ui/
│     │  ├─ modal.js           # Focus-trapped modal with Esc close and focus return
│     │  ├─ toast.js           # Accessible aria-live toast notifications (replaces alert())
│     │  ├─ icons.js           # Inline SVG icon set (incl. AI sparkle), zero emojis
│     │  ├─ shoeSvg.js         # Parametric SVG shoe renderer (road, trail, lifestyle/slide silhouettes, recolorable)
│     │  ├─ qr.js              # SVG QR code renderer using vendored assets/vendor/qrcode.js
│     │  ├─ stars.js           # Accessible star rating display & input widget
│     │  ├─ chatWidget.js      # Chat drawer/sheet UI, sanitized text rendering, rich cards, Web Speech mic, thumbs feedback, WhatsApp handoff
│     │  ├─ demoPanel.js       # Floating Demo tools drawer (personas, reset, simulate delivery, +24h clock, force pay fail, force Basic mode, events)
│     │  └─ onboardingModal.js # Skippable 6-step F4 preference wizard
│     └─ pages/
│        ├─ home.js
│        ├─ shop.js
│        ├─ product.js
│        ├─ compare.js
│        ├─ finder.js
│        ├─ cart.js
│        ├─ checkout.js
│        ├─ order.js
│        ├─ account.js
│        ├─ rewards.js
│        ├─ stores.js
│        ├─ help.js
│        └─ admin.js
│
├─ api/                        # Vercel Serverless Functions (Node ≥ 20)
│  ├─ chat.js                  # POST /api/chat (stateless LLM + native tool calling, validation, rate limit, 8s timeout)
│  ├─ summarize.js             # POST /api/summarize (reviews summary & compare verdict)
│  ├─ _tools.js                # Tool JSON schemas for LLM function calling
│  ├─ _rateLimit.js            # Per-IP sliding-window rate limiter + input/timeout helpers
│  └─ _providers/
│     ├─ gemini.js             # Gemini API adapter normalizing tool calls/results
│     └─ anthropic.js          # Anthropic Messages API adapter normalizing tool calls/results
│
├─ tests/
│  ├─ storeRanker.test.mjs     # F1-A8
│  ├─ recommender.test.mjs     # F4-A1, F4-A2, F4-A5
│  ├─ summarizer.test.mjs      # F2-A7 + templates
│  ├─ rewards.test.mjs         # Points, tiers, badges, redemption
│  ├─ compare.test.mjs         # F5-A3 best-value highlighting
│  ├─ chatTools.test.mjs       # All 9 tools + order ownership check (F3-A3)
│  ├─ chatBasic.test.mjs       # Basic-mode FAQ search
│  ├─ nlsearch.test.mjs        # EN/ID NL search parser
│  ├─ qr.test.mjs              # F1-A4 real QR encoding/decoding verification
│  ├─ chat-eval.json           # ≥30 varied utterances (EN, ID, code-mixed, typos, multi-intent, follow-up, ambiguous, off-topic, prompt injection)
│  ├─ chat-eval.mjs            # F3-A9 live NLU evaluation runner against /api/chat + chatTools.js
│  └─ local-dev-server.mjs     # Local Node server serving static site + /api/* for dev/QA when vercel dev isn't used
│
└─ docs/
   ├─ screenshots/             # Desktop (1440×900) & Mobile (390×844) PNGs per PRD §14
   ├─ sitemap.mmd              # Mermaid site map matching PRD §5
   ├─ sitemap.svg              # Exported SVG diagram
   ├─ traceability.md          # Use-case → feature → page → requirement IDs
   ├─ feature-summary.md       # PRD Table 2.1 rows incl. F5
   └─ TEST_REPORT.md           # Device matrix, Lighthouse, axe, scenarios S1–S4, F3-A9 eval table, live URL
```

---

## 2. Module Boundaries & Architectural Rules

1. **Zero-DOM Pure Engines (`/assets/js/engines/*.js`):**
   - `storeRanker.js`, `recommender.js`, `summarizer.js`, `rewardsEngine.js`, `compareEngine.js`, `chatTools.js`, `chatBasic.js`, and `nlsearch.js` MUST NOT import `window`, `document`, `localStorage`, or any `ui/` or `pages/` module.
   - All dependencies (catalog, inventory, stores, user profile, orders, clock) are passed explicitly as arguments, making them 100% deterministic and directly testable with `node --test`.
2. **State & Persistence Layer (`store.js` + domain managers):**
   - `store.js` owns all `localStorage` (`hoka.smart.v1.*`) and `sessionStorage` (`hoka.smart.v1.chat`) reads/writes wrapped in `try/catch`, schema migration (`schemaVersion: 1`), seeded initialization, and a pub/sub event bus.
   - Domain modules (`auth.js`, `cart.js`, `orders.js`, `inventory.js`, `reservations.js`, `rewards.js`, `events.js`) encapsulate business state mutations and call pure engines where needed.
3. **UI Components (`/assets/js/ui/*.js`):**
   - Reusable accessible primitives (`modal.js` with focus trap & focus restore, `toast.js`, `icons.js`, `shoeSvg.js`, `qr.js`, `stars.js`, `chatWidget.js`, `demoPanel.js`, `onboardingModal.js`).
   - All dynamic text uses `textContent` or a strict sanitizer (for chat bold/italic/links/line-breaks only). Zero inline `onclick` string templates; all bindings use `addEventListener` or event delegation.
4. **Page Controllers (`/assets/js/pages/*.js`):**
   - Each page imports `app.js`, domain modules, UI primitives, and engines.
   - Every feature initialization block inside a page controller is wrapped in `try/catch` (C-10 progressive enhancement) so a failure in one feature never breaks baseline navigation or checkout.
5. **Stateless Serverless API (`/api/*.js`):**
   - Only `/api/chat.js` and `/api/summarize.js` execute server-side. They hold no user/session/inventory state; they validate & size-limit requests, enforce per-IP rate limiting, invoke the configured provider (`_providers/gemini.js` or `_providers/anthropic.js`) with an 8 s timeout, and return normalized JSON (`final` | `tool_calls` | `text`) without logging user content or leaking keys/stack traces.
6. **Client–Server Chat Loop (`chatAgent.js`):**
   - Runs up to 4 tool-calling iterations against `/api/chat`, executes tool calls locally via `chatTools.js`, builds rich UI cards solely from verified tool outputs (never LLM markup), and gracefully falls back to `chatBasic.js` with the Basic mode banner on any network/503/429/timeout error.

---

## 3. Assumptions & Decisions (to record in `DECISIONS.md`)

1. **Reference Files Location:** `HOKA Indonesia – Smart Store Prototype.html` is in the repository root and will remain untouched as reference. `AoL_Group_2.pdf` is not present locally; `PRD.md` is used as the authoritative spec.
2. **Default LLM Provider & Model:** We will support both `gemini` and `anthropic` via `/api/_providers/`. Default `.env.example` will target `gemini` using a verified current low-cost model ID looked up from official Google Gemini API docs at Phase 5 (e.g., `gemini-2.5-flash`—will confirm in docs before finalizing). **User input required for Phase 5/9 live evaluation & deployment:** a valid `LLM_API_KEY` (and preferred provider if not Gemini).
3. **WhatsApp Handoff Number:** Placeholder `+6281200000000` in `site.config.json` (marked clearly as a student-prototype placeholder) until the user provides a real number.
4. **Catalog & Store Coordinates:** The 6 prototype shoes use exact PRD/prototype specs; 7 additional footwear models (Speedgoat 6, Challenger 7, Transport, Kawana 2, Gaviota 5, Kaha 2 GTX, ORA Recovery Slide 3) and 4 apparel stubs (Crew Sock, Performance Cap, Glide Tee, Running Belt) use realistic sample specs/prices in IDR. The 7 Indonesian stores use approximate mall coordinates across Jakarta (×3), Depok, Bekasi, Karawang, and Bandung, labeled `(sample)`.
5. **Vendored QR Library:** We will vendor `qrcode-generator` (MIT license) into `assets/vendor/qrcode.js` with `LICENSE-qrcode-generator.txt` so QR codes are 100% standard-compliant and decodable offline without CDN dependencies (C-06, F1-A4).
6. **Local Testing of `/api/*`:** Because `vercel` CLI is not installed globally, we will build `tests/local-dev-server.mjs` (Node ≥ 20 built-in `http`) to mount `/api/chat.js` and `/api/summarize.js` alongside static files for Phase 5 & Phase 8 QA, while still verifying pure static behavior with `npx serve .` (zero env vars → Basic mode).
7. **SHOULD Items Scope:** Phase 7 (Admin demo, Bahasa Indonesia toggle, interactive store map SVG/view, apparel stubs, NL search polish) will be executed only after all MUST criteria in Phases 0–6 pass cleanly.

---

## 4. Phased Implementation Plan & Task List (PRD §15)

### Phase 0: Repo Scaffold, Tokens, Data Seeds, `store.js`, Layout Shell
- [ ] Review and obtain user approval on this Implementation Plan.
- [ ] Initialize `.gitignore`, `.env.example`, `site.config.json`, `vercel.json`, `DECISIONS.md`, `ASSET_CREDITS.md`, `README.md`.
- [ ] Create design system stylesheets (`tokens.css`, `base.css`, `components.css`, `pages.css`) preserving prototype colors, dark-mode `data-theme` + `prefers-color-scheme`, neon focus ring, `prefers-reduced-motion`, and mobile-first breakpoints (360 / 768 / 1024 / 1440).
- [ ] Create all seed JSON files in `assets/js/data/` (`products.json`, `stores.json`, `reviews.json`, `kb.json`, `rewards.json`, `moderation.json`).
- [ ] Vendor `assets/vendor/qrcode.js` + license file and build UI primitives (`icons.js`, `shoeSvg.js`, `qr.js`, `stars.js`, `modal.js`, `toast.js`).
- [ ] Implement `store.js` (namespaced `hoka.smart.v1.*`, `schemaVersion`, safe storage try/catch, seeded reset) and `app.js` (header with mega-nav/mobile drawer, dismissible C-08 disclaimer strip + footer disclaimer, `noindex` meta tag on all pages).
- [ ] Scaffold all HTML shells (`index.html`, `shop.html`, `product.html`, `compare.html`, `finder.html`, `cart.html`, `checkout.html`, `order.html`, `account.html`, `rewards.html`, `stores.html`, `help.html`, `404.html`).
- **Verify & Commit:** Open pages locally via `npx serve .`, verify browser console is clean, header/footer/disclaimer/dark-mode/360px layout render on every page. Commit `phase-0: scaffold layout, tokens, seeds, and store`.

### Phase 1: Baseline Commerce (B-01…B-12) + Mock Auth + Demo Tools
- [ ] Implement `auth.js` (guest state, Dimas & Sari demo persona sign-in, sign-up/sign-in modal with action preservation, B-04).
- [ ] Implement `inventory.js` (seeded PRNG inventory across 7 stores × 10 sizes), `cart.js` (drawer + page, B-03), `orders.js` (HK-#####, status timeline, B-08), `events.js` (500-event ring buffer, B-12).
- [ ] Implement `shop.js` (B-01: gender, category, line, price, cushion, support, width, sale filters, sort, text search, active-filter chips, empty state).
- [ ] Implement `product.js` baseline (B-02: gallery/colorways, width toggle, US 7–12 size grid, IDR formatting B-11, specs, Add to basket, accordions).
- [ ] Implement `cart.js` page & `checkout.js` (B-05 3-step flow, B-06 8+1 payment methods + Smart tip box, B-07 payment simulation success/failure + stock recheck).
- [ ] Implement `order.js` (B-08), `account.js` baseline (B-09 profile, orders timeline, reset data), `stores.js` (B-10 list, distance, hours, Maps links), `help.js` (FAQ from `kb.json`).
- [ ] Implement `demoPanel.js` (PRD §7: persona switcher, reset all data, simulate delivery, +24h clock, force payment failure, force Basic mode, event buffer viewer, `?demo=0`).
- **Verify & Commit:** Browser walkthrough of S1 Discover → Purchase (baseline), B-01…B-12 smoke check, payment failure retry, zero console errors. Commit `phase-1: baseline commerce, mock auth, and demo tools`.

### Phase 2: Pure Engines + Unit Tests (`node --test`)
- [ ] Implement `engines/storeRanker.js` (exact PRD §6.1 formula + haversine + explainability factors).
- [ ] Implement `engines/recommender.js` (12-dim vectors, online learning α=0.2, cosine + budget + stock bonus, greedy line diversity cap 2, truthful reason chips, cold-start popularity).
- [ ] Implement `engines/summarizer.js` (stats aggregator, ±1% percentage validator, deterministic review summary & verdict templates).
- [ ] Implement `engines/rewardsEngine.js` (points rules, tiers, 8 badges, voucher redeem math).
- [ ] Implement `engines/compareEngine.js` (best-value per row computation).
- [ ] Implement `engines/chatTools.js` (9 tool functions including order ownership check) and `engines/chatBasic.js` (FAQ passage search).
- [ ] Implement `engines/nlsearch.js` (EN + ID natural-language query parser).
- [ ] Write unit tests in `/tests/*.test.mjs` covering F1-A8, F1-A4 (QR check), F2-A7, F4-A1/A2/A5, F5-A3, rewards math, `chatTools`, `chatBasic`, `nlsearch`.
- **Verify & Commit:** Run `node --test tests/*.test.mjs` until 100% green. Commit `phase-2: pure engines and node unit tests`.

### Phase 3: F4 Personalization UI & F1 Store Stock & Reserve UI
- [ ] Build `onboardingModal.js` (skippable 6-step wizard, keyboard operable, awards *Profile Pro* + 20 pts) and wire to first sign-up, Home banner, and Account.
- [ ] Upgrade `home.js` & `shop.js` & `product.js` & `account.js` for F4: "Picked for you" rail (AI match %, reason chips, "Not for me" ✕, "Tune my picks"), guest "Popular this week" + "Because you viewed X" after ≥2 views, Shop "Recommended" sort + match badges, PDP "You may also like", Account learned traits & "Reset personalization" (F4-A1…A6).
- [ ] Implement `reservations.js` and F1 panel in `product.js`: "Stock for US N near you", area selector + silent-fallback Geolocation button, ranked stores with "Best match" ribbon & "Why this store?" factor bars, Reserve (held 24h) + real QR + live countdown + Cancel, "Pay online & pick up" → Checkout preselect, out-of-stock alternatives rail (F1-A1…A7).
- [ ] Wire `account.js` reservations list and `shop.js` "in stock in my size nearby" filter.
- **Verify & Commit:** Verify F1-A1…A7 and F4-A1…A6 in browser agent (desktop + mobile, geolocation deny test, reload persistence, zero console errors). Commit `phase-3: F1 store stock & reserve and F4 personalization UI`.

### Phase 4: F2 Verified Reviews & Gamification UI
- [ ] Implement `rewards.js` and `rewards.html` / `pages/rewards.js`: points balance, tier progress bar (Starter/Pacer/Flyer), 8 badge cards (locked/unlocked), redeem catalog (`HOKA-XXXXXX` vouchers), points ledger.
- [ ] Build F2 reviews section in `product.js`: rating distribution, sizing bars, comfort bars, AI summary box (sparkle badge, timestamp, 👍/👎 feedback, initially wired to `summarizer.js` template until Phase 5), filters (stars, fit, wide feet, photos), sort, 5-at-a-time pagination, photo lightbox.
- [ ] Build Write a Review flow: guest → sign-in modal; non-verified → disabled with reason; eligible → form with rating, fit, 4 comfort sliders, text (≥20 chars), ≤3 photos downscaled client-side ≤800 px with quota-full graceful handling, EN/ID moderation filter (`moderation.json`), immediate publish + toast `+50 pts` + animated header counter + reduced-motion confetti + badge dialog.
- [ ] Wire Flyer free-shipping perk and redeemed vouchers in `cart.js` & `checkout.js` (single-use enforcement).
- **Verify & Commit:** Verify F2-A1…A5 in browser agent (write review with/without photo, verify points/badges/tiers update live, redeem voucher in checkout). Commit `phase-4: F2 verified reviews, gamification, and rewards`.

### Phase 5: F3 LLM Chatbot + `/api/chat` & `/api/summarize`
- [ ] Look up current low-cost model ID in official Gemini & Anthropic docs; implement `api/_tools.js`, `api/_rateLimit.js`, `api/_providers/gemini.js`, `api/_providers/anthropic.js`, `api/chat.js`, and `api/summarize.js` enforcing input limits, 4KB tool truncation, 8s timeout, per-IP rate limiting, no logging of message content, and 503 when `LLM_API_KEY` is absent.
- [ ] Implement `engines/chatAgent.js` (4-iteration tool-calling loop, rich card payload builder from tool results, Basic-mode fallback on error/timeout/503/flag).
- [ ] Implement `ui/chatWidget.js` (launcher, 380×520 desktop / full-height mobile sheet, `aria-live="polite"`, Esc close & focus return, contextual suggestion chips, Web Speech mic `id-ID`/`en-ID`, rich cards with Reserve/Open actions, strict text sanitizer, 👍/👎 feedback, Clear chat, `sessionStorage` persistence, WhatsApp/email handoff card, Basic mode banner).
- [ ] Wire `product.js` F2 AI summary and `compare.js` F5 AI verdict to `/api/summarize` with client-side ±1% validator, `localStorage` caching, and template fallback (F2-A6, F5-A4).
- [ ] Create `tests/local-dev-server.mjs`, `tests/chat-eval.json` (≥30 utterances), and `tests/chat-eval.mjs` (F3-A9).
- **Verify & Commit:** Test Basic mode with zero env vars (`npx serve .`), then test live LLM & run `node tests/chat-eval.mjs` (≥90% tool/arg accuracy, 100% no-fabricated-facts) once `LLM_API_KEY` is available (if key is not yet provided, record exact block and proceed with Basic-mode verification while keeping Phase 5/9 live gate open until key is supplied). Commit `phase-5: F3 LLM chatbot, summarize API, and NLU eval suite`.

### Phase 6: F5 Shoe Finder & Compare + NL/Voice Search
- [ ] Implement `finder.js` (`finder.html`): 5-question keyboard-operable quiz, progress bar, Back, top-3 results with AI match %, truthful "Why it matches" bullets, nearby availability in user size (F1 ranker), View / Add to basket / Compare these 3, profile update + 10 pts + *Finder* badge.
- [ ] Implement `compare.js` (`compare.html`): deep-linkable `?ids=`, responsive sticky-first-column table, best-value cell highlighting (`★` + bold + tint, never color-only), AI verdict via `/api/summarize` + template fallback, inline 2–3 item enforcement (no `alert()`).
- [ ] Wire Shop compare tray (`shop.js`) and header NL + Web Speech voice search (`nlsearch.js` → removable "Understood as: …" chips on Shop).
- **Verify & Commit:** Verify F5-A1…A5 in browser agent (quiz rankings, shared compare URL in fresh session, NL search EN/ID, zero console errors). Commit `phase-6: F5 Shoe Finder, Compare, and NL/voice search`.

### Phase 7: SHOULD Items (After all MUSTs Pass)
- [ ] Build `admin.html` & `pages/admin.js`: clearly labeled demo-only editor for store stock, review moderation (hide/unhide), gamification point rules, and chatbot `kb.json` live editing.
- [ ] Implement `i18n.js` + `data/i18n/en.json` & `id.json`: header EN/ID toggle covering navigation, key CTAs, onboarding, and chatbot prompt context.
- [ ] Add interactive inline SVG store map to `stores.html` showing the 7 Jabodetabek/Bandung/Karawang pins + distance ring.
- [ ] Add 4 apparel stub items to `products.json` & `shop.js` (socks, cap, tee, belt) for cross-sell and working Kids/Apparel nav links.
- **Verify & Commit:** Re-verify all MUST tests still pass alongside SHOULD additions. Commit `phase-7: admin demo, ID i18n, store map, and apparel stubs`.

### Phase 8: Full QA, Accessibility, Performance & Report Deliverables
- [ ] Run browser agent checks across all 4 viewports (**1440×900, 820×1180, 390×844, 360×800**), light & dark mode, and keyboard-only passes (checkout, quiz, chat, modals).
- [ ] Execute E2E scenarios **S1 Runner**, **S2 Gym**, **S3 Guest chatbot** (live LLM + forced Basic mode), and **S4 Failure paths**.
- [ ] Run **axe** (0 critical/serious violations on 8 key pages) and **Lighthouse mobile** (Perf ≥ 85, A11y ≥ 95, Best Practices ≥ 95, SEO ≥ 90) and fix any issues found.
- [ ] Capture desktop + mobile screenshots into `docs/screenshots/` with exact PRD §14 filenames:
  - `fig-2-2-f1-find-nearby-stock`
  - `fig-2-3-f2-share-your-fit`
  - `fig-2-4-f3-ai-chatbot`
  - `fig-2-5-f4-preferences`
  - `fig-2-6b-f5-shoe-finder-compare`
- [ ] Generate `docs/sitemap.mmd`, `docs/sitemap.svg`, `docs/traceability.md`, `docs/feature-summary.md`, and complete `docs/TEST_REPORT.md`.
- **Verify & Commit:** All `node --test` suites, F3-A9 eval, axe, Lighthouse, and S1–S4 documented and passing. Commit `phase-8: QA verification, screenshots, and report deliverables`.

### Phase 9: Deployment & Live Smoke Test
- [ ] Initialize/verify clean Git history and verify `npx serve .` static execution (no env vars → Basic mode works cleanly).
- [ ] Configure Vercel (`vercel.json`) and deploy with `LLM_PROVIDER`, `LLM_API_KEY`, `LLM_MODEL`, `RATE_LIMIT_PER_MIN` (via `vercel --prod` if authenticated, or provide exact GitHub→Vercel steps in `README.md` if CLI auth is absent).
- [ ] Run PRD §12 live smoke test against the public HTTPS URL using the browser agent (8 pages, S1, live LLM `engine: "live"` + tool calls, forced Basic mode, zero console errors/mixed content, disclaimer & `noindex` headers, `/api/*` leak check).
- [ ] Record final public URL in `README.md` and `docs/TEST_REPORT.md`, and run final commit `phase-9: vercel deployment and live smoke test`.
