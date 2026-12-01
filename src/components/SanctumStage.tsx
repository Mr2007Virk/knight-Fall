"use client";
import React, { useState } from "react";
import stockpile from "@/stockpile/betalTrials.json";
import ritualData from "@/stockpile/ritualPatterns.json";
import { RuneName } from "@/engine/ritualValidator";
import { speakVetalaLine, listenForMantra } from "@/lib/audioVoice";
import { Volume2, Mic, Swords, ScrollText } from "lucide-react";
export interface SanctumStageProps { room: number; isInverted: boolean; flavorText: string; collectedHints: string[]; ritualStep: number; bossSummoned: boolean; bossHp: number; onSolveTrial: (ok: boolean, slot: string) => void; onStepRune: (r: RuneName) => void; onStrikeBoss: () => void; }
export function SanctumStage(p: SanctumStageProps) {
  const [msg, setMsg] = useState("");
  const isSanctum = p.room === 5 || p.room === 9;
  const trial = stockpile.trials[(p.room - 1) % stockpile.trials.length];
  const boss = p.isInverted ? stockpile.bosses.room9AscendedBoss : stockpile.bosses.room5TrueBoss;
  return (
    <section className="space-y-5 rounded-3xl border border-slate-800 bg-slate-950/90 p-6 backdrop-blur-xl">
      <div className="rounded-xl border border-amber-500/20 bg-slate-900/80 px-4 py-2.5 text-xs italic text-amber-200/90">{p.flavorText || "Entering Patala chamber..."}</div>
      {p.collectedHints.length > 0 ? <div className="flex flex-wrap gap-2">{p.collectedHints.map((h, i) => <span key={i} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-950/40 px-3 py-1 text-xs text-amber-200"><ScrollText className="h-3.5 w-3.5" />{h}</span>)}</div> : null}
      {!isSanctum ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs uppercase tracking-widest text-amber-400">{trial.speaker}</p><h2 className="text-xl font-bold text-slate-100">{trial.title}</h2></div><div className="flex gap-2"><button type="button" onClick={() => speakVetalaLine(trial.riddle)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"><Volume2 className="h-3.5 w-3.5" />Hear Spirit</button><button type="button" onClick={() => listenForMantra((sp) => { if (sp.includes(trial.mantraKeyword)) p.onSolveTrial(true, trial.relicSlot); else setMsg("Heard: " + sp + " (Tap a Sacred Rune below)"); }, setMsg)} className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/50 bg-purple-950/40 px-3 py-1.5 text-xs text-purple-200"><Mic className="h-3.5 w-3.5" />Chant "{trial.mantraKeyword}"</button></div></div>
          <p className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-sm leading-relaxed text-slate-200">{trial.riddle}</p>
          {msg ? <p className="text-xs text-amber-300">{msg}</p> : null}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">{trial.options.map((o) => <button key={o.id} type="button" onClick={() => p.onSolveTrial(o.isCorrect, trial.relicSlot)} className="rounded-xl border border-amber-500/30 bg-slate-900/90 p-3.5 text-left hover:border-amber-400 transition"><div className="text-[11px] font-bold uppercase text-amber-400">Sacred Rune: {o.sacredRune}</div><div className="text-sm font-semibold text-slate-100 mt-1">{o.label}</div></button>)}</div>
        </div>
      ) : !p.bossSummoned ? (
        <div className="space-y-4 text-center"><h2 className="text-xl font-bold text-amber-100">Sanctum Floor Ritual - Step Rune {p.ritualStep + 1} of 3</h2><p className="text-xs text-slate-400">{p.isInverted ? "Room 9 Warning: A wrong rune here triggers immediate Fallen permadeath." : "Step the 3 runes from your Seal Hints. A wrong step shatters the realm into 1.5x Patala Penance."}</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{(ritualData.allRunes as RuneName[]).map((r) => <button key={r} type="button" onClick={() => p.onStepRune(r)} className="rounded-2xl border border-amber-500/40 bg-slate-900 py-5 text-base font-bold text-amber-200 hover:bg-amber-500/20 transition">{r}</button>)}</div></div>
      ) : (
        <div className="space-y-4 text-center"><h2 className="text-2xl font-black text-rose-200">{boss.name}</h2><p className="text-xs uppercase tracking-widest text-slate-400">{boss.title} - HP {p.bossHp} / {boss.baseHp}</p><button type="button" onClick={p.onStrikeBoss} className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-black text-slate-950 hover:bg-amber-400"><Swords className="h-4 w-4" />Unleash Holy Knight Strike</button></div>
      )}
    </section>
  );
}
