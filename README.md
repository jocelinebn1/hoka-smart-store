# HOKA Indonesia – Smart Store (Concept Prototype)

> **Disclaimer:** Unofficial student concept prototype for a university course (Group 2, LB81, Creativepreneurship, Binus University Bandung). Not affiliated with HOKA or Deckers. Products, stock, reviews, and stores are sample data.

**Live URL:** *(Pending Phase 9 Vercel deployment)*

## Features Implemented
- **F1:** Find Nearby Stock & Reserve (Haversine + multi-factor store ranker, real QR hold, BOPIS checkout)
- **F2:** Share Your Fit & Earn Rewards (Verified buyer reviews, AI review summary, points, tiers, badges, redeemable vouchers)
- **F3:** Get Instant Help with AI Chatbot (LLM tool-calling agent in EN/ID/code-mixed + Basic mode fallback + WhatsApp handoff)
- **F4:** Discover Products Based on Your Preferences (6-step onboarding + 12-dim content-based online-learning recommender)
- **F5:** Find Your Fit: Shoe Finder & Compare (5-question quiz, side-by-side comparison table, AI verdict, NL/voice search)
- **Baseline B:** Multi-page commerce flow (Shop, PDP, Cart, 3-step Checkout with QRIS/e-wallets/PayLater/Card/VA/Pay-at-store, Order Tracking, Account, Store Locator, Help, Demo tools)

## Local Development

### 1. Static Preview (Basic Mode for AI)
Serve the repository root with any static HTTP server (no build step or env vars required):
```bash
npx serve .
# or
python -m http.server 3000
```

### 2. Full Stack with Live LLM API
Copy `.env.example` to `.env` and fill in `LLM_PROVIDER`, `LLM_API_KEY`, and `LLM_MODEL`, then run:
```bash
node tests/local-dev-server.mjs
# or with Vercel CLI:
vercel dev
```

### 3. Run Unit & Evaluation Tests
```bash
node --test tests/*.test.mjs
# Live LLM NLU evaluation (requires LLM_API_KEY):
node tests/chat-eval.mjs
```

## Deployment (Vercel)
1. Push this repository to GitHub (ensure `.env` is not committed).
2. Import the repository in Vercel (Framework Preset: **Other**, Build Command: *(none)*, Output Directory: `.`).
3. Add environment variables: `LLM_PROVIDER`, `LLM_API_KEY`, `LLM_MODEL`, `RATE_LIMIT_PER_MIN`.
4. Deploy. `vercel.json` configures `cleanUrls`, `noindex` headers, CSP, and caching automatically.
