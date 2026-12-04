---
inclusion: always
---
# Technical Stack & Resilience Guardrails

- **Stack:** Next.js 16 (App Router, Turbopack), TypeScript strict mode, HTML5 60fps 2D Canvas, Tailwind CSS, Firebase Auth + Firestore, Vitest + `fast-check`.
- **Zero-Key Offline Boot:** Never throw when `.env.local` keys are empty; fall back to `localStorage` and `src/stockpile/betalTrials.json` in `0ms`.
- **Server-Only AI Keys:** Keep `GROQ_API_KEY` and `OPENROUTER_API_KEY` strictly inside `src/app/api/*` with `reasoning_effort: "none"` and `<1.8s` AbortController failover.