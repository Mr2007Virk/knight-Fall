# Implementation Plan: World-Shift & Inversion

- [x] 1.1 Author 15 plain-English polar pairs in `src/stockpile/preferences30.ts`
- [x] 1.2 Implement `validatePreferences`, `invertPreferences`, and `synthesizeRealmCards` in `src/engine/WorldShiftEngine.ts`
- [x] 1.3 Implement 6-rune bijection and Room 9 permadeath guard in `src/engine/ritualValidator.ts`
- [x] 1.4 Verify invariants with `fast-check` property tests in `src/engine/__tests__/worldMatrix.test.ts`