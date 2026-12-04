"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { RuneName } from "@/engine/ritualValidator";
import {
  CameraViewMode,
  FORT_H,
  FORT_W,
  FortSimState,
  initFortRoom,
  read8WayKeys,
  stepFortSim,
  summonAsuraGeneral,
  triggerAstraShockwave,
  triggerKnightRoll,
  triggerKnightSlash,
  triggerSanjeevaniHerb
} from "@/engine/fortSim";
import { GearSlotId } from "@/engine/useKnightFallGame";
import { resolveWorldTheme } from "@/engine/worldTheme";
import { drawPaintedIsometricFort } from "@/components/fortDraw";
import { preloadAllGameSprites } from "@/components/spriteForge";

export interface GameCanvasProps {
  room: number;
  isInverted: boolean;
  activeTags: string[];
  activeGear: GearSlotId;
  cameraMode: CameraViewMode;
  onToggleCamera: () => void;
  relicCount: number;
  bossSummoned: boolean;
  paused?: boolean;
  steppedRunes?: string[];
  onStepRune: (r: RuneName) => void;
  onBossDefeated: () => void;
  onPlayerDefeated: () => void;
  onExitGate: () => void;
}

export function GameCanvas(p: GameCanvasProps) {
  const cvsRef = useRef<HTMLCanvasElement | null>(null);
  const stRef = useRef<FortSimState | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const mouseWorldRef = useRef<{ x: number | null; y: number | null }>({ x: null, y: null });
  const camRef = useRef<{ x: number; y: number; zoom: number }>({ x: FORT_W * 0.5, y: FORT_H * 0.5, zoom: 1 });
  const localRunesRef = useRef<string[]>([]);
  const [hudSnap, setHudSnap] = useState({ hp: 155, maxHp: 155, stamina: 100, herbs: 3, sealInfo: "" });

  const theme = useMemo(
    () => resolveWorldTheme(p.activeTags, p.isInverted),
    [p.activeTags, p.isInverted]
  );

  const cbRef = useRef(p);
  cbRef.current = p;

  useEffect(() => {
    preloadAllGameSprites();
  }, []);

  useEffect(() => {
    localRunesRef.current = [];
    stRef.current = initFortRoom(p.room, p.relicCount, p.bossSummoned, theme);
  }, [p.room, p.isInverted, theme]);

  useEffect(() => {
    const st = stRef.current;
    if (st && p.bossSummoned && st.phase !== "boss_duel" && st.phase !== "room_cleared") {
      summonAsuraGeneral(st, theme);
    }
  }, [p.bossSummoned, theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      keysRef.current[e.code] = true;
      const cur = cbRef.current;
      const st = stRef.current;
      if (!st || cur.paused) return;

      const callbacks = {
        onStepRune: (r: RuneName) => {
          if (!localRunesRef.current.includes(r)) localRunesRef.current = [...localRunesRef.current, r];
          cur.onStepRune(r);
        },
        onBossDefeated: cur.onBossDefeated,
        onPlayerDefeated: cur.onPlayerDefeated,
        onExitGate: cur.onExitGate
      };

      if (e.code === "KeyV" && !e.repeat) {
        cur.onToggleCamera();
      } else if ((e.code === "Space" || e.code === "ShiftLeft") && !e.repeat) {
        const { mx, my } = read8WayKeys(keysRef.current);
        triggerKnightRoll(st, mx, my, cur.activeGear, cur.relicCount);
      } else if ((e.code === "KeyJ" || e.code === "Enter") && !e.repeat) {
        triggerKnightSlash(st, cur.activeGear, cur.relicCount, theme, callbacks);
      } else if (e.code === "KeyQ" && !e.repeat) {
        triggerAstraShockwave(st, cur.relicCount, theme, callbacks);
      } else if (e.code === "KeyE" && !e.repeat) {
        triggerSanjeevaniHerb(st);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => { keysRef.current[e.code] = false; };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [theme]);

  useEffect(() => {
    let raf = 0;
    let lastMs = performance.now();
    let hudTick = 0;

    const loop = (nowMs: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) * 0.001));
      lastMs = nowMs;

      const st = stRef.current;
      const cvs = cvsRef.current;
      const ctx = cvs?.getContext("2d");
      const cur = cbRef.current;

      if (st && cvs && ctx) {
        if (!cur.paused) {
          const { mx, my, label } = read8WayKeys(keysRef.current);
          st.dir8Label = label;
          stepFortSim(
            st, dt, mx, my,
            mouseWorldRef.current.x, mouseWorldRef.current.y,
            cur.activeGear, cur.relicCount, theme,
            {
              onStepRune: (r: RuneName) => {
                if (!localRunesRef.current.includes(r)) localRunesRef.current = [...localRunesRef.current, r];
                cur.onStepRune(r);
              },
              onBossDefeated: cur.onBossDefeated,
              onPlayerDefeated: cur.onPlayerDefeated,
              onExitGate: cur.onExitGate
            }
          );
        }

        const targetZoom = cur.cameraMode === "warrior_pov" ? 1.48 : 1.0;
        camRef.current.zoom += (targetZoom - camRef.current.zoom) * Math.min(1, dt * 8.0);
        const z = camRef.current.zoom;
        const halfW = (FORT_W * 0.5) / z;
        const halfH = (FORT_H * 0.5) / z;
        const desiredX = Math.max(halfW, Math.min(FORT_W - halfW, st.px));
        const desiredY = Math.max(halfH, Math.min(FORT_H - halfH, st.py - 18));
        camRef.current.x += (desiredX - camRef.current.x) * Math.min(1, dt * 9.0);
        camRef.current.y += (desiredY - camRef.current.y) * Math.min(1, dt * 9.0);

        const shakeX = st.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * st.shakeMag : 0;
        const shakeY = st.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * st.shakeMag : 0;

        ctx.save();
        ctx.clearRect(0, 0, FORT_W, FORT_H);
        ctx.translate(FORT_W * 0.5 + shakeX, FORT_H * 0.5 + shakeY);
        ctx.scale(z, z);
        ctx.translate(-camRef.current.x, -camRef.current.y);

        drawPaintedIsometricFort(
          ctx, st, theme, cur.relicCount, cur.activeGear,
          cur.steppedRunes ?? localRunesRef.current, nowMs * 0.001
        );
        ctx.restore();

        hudTick += dt;
        if (hudTick >= 0.12) {
          hudTick = 0;
          setHudSnap({
            hp: Math.max(0, Math.round(st.hp)),
            maxHp: st.maxHp,
            stamina: Math.round(st.stamina),
            herbs: st.herbCharges,
            sealInfo: st.phase === "horde_waves"
              ? `Horde Wave ${st.hordeBatch}/${st.hordeTotalBatches} • Slain ${st.hordeSlain}`
              : st.room === 5 || st.room === 9
                ? "Step 3 Sanctum Seals (0.45s charge)"
                : `Purify Next: #${Math.min(st.expectedSeal, st.totalSeals)} (${st.sealOrderText})`
          });
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [theme]);

  const toWorldCoords = (clientX: number, clientY: number) => {
    const cvs = cvsRef.current;
    if (!cvs) return { x: FORT_W * 0.5, y: FORT_H * 0.5 };
    const rect = cvs.getBoundingClientRect();
    const sx = ((clientX - rect.left) / Math.max(1, rect.width)) * FORT_W;
    const sy = ((clientY - rect.top) / Math.max(1, rect.height)) * FORT_H;
    const z = camRef.current.zoom;
    return {
      x: (sx - FORT_W * 0.5) / z + camRef.current.x,
      y: (sy - FORT_H * 0.5) / z + camRef.current.y
    };
  };

  return (
    <div className="relative w-full max-w-[1060px] mx-auto select-none">
      <canvas
        ref={cvsRef}
        width={FORT_W}
        height={FORT_H}
        onMouseMove={(e) => { mouseWorldRef.current = toWorldCoords(e.clientX, e.clientY); }}
        onMouseDown={(e) => {
          if (e.button !== 0 || p.paused || !stRef.current) return;
          const w = toWorldCoords(e.clientX, e.clientY);
          mouseWorldRef.current = w;
          stRef.current.aimAngle = Math.atan2(w.y - (stRef.current.py - 32), w.x - stRef.current.px);
          triggerKnightSlash(stRef.current, p.activeGear, p.relicCount, theme, {
            onStepRune: (r: RuneName) => {
              if (!localRunesRef.current.includes(r)) localRunesRef.current = [...localRunesRef.current, r];
              p.onStepRune(r);
            },
            onBossDefeated: p.onBossDefeated,
            onPlayerDefeated: p.onPlayerDefeated,
            onExitGate: p.onExitGate
          });
        }}
        className="w-full h-auto rounded-2xl border border-amber-500/40 shadow-[0_0_40px_rgba(0,0,0,0.85)] cursor-crosshair bg-zinc-950"
      />

      {/* Sleek Diegetic Glass Pill Overlay Inside Bottom Edge (Zero Extra Page Scroll!) */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-amber-500/30 bg-zinc-950/85 backdrop-blur-md px-3.5 py-1 text-xs shadow-lg">
          <span className="font-bold text-rose-400">♥ {hudSnap.hp}/{hudSnap.maxHp}</span>
          <span className="font-bold text-sky-400">⚡ {hudSnap.stamina}%</span>
          <span className="font-bold text-emerald-400">🌿 [E] {hudSnap.herbs}</span>
        </div>
        <div className="hidden md:block rounded-full border border-zinc-700/60 bg-zinc-950/85 backdrop-blur-md px-3.5 py-1 text-[11px] text-amber-200 font-medium truncate max-w-md shadow-lg">
          {hudSnap.sealInfo}
        </div>
        <button
          type="button"
          onClick={p.onToggleCamera}
          className="pointer-events-auto rounded-full border border-amber-400/50 bg-zinc-950/90 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/20 shadow-lg transition"
        >
          🎥 [V] {p.cameraMode === "warrior_pov" ? "1.48x Action Cam" : "1.0x Fort Cam"}
        </button>
      </div>
    </div>
  );
}