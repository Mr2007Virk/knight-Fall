---
inclusion: always
---
# Workspace Architecture & File Boundaries

- `src/stockpile/` — Pure data contracts (`preferences30.ts`, `wizardMissions.ts`, `ritualPatterns.json`, `betalTrials.json`). Zero runtime Kiro imports.
- `src/engine/` — Pure deterministic game math & 60fps simulation (`WorldShiftEngine.ts`, `ritualValidator.ts`, `arenaSim.ts`, `__tests__/worldMatrix.test.ts`).
- `src/components/` — Reactive UI & Canvas (`GameCanvas.tsx`, `SanctumStage.tsx`, `HeroAndCards.tsx`, `PreferenceMatrix30.tsx`, `PlayerHud.tsx`).