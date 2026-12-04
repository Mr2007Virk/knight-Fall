# Design: WorldShiftEngine & RitualValidator

- **Data Flow:** `preferences30.ts` (15 `PolarPair` definitions) -> `WorldShiftEngine.ts` (`validatePreferences`, `invertPreferences`, `synthesizeRealmCards`) -> `ritualValidator.ts` (`evaluateRitualStep`, `resolveBossVictory`).
- **Correctness Properties (`fast-check`):**
  1. Involution: `invertPreferences(invertPreferences(S)) === S` and `S` is disjoint from `invertPreferences(S)`.
  2. Determinism: `synthesizeRealmCards(S, seed)` returns 3 non-empty cards identically across `F5` refreshes.
  3. Bijection: `invertRuneSequence` maps `Sun<->Moon`, `Fire<->Water`, `Wind<->Void`.