"use client";
import React, { useEffect, useMemo, useState } from "react";
import { RuneName } from "@/engine/ritualValidator";
import { CameraViewMode } from "@/engine/fortSim";
import { GearSlotId } from "@/engine/useKnightFallGame";
import { buildWorldRoster } from "@/engine/worldRoster";
import { resolveWorldTheme } from "@/engine/worldTheme";
import { GameCanvas } from "@/components/GameCanvas";
import { WorldCastIntro } from "@/components/WorldCastIntro";
import { downloadSixDemonAnimatedSheet } from "@/components/spriteForge";
import { isArenaSfxMuted, setArenaSfxMuted } from "@/lib/arenaSfx";
import type { DirectorAgentTelemetry } from "@/app/api/director/route";

export interface SanctumStageProps {
  room: number;
  isInverted: boolean;
  activeTags: string[];
  unlockedRelics: string[];
  activeGear: GearSlotId;
  onSelectGear: (g: GearSlotId) => void;
  flavorText: string;
  collectedHints: string[];
  ritualStep: number;
  bossSummoned: boolean;
  onSolveTrial: (ok: boolean, slot: string) => void;
  onStepRune: (r: RuneName) => void;
  onBossVictory: () => void;
  onAbandon: () => void;
}

const GEAR_META: Array<{ id: GearSlotId; keyNum: string; label: string; perk: string; unlockRoom: number }> = [
  { id: "khanda", keyNum: "1", label: "Khanda Blade", perk: "+18% Cleave Dmg & Reach", unlockRoom: 1 },
  { id: "kavacha", keyNum: "2", label: "Kavacha Plate", perk: "-28% Bastion Armor", unlockRoom: 2 },
  { id: "helm", keyNum: "3", label: "Rajput Helm", perk: "+18% Sprint & Stamina", unlockRoom: 3 },
  { id: "dhal", keyNum: "4", label: "Mirror Dhal", perk: "Space Roll Shockwave -24", unlockRoom: 4 }
];

