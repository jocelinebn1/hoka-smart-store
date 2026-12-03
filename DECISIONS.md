# Decisions & Assumptions Log

This file records architectural choices and sensible defaults made during the implementation of **HOKA Indonesia – Smart Store** (based on `PRD.md` v1.0).

1. **Reference Files Location:** `HOKA Indonesia – Smart Store Prototype.html` is located in the repository root and preserved untouched as a reference. `AoL_Group_2.pdf` is not present locally; `PRD.md` is used as the single source of truth.
2. **Build Track (`C-01`):** Pure static HTML5, CSS3, and ES2022 modules with zero build step and zero runtime CDN dependencies. Only `/api/chat.js` and `/api/summarize.js` execute server-side on Vercel.
3. **Promo Copy Update (Prototype Defect #7):** Replaced the expired "Black Friday 26–30 Nov 2026" hero copy with the config-driven **Year-End Sale** (`1 – 31 December 2026`) stored in `site.config.json`.
4. **QR Generation (`C-06`, `F1-A4`):** Vendored `qrcode-generator` v2.0.4 (MIT) as an ES module at `assets/vendor/qrcode.js` with `LICENSE-qrcode-generator.txt` so reservation and order QR codes are standards-compliant and decodable offline.
5. **Sample Catalog & Stores:** Retained the 6 prototype shoe models with exact specs/prices and added 7 additional models across road, trail, walking, gym/training, hiking, and recovery categories plus 4 apparel stubs, all clearly labeled as sample data. The 7 stores cover Jakarta (×3), Depok, Bekasi, Karawang, and Bandung with approximate sample coordinates.
6. **WhatsApp Handoff Contact:** `site.config.json` uses placeholder `6281200000000` (`whatsappIsPlaceholder: true`) until a real team contact number is supplied.
7. **LLM Provider & Local Dev Server:** `/api/_providers/` supports both `gemini` and `anthropic` adapters, selectable via `LLM_PROVIDER`. A lightweight local Node server (`tests/local-dev-server.mjs`) mirrors Vercel routes for local testing alongside `npx serve .` static verification.
8. **Typography & Icons (`C-06`, Prototype Defect #8):** System font stack (`Trebuchet MS`, `Segoe UI`, `system-ui`, `Impact`/`Arial Black` wordmark) with zero external font requests, and custom inline SVG icons (`assets/js/ui/icons.js`) replacing all emoji icons.
