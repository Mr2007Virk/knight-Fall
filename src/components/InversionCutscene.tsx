"use client";
import React, { useEffect } from "react";
import { TAG_BY_ID, GUEST_PRESET_OMENS } from "@/stockpile/preferences30";
import { Flame, ArrowRight } from "lucide-react";
export function InversionCutscene({ selectedTags, voluntary, onDone }: { selectedTags: string[]; voluntary: boolean; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 2600); return () => clearTimeout(t); }, [onDone]);
  const flips = selectedTags.length > 0 ? selectedTags.map((id) => { const a = TAG_BY_ID[id], b = a ? TAG_BY_ID[a.oppositeId] : null; return { id, from: a?.label || id, to: b?.label || id }; }) : GUEST_PRESET_OMENS.map((o) => ({ id: o.id, from: o.label, to: o.invertedLabel }));
  return (
    <section className="rounded-3xl border-2 border-rose-500/80 bg-rose-950/90 p-8 text-center shadow-2xl space-y-5">
      <div className="inline-flex items-center gap-2 rounded-full bg-rose-900/80 border border-rose-400 px-4 py-1 text-xs font-bold uppercase text-rose-200"><Flame className="h-4 w-4" />{voluntary ? "Seal Shattered Voluntarily" : "Sanctum Seal Broken"} - 1.5x Patala Inverted</div>
      <h2 className="text-3xl font-black text-rose-100">REALM POLARITY REVERSED</h2>
      <p className="text-sm text-rose-200/90 max-w-xl mx-auto">Every chosen resonance flips to its exact Vedic opposite across Patala Rooms 6 to 9.</p>
      <div className="flex flex-wrap justify-center gap-2">{flips.map((f) => <div key={f.id} className="inline-flex items-center gap-2 rounded-xl border border-rose-400/50 bg-slate-950/80 px-3 py-1.5 text-xs font-bold"><span className="text-slate-400 line-through">{f.from}</span><ArrowRight className="h-3.5 w-3.5 text-rose-400" /><span className="text-rose-300">{f.to}</span></div>)}</div>
      <button type="button" onClick={onDone} className="rounded-xl bg-rose-500 px-6 py-2 text-sm font-bold text-white hover:bg-rose-400">Enter Inverted Depth (Room 6)</button>
    </section>
  );
}
