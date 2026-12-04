# AGENTS.md: standing rules for this repository

Project: **HOKA Indonesia – Smart Store**, an unofficial student concept recreation of the HOKA Indonesia e-commerce site with 5 AI-powered features. These rules apply to every session and every agent. Specs live in `PRD.md` (source of truth) and `docs/implementation_plan.md` (phased plan). Live progress lives in `docs/PROGRESS.md`.

## Orientation (read in this order at the start of every session)
1. `docs/PROGRESS.md`: what is done, what is next, known bugs.
2. The relevant section of `PRD.md` for the task at hand (use search/grep and line ranges, do not re-read the whole file each time).
3. `DECISIONS.md` for assumptions already made.

## Environment
- Windows 11, PowerShell. Paths may contain spaces. Prefer `node` scripts over shell-specific syntax. Do not chain with `&&` (use separate commands or `;`).
- Node 26, npm 11, Git 2.52. The `vercel` CLI is not installed globally (use `npx vercel`).
- Local site URL used so far: `http://localhost:4173/`.

## Non-negotiable rules
1. **Build track = HTML code.** Vanilla HTML5, CSS3, ES2022 modules. No React/Vue/Next/Tailwind, no build step. A `package.json` is allowed only for dev tooling (tests, Playwright) and must not define a `build` script. Server-side code exists only in `/api/chat.js` and `/api/summarize.js`.
2. **Exactly 5 features** (PRD §6.1–6.5): F1 Find Nearby Stock & Reserve, F2 Share Your Fit & Earn Rewards, F3 Get Instant Help with AI Chatbot, F4 Discover Products Based on Your Preferences, F5 Find Your Fit: Shoe Finder & Compare. Pillars: AI Recommendation System, Generative AI, Gamification. Implement the store-ranking formula and recommender math exactly as written in the PRD.
3. **The chatbot is an LLM agent with tool calling, not a rule-based bot** (PRD §6.3, §9.1). No intent keyword lists, regex routers or scripted dialogue trees on the main chat path. The only fallback is the minimal, clearly labeled "Basic mode" (FAQ search + quick replies). Summaries and compare verdicts may fall back to templates.
4. **No secrets in the repo or client.** Keys only in `.env` (gitignored) locally and Vercel env vars in production. Never ask for keys or passwords in chat. Run local API tests with `node --env-file=.env tests/local-dev-server.mjs`.
5. **No scraping, copying or hotlinking from hoka.com.** Use generated SVG/local images and credit every asset and vendored library in `ASSET_CREDITS.md`.
6. **Disclaimer + noindex** on every page (PRD C-08). Sample data stays labeled as sample.
7. **Accessibility is a requirement**: focus-trapped modals, keyboard-complete flows, labeled controls, `aria-live` for chat/toasts, AA contrast, reduced-motion support.
8. **Escape or sanitize all dynamic text** (`textContent` or the strict sanitizer). No inline `onclick` string templates. No `alert()`/`confirm()`.
9. **Engines in `assets/js/engines/` are pure** (no DOM, window or localStorage), take dependencies as arguments, and have `node --test` tests.
10. **Never invent facts** about HOKA's real prices, stock or policies beyond clearly labeled sample data.
11. **MUST before SHOULD.** Do Phase 7 items only after all MUST acceptance criteria pass, and never break a MUST while adding a SHOULD.

## Working discipline (credits and context are limited, so protect progress)
- **Checkpoint often:** after each coherent unit of work, run the relevant tests, `git add -A`, commit with `phase-N: <summary>`, and update `docs/PROGRESS.md` (done / next / known bugs). Never leave work uncommitted at the end of a session.
- **Verify with scripts, not by hand:** write reusable Playwright scripts in `tests/e2e/` (one per scenario or feature) and re-run them, rather than manually re-browsing. Always check for console errors and failed network requests.
- Read narrowly (grep, line ranges). Edit with targeted replacements. Do not rewrite whole files to change a few lines.
- Do not re-verify things already marked verified in `docs/PROGRESS.md` unless you changed code that affects them.
- If you are running low on context or budget, stop starting new work, finish the current unit, commit, and write precise "NEXT STEPS" in `docs/PROGRESS.md`.
- Keep `DECISIONS.md` updated for every assumption or deviation from the PRD.