export function SanctumStage(p: SanctumStageProps) {
  const [cam, setCam] = useState<CameraViewMode>("fort_25d");
  const [muted, setMuted] = useState<boolean>(() => isArenaSfxMuted());
  const [castModalKey, setCastModalKey] = useState<string | null>(() =>
    p.room === 1 ? "normal" : p.room === 6 && p.isInverted ? "inverted" : null
  );
  const [gearToast, setGearToast] = useState<string>("");
  const [showTelemetry, setShowTelemetry] = useState<boolean>(false);
  const [telemetry, setTelemetry] = useState<DirectorAgentTelemetry | null>(null);
  const dailySeed = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const theme = useMemo(() => resolveWorldTheme(p.activeTags, p.isInverted), [p.activeTags, p.isInverted]);
  const roster = useMemo(() => buildWorldRoster(p.activeTags, theme), [p.activeTags, theme]);
  const relics = Math.max(1, Math.min(4, p.unlockedRelics.length));

  useEffect(() => {
    if (p.room === 1 && !p.isInverted) setCastModalKey("normal");
    if (p.room === 6 && p.isInverted) setCastModalKey("inverted");
  }, [p.room, p.isInverted]);

  useEffect(() => {
    let active = true;
    fetch("/api/director", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room: p.room,
        tags: p.activeTags,
        isInverted: p.isInverted,
        activeGear: p.activeGear,
        vitality: 100,
        maxVitality: 100
      })
    })
      .then((r) => r.json())
      .then((d: DirectorAgentTelemetry) => {
        if (active && d?.agents) setTelemetry(d);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [p.room, p.isInverted, p.activeTags, p.activeGear]);

  const tryEquip = (g: (typeof GEAR_META)[number] | undefined) => {
    if (!g) return;
    const unlocked = relics >= g.unlockRoom;
    if (!unlocked) {
      setGearToast(`Locked — Clear Room ${g.unlockRoom - 1} to claim ${g.label}!`);
      return;
    }
    p.onSelectGear(g.id);
    setGearToast(`Equipped ${g.label} (${g.perk})`);
  };

  const copyShareCard = () => {
    const summary = `⚔️ KNIGHT-FALL [${dailySeed}] | Chamber ${p.room}/9 (${p.isInverted ? "1.5x Opposite Realm" : "Twilight Fort"}) | Relics: ${relics}/4 | World: ${theme.worldLabel}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(summary).catch(() => {});
    }
    setGearToast("Copied Daily Seed Run Card to clipboard!");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Tab") {
        e.preventDefault();
        setShowTelemetry((prev) => !prev);
      }
      if (e.code === "KeyM") setMuted((prev) => setArenaSfxMuted(!prev));
      if (e.code === "Digit1") tryEquip(GEAR_META.at(0));
      if (e.code === "Digit2") tryEquip(GEAR_META.at(1));
      if (e.code === "Digit3") tryEquip(GEAR_META.at(2));
      if (e.code === "Digit4") tryEquip(GEAR_META.at(3));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const nextSlot = GEAR_META.at(Math.min(3, relics))?.id ?? "dhal";

  return (
    <div className="relative flex h-screen w-full flex-col justify-between overflow-hidden bg-stone-950 px-3 py-1.5">
      <header className="mx-auto flex w-full max-w-[1040px] flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-600/35 bg-stone-900/95 px-3 py-1.5 text-xs shadow animate-fade-in">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-md px-2 py-0.5 font-black ${p.isInverted ? "bg-rose-600 text-white animate-pulse" : "bg-amber-500 text-stone-950"}`}>
            {p.isInverted ? `OPPOSITE REALM R${p.room}/9` : `TWILIGHT FORT R${p.room}/9`}
          </span>
          <span className="rounded border border-indigo-400/40 bg-indigo-950/70 px-2 py-0.5 text-[10px] font-bold text-indigo-200">
            SEED {dailySeed}
          </span>
          <span className="font-bold text-amber-200 hidden sm:inline">{theme.worldLabel}</span>
          {p.collectedHints.map((h, i) => (
            <span key={i} className="rounded-full border border-emerald-400/50 bg-emerald-950/70 px-2.5 py-0.5 font-semibold text-emerald-200">
              {h}
            </span>
          ))}
          {gearToast ? <span className="text-amber-300 font-semibold">{gearToast}</span> : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {GEAR_META.map((gm) => {
            const unlocked = relics >= gm.unlockRoom;
            const active = p.activeGear === gm.id && unlocked;
            return (
              <button
                key={gm.id}
                type="button"
                title={unlocked ? `${gm.label}: ${gm.perk}` : `Unlocks after Room ${gm.unlockRoom - 1}`}
                onClick={() => tryEquip(gm)}
                className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition duration-200 ${
                  active
                    ? "border-amber-300 bg-amber-500/25 text-amber-200 shadow-sm"
                    : unlocked
                    ? "border-stone-600 bg-stone-800/90 text-stone-200 hover:border-amber-400/60"
                    : "border-stone-800 bg-stone-950/70 text-stone-500 cursor-not-allowed"
                }`}
              >
                [{gm.keyNum}] {gm.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setCam((c) => (c === "fort_25d" ? "warrior_pov" : "fort_25d"))}
            className="rounded-lg border border-cyan-400/50 bg-cyan-950/60 px-2.5 py-1 text-[11px] font-bold text-cyan-200 hover:bg-cyan-900/70"
          >
            {cam === "fort_25d" ? "POV (V)" : "2.5D Fort (V)"}
          </button>

          <button
            type="button"
            onClick={() => setShowTelemetry((prev) => !prev)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
              showTelemetry
                ? "border-emerald-400 bg-emerald-900/70 text-emerald-100"
                : "border-emerald-500/40 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/60"
            }`}
          >
            [Tab] AI Director
          </button>

          <button
            type="button"
            onClick={copyShareCard}
            className="rounded-lg border border-indigo-400/50 bg-indigo-950/60 px-2 py-1 text-[11px] font-bold text-indigo-200 hover:bg-indigo-900/70"
          >
            Share Run
          </button>

          <button
            type="button"
            onClick={() => setCastModalKey(p.isInverted ? "inverted" : "normal")}
            className="rounded-lg border border-purple-400/50 bg-purple-950/60 px-2.5 py-1 text-[11px] font-bold text-purple-200 hover:bg-purple-900/70"
          >
            World Cast
          </button>

          <button
            type="button"
            onClick={() => setMuted((prev) => setArenaSfxMuted(!prev))}
            className="rounded-lg border border-stone-700 bg-stone-800 px-2 py-1 text-[11px] font-semibold text-stone-300"
          >
            {muted ? "Muted" : "SFX"}
          </button>

          <button
            type="button"
            onClick={p.onAbandon}
            className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-2 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/60"
          >
            Exit
          </button>
        </div>
      </header>

      {showTelemetry ? (
        <aside className="fixed right-4 top-14 z-40 w-full max-w-md rounded-2xl border border-emerald-500/40 bg-zinc-950/95 p-3.5 text-xs text-zinc-200 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <div>
              <span className="font-extrabold text-emerald-400">3-AGENT AUTONOMOUS DIRECTOR</span>
              <span className="ml-2 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-amber-300">
                {telemetry?.source ?? "deterministic-0ms"} • {telemetry?.latencyMs ?? 0}ms
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => downloadSixDemonAnimatedSheet()}
                className="rounded border border-purple-400/50 bg-purple-950/60 px-2 py-0.5 text-[10px] font-bold text-purple-200 hover:bg-purple-900/70"
              >
                ⬇ 6-Demon PNG
              </button>
              <button
                type="button"
                onClick={() => setShowTelemetry(false)}
                className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="mt-2.5 space-y-2">
            <div className="rounded-lg border border-amber-500/25 bg-zinc-900/80 p-2">
              <div className="font-bold text-amber-300">1. Realm Architect Agent</div>
              <div className="text-[11px] text-zinc-300">
                Eclipse: <span className="text-amber-100">{telemetry?.agents.realmArchitect.eclipsePhase ?? "Twilight Sandstone Dusk"}</span>
              </div>
              <div className="text-[11px] text-zinc-400 truncate">
                Modifiers: {telemetry?.agents.realmArchitect.worldModifier ?? theme.worldLabel}
              </div>
            </div>

            <div className="rounded-lg border border-cyan-500/25 bg-zinc-900/80 p-2">
              <div className="font-bold text-cyan-300">2. Tactical Combat Director Agent</div>
              <div className="text-[11px] text-zinc-300">
                Aggression: <span className="text-rose-300 font-semibold">{telemetry?.agents.combatDirector.hordeAggression ?? "MEASURED PACK FLANK"}</span> ({telemetry?.agents.combatDirector.difficultyMultiplier ?? 1}x)
              </div>
              <div className="text-[11px] text-zinc-400">
                Stance Advice: {telemetry?.agents.combatDirector.recommendedStance ?? "Khanda Blade"}
              </div>
            </div>

            <div className="rounded-lg border border-purple-500/25 bg-zinc-900/80 p-2">
              <div className="font-bold text-purple-300">3. Mythic Lore Chronicler Agent</div>
              <div className="text-[11px] italic text-zinc-300">
                {telemetry?.agents.loreChronicler.omenText ?? (p.flavorText || "Purify the numbered demon seals in ascending order.")}
              </div>
            </div>
          </div>
        </aside>
      ) : null}

      <div className="flex flex-1 items-center justify-center overflow-hidden">
        <GameCanvas
          room={p.room}
          isInverted={p.isInverted}
          activeTags={p.activeTags}
          activeGear={p.activeGear}
          cameraMode={cam}
          onToggleCamera={() => setCam((c) => (c === "fort_25d" ? "warrior_pov" : "fort_25d"))}
          relicCount={relics}
          bossSummoned={p.bossSummoned}
          paused={Boolean(castModalKey)}
          onStepRune={p.onStepRune}
          onBossDefeated={p.onBossVictory}
          onPlayerDefeated={() => p.onSolveTrial(false, nextSlot)}
          onExitGate={() => p.onSolveTrial(true, nextSlot)}
        />
      </div>

      {castModalKey ? (
        <WorldCastIntro
          theme={theme}
          roster={roster}
          relicCount={relics}
          onEnterFort={() => setCastModalKey(null)}
        />
      ) : null}
    </div>
  );
}
