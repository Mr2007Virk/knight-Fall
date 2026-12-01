import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { POLAR_PAIRS_15, PREFERENCES_30, TAG_BY_ID } from "@/stockpile/preferences30";
import { validatePreferences, invertPreferences, synthesizeRealmCards } from "@/engine/WorldShiftEngine";
import { invertRuneSequence, evaluateRitualStep, resolveBossVictory } from "@/engine/ritualValidator";

describe("Knight-Fall v1.1 World-Shift and Ritual Engine", () => {
  it("verifies 30 tags across 15 mutually exclusive polar pairs", () => {
    expect(PREFERENCES_30).toHaveLength(30);
    expect(POLAR_PAIRS_15).toHaveLength(15);
    for (const t of PREFERENCES_30) {
      expect(t.oppositeId).not.toBe(t.id);
      expect(TAG_BY_ID[t.oppositeId].oppositeId).toBe(t.id);
    }
  });

  it("guarantees disjoint polar inversion and deterministic 3-card synthesis", () => {
    fc.assert(fc.property(fc.shuffledSubarray(POLAR_PAIRS_15, { minLength: 3, maxLength: 10 }), fc.boolean(), fc.integer({ min: 1, max: 999999 }), (pairs, chooseA, seed) => {
      const ids = pairs.map((p, idx) => ((idx % 2 === 0) === chooseA ? p.poleA.id : p.poleB.id));
      expect(validatePreferences(ids).valid).toBe(true);
      const inv = invertPreferences(ids);
      expect(inv.some((id) => ids.includes(id))).toBe(false);
      expect(invertPreferences(inv)).toEqual(ids);
      const cards1 = synthesizeRealmCards(ids, seed);
      const cards2 = synthesizeRealmCards(ids, seed);
      expect(cards1).toHaveLength(3);
      expect(cards1.every((c) => c.primaryTags.length >= 1)).toBe(true);
      expect(cards1).toEqual(cards2);
    }));
  });

  it("enforces 6-rune bijection, Room 5 inversion, Room 9 terminal permadeath, and prestige tiers", () => {
    expect(invertRuneSequence(["Surya", "Agni", "Vayu"])).toEqual(["Chandra", "Jala", "Akasha"]);
    const failR5 = evaluateRitualStep({ patternId: "patala_trinity", stepIndex: 0, steppedRune: "Chandra", isInverted: false, currentRoom: 5 });
    expect(failR5.outcome).toBe("trigger_inversion");
    expect(failR5.nextRoom).toBe(6);
    expect(failR5.difficultyMultiplier).toBe(1.5);
    const failR9 = evaluateRitualStep({ patternId: "patala_trinity", stepIndex: 0, steppedRune: "Surya", isInverted: true, currentRoom: 9 });
    expect(failR9.outcome).toBe("terminal_fallen");
    expect(failR9.runStatus).toBe("fallen");
    expect(resolveBossVictory(false, false)).toEqual({ tier: "sovereign_flawless", canShatterSeal: true });
    expect(resolveBossVictory(true, true)).toEqual({ tier: "sovereign_ascended", canShatterSeal: false });
  });
});
