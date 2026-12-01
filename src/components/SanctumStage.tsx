"use client";
import React, { useState } from "react";
import { RuneName } from "@/engine/ritualValidator";
import { CameraMode } from "@/engine/arenaConfig";
import { ARMOR_AND_BEAST_CODEX, dealRoomMission } from "@/stockpile/wizardMissions";
import { GameCanvas } from "@/components/GameCanvas";
export interface SanctumStageProps { room: number; isInverted: boolean; flavorText: string; collectedHints: string[]; ritualStep: number; bossSummoned: boolean; bossHp: number; onSolveTrial: (ok: boolean, slot: string) => void; onStepRune: (r: RuneName) => void; onStrikeBoss: () => void; }
const SLOTS = ["helm", "cuirass", "gauntlets", "greaves"];
export function SanctumStage(p: SanctumStageProps) {
  const [cam, setCam] = useState<CameraMode>("angled_34"), [codexOpen, setCodexOpen] = useState(false), [clearedRoom, setClearedRoom] = useState(0), [hud, setHud] = useState({ mobs: 3, done: 0, goal: 3 }), [msg, setMsg] = useState("");
  const isSanctum = p.room === 5 || p.room === 9, relics = Math.min(4, Math.max(0, p.room - 1));
  const deal = dealRoomMission(p.room * 977 + (p.isInverted ? 31 : 7), p.room), slot = SLOTS[(p.room - 1) % 4], shrineOpen = !isSanctum && clearedRoom === p.room;
  const speak = function(txt: string){ if (typeof window !== "undefined" && "speechSynthesis" in window) { window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(txt)); } };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-slate-900/90 px-4 py-2.5 text-sm">
        <div className="space-y-0.5">
          <p className="font-semibold text-amber-300">{isSanctum ? (p.bossSummoned ? "Sanctum Boss Unleashed — Dodge red slam rings & slash!" : "Sanctum Ritual (Step " + p.ritualStep + "/3): Walk onto the 3 Floor Runes in Seal Order") : "Wizard Mission: " + deal.task.title + " (" + hud.done + "/" + hud.goal + ") • Monsters Left: " + hud.mobs}</p>
          <p className="text-xs text-slate-300">{p.flavorText || deal.task.wizardLine}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={function(){ setCam(function(c){ return c === "angled_34" ? "gta_90" : "angled_34"; }); }} className="rounded-lg border border-cyan-400/50 bg-cyan-950/60 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/70">Camera: {cam === "angled_34" ? "3/4 Westland Action" : "90deg GTA Overhead"} (V)</button>
          <button onClick={function(){ setCodexOpen(function(v){ return !v; }); }} className="rounded-lg border border-amber-400/50 bg-amber-950/50 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-900/60">{codexOpen ? "Hide Codex" : "Armor & Monster Codex"}</button>
          {!isSanctum && !shrineOpen && <button onClick={function(){ setClearedRoom(p.room); }} className="rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700">Quick Sage Shrine</button>}
        </div>
      </div>
      {p.collectedHints.length > 0 && <div className="flex flex-wrap gap-2">{p.collectedHints.map(function(h, i){ return <span key={i} className="rounded-full border border-amber-400/40 bg-amber-950/60 px-3 py-1 text-xs font-medium text-amber-200">{h}</span>; })}</div>}
      {codexOpen && <div className="grid gap-2 sm:grid-cols-2 rounded-xl border border-amber-500/30 bg-slate-900/95 p-3 text-xs">{ARMOR_AND_BEAST_CODEX.map(function(c){ const ok = relics > c.slotIndex; return <div key={c.slotIndex} className={"rounded-lg border p-2.5 " + (ok ? "border-amber-400/50 bg-amber-950/30" : "border-slate-700 bg-slate-950/60 opacity-75")}><p className="font-bold text-amber-300">{ok ? "[EQUIPPED] " : "[LOCKED] "}{c.armorName} — {c.perkSummary}</p><p className="mt-1 text-emerald-300">Kill {c.monsterName}: {c.howToKill}</p></div>; })}</div>}
      <div className="relative"><GameCanvas room={p.room} isInverted={p.isInverted} cameraMode={cam} onToggleCamera={function(){ setCam(function(c){ return c === "angled_34" ? "gta_90" : "angled_34"; }); }} taskKind={deal.task.kind} relicCount={relics} bossSummoned={p.bossSummoned} bossHp={p.bossHp} onStepRune={function(r){ p.onStepRune(r as RuneName); }} onBossHit={p.onStrikeBoss} onWaveAndTaskReady={function(){ setClearedRoom(p.room); }} onPlayerDown={function(){ p.onSolveTrial(false, slot); }} onProgress={function(m, d, g){ setHud({ mobs: m, done: d, goal: g }); }} />
      {shrineOpen && <div className="absolute inset-x-4 bottom-10 z-20 rounded-xl border-2 border-amber-400 bg-slate-950/95 p-4 space-y-2.5 shadow-2xl backdrop-blur-md"><div className="flex items-center justify-between"><h3 className="font-bold text-amber-300">Wandering Sage Shrine — Claim {deal.codex.armorName} & Beast Intel</h3><button onClick={function(){ speak(deal.riddle.question); }} className="rounded border border-cyan-400/40 px-2.5 py-1 text-xs text-cyan-200">Hear Sage</button></div><p className="text-xs text-emerald-300">Tactical Intel Unlocked ({deal.codex.monsterName}): {deal.codex.howToKill}</p><p className="text-sm text-slate-100 font-medium">Quick Sage Question: "{deal.riddle.question}"</p>{msg && <p className="text-xs text-rose-400">{msg}</p>}<div className="grid gap-2 sm:grid-cols-3">{deal.riddle.options.map(function(opt, idx){ return <button key={opt} onClick={function(){ if (idx === deal.riddle.answerIndex) { setMsg(""); p.onSolveTrial(true, slot); } else { setMsg("Wrong answer (-Vitality) — try another choice!"); p.onSolveTrial(false, slot); } }} className="rounded-lg border border-amber-400/40 bg-amber-950/40 px-3 py-2 text-sm font-semibold text-amber-100 hover:bg-amber-800/50">{opt}</button>; })}</div></div>}
      </div>
    </div>
  );
}
