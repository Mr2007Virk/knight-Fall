"use client";
import React from "react";
import { RealmCard } from "@/engine/WorldShiftEngine";
import { HighestClearTier } from "@/engine/ritualValidator";
import { Shield, Sparkles, Compass, Play } from "lucide-react";
export function HeroGate(p: { badge: HighestClearTier; hasSavedRun: boolean; onGuest: () => void; onPersonalize: () => void; onResume: () => void }) {
  return (
    <section className="space-y-6 rounded-3xl border border-amber-500/30 bg-slate-950/90 p-6 shadow-2xl">
      <div className="overflow-hidden rounded-2xl border border-amber-500/30"><img src="/knight-fall-banner.png" alt="Knight-Fall Banner" className="w-full h-auto block bg-slate-950" /></div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><span className="rounded-full border border-amber-400/40 bg-amber-950/50 px-3 py-1 text-xs font-bold uppercase text-amber-300">Highest Clear: {p.badge}</span><h1 className="mt-2 text-3xl font-black text-amber-100">Knight-Fall: Descent Into Patala</h1><p className="text-sm text-slate-400">Rise from Cloth Initiate to Holy Knight across 9 Vedic rooms - or survive 1.5x Polar Inversion.</p></div>
        <div className="flex flex-wrap gap-3">{p.hasSavedRun ? <button type="button" onClick={p.onResume} className="inline-flex items-center gap-2 rounded-xl border border-emerald-400 bg-emerald-500/20 px-4 py-3 text-sm font-bold text-emerald-200"><Play className="h-4 w-4" />Resume Saved Run</button> : null}<button type="button" onClick={p.onGuest} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-bold text-slate-100 hover:border-amber-400"><Compass className="h-4 w-4 text-amber-400" />Instant Guest Descent</button><button type="button" onClick={p.onPersonalize} className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-black text-slate-950 hover:bg-amber-400"><Sparkles className="h-4 w-4" />Forge 30-Polarity Realm</button></div>
      </div>
    </section>
  );
}
export function RealmCardsView(p: { cards: RealmCard[]; onSelect: (c: RealmCard) => void; onBack: () => void }) {
  return (
    <section className="space-y-5 rounded-3xl border border-slate-800 bg-slate-950/90 p-6">
      <div className="flex items-center justify-between"><h2 className="text-xl font-bold text-amber-100">Choose Your Synthesized Patala Sanctum</h2><button type="button" onClick={p.onBack} className="text-xs text-slate-400 hover:text-slate-200">Back</button></div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">{p.cards.map((c) => <button key={c.id} type="button" onClick={() => p.onSelect(c)} style={{ borderColor: c.ambientColor }} className="flex flex-col justify-between rounded-2xl border bg-slate-900/80 p-5 text-left hover:scale-[1.01] transition space-y-4"><div><div className="flex items-center gap-2 text-xs font-bold uppercase text-amber-300"><Shield className="h-4 w-4" />Sanctum Resonance</div><h3 className="mt-1 text-lg font-black text-slate-100">{c.title}</h3><p className="mt-1 text-xs text-slate-400">{c.subtitle}</p></div><div className="text-[11px] text-rose-300 border-t border-slate-800 pt-2">Inverts to: {c.invertedTags.map((t) => t.label).join(" | ")}</div></button>)}</div>
    </section>
  );
}
