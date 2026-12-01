"use client";
import React from "react";
import { Shield, Heart, Flame, Crown } from "lucide-react";
export interface PlayerHudProps { vitality: number; maxVitality: number; currentRoom: number; unlockedRelics: string[]; isInverted: boolean; onAbandonRun: () => void; }
const SLOTS = [{ id: "helm", label: "Helm" }, { id: "cuirass", label: "Cuirass" }, { id: "gauntlets", label: "Gauntlets" }, { id: "greaves", label: "Greaves" }];
export function PlayerHud({ vitality, maxVitality, currentRoom, unlockedRelics, isInverted, onAbandonRun }: PlayerHudProps) {
  const pct = Math.max(0, Math.min(100, Math.round((vitality / Math.max(1, maxVitality)) * 100)));
  const n = SLOTS.filter((s) => unlockedRelics.includes(s.id)).length;
  const rank = n === 4 ? "Holy Knight Awoken" : n === 0 ? "Cloth Initiate" : n + "/4 Sacred Relics";
  return (
    <header className={"flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 backdrop-blur-md " + (isInverted ? "border-rose-500/60 bg-rose-950/40" : "border-amber-500/30 bg-slate-900/80")}>
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/40"><Heart className="h-5 w-5" /></div>
        <div>
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-300 mb-1"><span>Vitality {vitality} / {maxVitality}</span><span className="ml-3 text-amber-300">Room {currentRoom} / 9</span></div>
          <div className="h-2.5 w-44 overflow-hidden rounded-full bg-slate-800"><div className={"h-full transition-all " + (isInverted ? "bg-rose-500" : "bg-emerald-400")} style={{ width: pct + "%" }} /></div>
        </div>
        {isInverted ? <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/60 bg-rose-900/60 px-3 py-1 text-xs font-bold text-rose-200 animate-pulse"><Flame className="h-3.5 w-3.5" />1.5x INVERTED</span> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase text-amber-200 flex items-center gap-1 mr-1"><Crown className="h-3.5 w-3.5 text-amber-400" />{rank}</span>
        {SLOTS.map((s) => <div key={s.id} className={"flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold " + (unlockedRelics.includes(s.id) ? "border-amber-400 bg-amber-500/20 text-amber-200" : "border-slate-800 bg-slate-950/70 text-slate-600")}><Shield className="h-3.5 w-3.5" /><span>{s.label}</span></div>)}
        <button type="button" onClick={onAbandonRun} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300 hover:text-rose-300">Retreat</button>
      </div>
    </header>
  );
}
