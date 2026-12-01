"use client";
import React from "react";
import { useKnightFallGame } from "@/engine/useKnightFallGame";
import { HeroGate, RealmCardsView } from "@/components/HeroAndCards";
import { PreferenceMatrix30 } from "@/components/PreferenceMatrix30";
import { PlayerHud } from "@/components/PlayerHud";
import { InversionCutscene } from "@/components/InversionCutscene";
import { SanctumStage } from "@/components/SanctumStage";
export default function KnightFallPage() {
  const g = useKnightFallGame();
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      {g.view === "hero" ? <HeroGate badge={g.profile.highestClear} hasSavedRun={Boolean(g.savedRun)} onGuest={g.startGuest} onPersonalize={g.openMatrix} onResume={g.resumeSaved} /> : null}
      {g.view === "matrix" ? <PreferenceMatrix30 selectedIds={g.draftTags} onChange={g.setDraftTags} onConfirm={g.confirmMatrix} onBack={() => g.setView("hero")} /> : null}
      {g.view === "cards" ? <RealmCardsView cards={g.cards} onSelect={g.launchCard} onBack={() => g.setView("hero")} /> : null}
      {g.view === "cutscene" && g.run ? <InversionCutscene selectedTags={g.run.selectedTags} voluntary={g.voluntary} onDone={() => g.setView("play")} /> : null}
      {g.view === "play" && g.run ? <div className="space-y-5"><PlayerHud vitality={g.run.vitality} maxVitality={g.run.maxVitality} currentRoom={g.run.currentRoom} unlockedRelics={g.run.unlockedRelics} isInverted={g.run.isInverted} onAbandonRun={g.abandon} /><SanctumStage room={g.run.currentRoom} isInverted={g.run.isInverted} flavorText={g.flavor} collectedHints={g.run.collectedHints} ritualStep={g.ritualStep} bossSummoned={g.bossOn} bossHp={g.bossHp} onSolveTrial={g.solveTrial} onStepRune={g.stepRune} onStrikeBoss={g.strikeBoss} /></div> : null}
      {g.view === "altar" ? <section className="rounded-3xl border border-amber-400/50 bg-slate-950/95 p-8 text-center space-y-4"><h2 className="text-2xl font-black text-amber-200">Fifth Seal Conquered - Sovereign Flawless</h2><p className="text-sm text-slate-300 max-w-lg mx-auto">Claim your Sovereign Flawless victory now, or shatter the Patala Seal voluntarily to brave Rooms 6 to 9 at 1.5x Opposite Polarity for Sovereign Ascended prestige.</p><div className="flex justify-center gap-4"><button type="button" onClick={g.finishStandardWin} className="rounded-xl border border-emerald-400 bg-emerald-500/20 px-5 py-2.5 text-sm font-bold text-emerald-200">Claim Flawless Victory</button><button type="button" onClick={g.shatterSeal} className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-black text-white">Shatter the Seal (1.5x Penance)</button></div></section> : null}
      {g.view === "end" && g.run ? <section className="rounded-3xl border border-slate-800 bg-slate-950/95 p-8 text-center space-y-4"><h2 className="text-3xl font-black text-amber-100">{g.run.status === "victory" ? "SOVEREIGN OF PATALA" : "FALLEN IN THE ABYSS"}</h2><p className="text-sm text-slate-400">Prestige Tier: {g.profile.highestClear} - Reached Room {g.run.currentRoom} of 9</p><button type="button" onClick={() => g.setView("hero")} className="rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-bold text-slate-950">Return to Sanctum Gate</button></section> : null}
    </main>
  );
}
