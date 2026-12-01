import ritualData from "@/stockpile/ritualPatterns.json";

export type RuneName = "Surya" | "Chandra" | "Agni" | "Jala" | "Vayu" | "Akasha";
export type HighestClearTier = "none" | "sovereign_flawless" | "inverted_hard_boss" | "sovereign_ascended";
export type RunStatus = "active" | "inverted_penance" | "victory" | "fallen";

export const RUNE_OPPOSITE_MAP: Record<RuneName, RuneName> = {
  Surya: "Chandra", Chandra: "Surya",
  Agni: "Jala", Jala: "Agni",
  Vayu: "Akasha", Akasha: "Vayu"
};

export function invertRuneSequence(sequence: RuneName[]): RuneName[] {
  return sequence.map((r) => RUNE_OPPOSITE_MAP[r]);
}

export function pickPatternForSeed(runSeed: number) {
  const list = ritualData.patterns;
  return list[Math.abs(Math.floor(runSeed)) % list.length];
}

export function getTargetSequence(patternId: string, isInverted: boolean): RuneName[] {
  const found = ritualData.patterns.find((p) => p.id === patternId) ?? ritualData.patterns[0];
  const base = found.sequence as RuneName[];
  return isInverted ? invertRuneSequence(base) : base;
}

export function evaluateRitualStep(params: { patternId: string; stepIndex: number; steppedRune: RuneName; isInverted: boolean; currentRoom: number }) {
  const target = getTargetSequence(params.patternId, params.isInverted);
  if (params.steppedRune === target[params.stepIndex]) {
    const nextIdx = params.stepIndex + 1;
    const done = nextIdx >= target.length;
    return { outcome: done ? "boss_summoned" : "step_ok", nextStepIndex: nextIdx, nextRoom: params.currentRoom, isInverted: params.isInverted, difficultyMultiplier: params.isInverted ? 1.5 : 1.0, runStatus: (params.isInverted ? "inverted_penance" : "active") as RunStatus };
  }
  if (!params.isInverted) {
    return { outcome: "trigger_inversion", nextStepIndex: 0, nextRoom: 6, isInverted: true, difficultyMultiplier: 1.5, runStatus: "inverted_penance" as RunStatus };
  }
  return { outcome: "terminal_fallen", nextStepIndex: params.stepIndex, nextRoom: 9, isInverted: true, difficultyMultiplier: 1.5, runStatus: "fallen" as RunStatus };
}

export function resolveBossVictory(isInverted: boolean, enteredViaAltar: boolean): { tier: HighestClearTier; canShatterSeal: boolean } {
  if (!isInverted) return { tier: "sovereign_flawless", canShatterSeal: true };
  return { tier: enteredViaAltar ? "sovereign_ascended" : "inverted_hard_boss", canShatterSeal: false };
}
