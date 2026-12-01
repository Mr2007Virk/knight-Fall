"use client";
import React from "react";
import { POLAR_PAIRS_15, TAG_BY_ID, AxisCategory, PreferenceTag } from "@/stockpile/preferences30";
import { togglePolarTag, validatePreferences } from "@/engine/WorldShiftEngine";
import { Sparkles } from "lucide-react";
export interface PreferenceMatrixProps { selectedIds: string[]; onChange: (ids: string[]) => void; onConfirm: () => void; onBack: () => void; }
const CATS: AxisCategory[] = ["mood", "element", "beast", "trial", "build"];
function PoleBtn({ tag, on, right, pick }: { tag: PreferenceTag; on: boolean; right?: boolean; pick: () => void }) {
  return <button type="button" onClick={pick} style={{ borderColor: on ? tag.color : "transparent", backgroundColor: on ? tag.color + "2b" : "transparent" }} className={"flex-1 rounded-lg border px-2.5 py-2 transition hover:bg-slate-800/60 " + (right ? "text-right" : "text-left")}><div className="text-xs font-bold text-slate-100">{tag.label}</div><div className="text-[11px] text-slate-400 line-clamp-1">{tag.description}</div></button>;
}
export function PreferenceMatrix30({ selectedIds, onChange, onConfirm, onBack }: PreferenceMatrixProps) {
  const ok = validatePreferences(selectedIds).valid, glow = TAG_BY_ID[selectedIds[selectedIds.length - 1]]?.color || "#f59e0b";
  return (
    <section className="space-y-5 rounded-3xl border bg-slate-950/90 p-6 backdrop-blur-xl" style={{ boxShadow: "0 0 50px -18px " + glow, borderColor: glow + "66" }}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4"><div><h2 className="text-xl font-bold text-amber-100">Forge Your Patala Resonance (3 to 10 Polarities)</h2><p className="text-xs text-slate-400">Pick at most one pole per capsule; failing Room 5 flips every choice to its opposite.</p></div><span className={"rounded-full border px-3 py-1 text-xs font-bold " + (ok ? "border-emerald-400/60 text-emerald-300" : "border-amber-500/40 text-amber-300")}>{selectedIds.length} / 10 (Min 3)</span></div>
      <div className="space-y-4">{CATS.map((cat) => { const row = POLAR_PAIRS_15.filter((p) => p.category === cat); return <div key={cat} className="space-y-1.5"><h3 className="text-xs font-bold uppercase tracking-widest text-amber-400">{row[0]?.categoryLabel}</h3><div className="grid grid-cols-1 gap-2.5 lg:grid-cols-3">{row.map((p) => <div key={p.pairId} className="flex items-stretch rounded-xl border border-slate-800 bg-slate-900/70 p-1 gap-1"><PoleBtn tag={p.poleA} on={selectedIds.includes(p.poleA.id)} pick={() => onChange(togglePolarTag(selectedIds, p.poleA.id))} /><span className="self-center text-[10px] font-bold text-slate-600">VS</span><PoleBtn tag={p.poleB} on={selectedIds.includes(p.poleB.id)} right pick={() => onChange(togglePolarTag(selectedIds, p.poleB.id))} /></div>)}</div></div>; })}</div>
      <div className="flex items-center justify-between pt-2"><button type="button" onClick={onBack} className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300">Back</button><button type="button" disabled={!ok} onClick={onConfirm} className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2 text-sm font-bold text-slate-950 disabled:opacity-40"><Sparkles className="h-4 w-4" />Synthesize 3 Realms</button></div>
    </section>
  );
}
