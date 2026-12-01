"use client";
import React from "react";
import { Shield, Heart, Swords } from "lucide-react";
export interface PlayerHudProps { vitality: number; maxVitality: number; currentRoom: number; unlockedRelics: string[]; isInverted: boolean; onAbandonRun: () => void; }
const SLOTS = [{ id: "helm", label: "Khanda Blade" }, { id: "cuirass", label: "Kavacha Plate" }, { id: "gauntlets", label: "Rajput Helm" }, { id: "greaves", label: "Mirror Shield" }];
export function PlayerHud({ vitality, maxVitality, currentRoom, unlockedRelics, isInverted, onAbandonRun }: PlayerHudProps) {
  const pct = Math.max(0, Math.min(100, Math.round((vitality / Math.max(1, maxVitality)) * 100))), n = SLOTS.filter(function(s){ return unlockedRelics.includes(s.id); }).length;
  return (
    <header className={"mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 " + (isInverted ? "border-rose-500/50 bg-rose-950/40" : "border-amber-500/30 bg-slate-900/90")}>
      <div className="flex items-center gap-3"><Heart className="h-5 w-5 text-rose-400" /><div><div className="text-xs font-bold text-slate-200">Vitality {vitality}/{maxVitality} • Room {currentRoom}/9 {isInverted ? "(1.5x INVERTED)" : ""}</div><div className="mt-1 h-2 w-40 rounded-full bg-slate-800"><div className="h-2 rounded-full bg-rose-500 transition-all" style={{ width: pct + "%" }} /></div></div></div>
      <div className="flex flex-wrap items-center gap-1.5"><Swords className="mr-1 h-4 w-4 text-amber-400" />{SLOTS.map(function(s){ const ok = unlockedRelics.includes(s.id); return <span key={s.id} className={"rounded-md border px-2 py-1 text-xs font-semibold " + (ok ? "border-amber-400 bg-amber-500/20 text-amber-200" : "border-slate-700 bg-slate-950 text-slate-500")}>{s.label}</span>; })}<button onClick={onAbandonRun} className="ml-2 rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800">Exit</button></div>
    </header>
  );
}
