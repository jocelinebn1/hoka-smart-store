# Handoff status (4 Dec 2026)

Spec: PRD.md. Plan: docs/implementation_plan.md. Progress detail: docs/PROGRESS.md.
Rules for AI agents: AGENTS.md (read it first).

Verified: Phase 0 (scaffold), Phase 1 (baseline commerce), Phase 2 (pure engines, unit tests green).
Partial: Phase 3 / F1 Find Nearby Stock and Reserve.
  - Ranked store list works (F1-A1, A2 pass in tests/e2e/f1.mjs).
  - KNOWN BUG: clicking Reserve on the product page does nothing and shows no console error.
    Likely cause: stockPanel.js does not call reserveFlow.js (an earlier edit failed on CRLF line endings).
    Debug scripts are in tests/e2e/dbg*.mjs. Product ids look like p-clifton-10.
Not started: F4 onboarding and rails, F2 reviews UI and rewards page, F3 LLM chatbot
  (only api/_tools.js exists; api/chat.js and api/summarize.js are missing), F5 Shoe Finder and Compare UI,
  QA, final deployment with the LLM key.

Run locally:  npx serve -l 4173 .   then open http://localhost:4173
Unit tests:   node --test tests/*.test.mjs
LLM key: create a local .env from .env.example. NEVER commit it.
Windows note: repo uses LF line endings (.gitattributes). Use PowerShell and run commands one by one (no &&).
