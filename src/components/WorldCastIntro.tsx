"use client";
import React, { useEffect, useRef } from "react";
import { WorldCharacterRoster } from "@/engine/worldRoster";
import { ALL_SIX_DEMONS, DEMON_SPECIES_META, WorldVisualAndCombatTheme } from "@/engine/worldTheme";
import {
  SpriteKey,
  downloadSixDemonAnimatedSheet,
  drawFluidArticulatedSprite,
  drawIndianKnight,
  getSpriteImage,
  preloadAllGameSprites
} from "@/components/spriteForge";

export interface WorldCastIntroProps {
  theme: WorldVisualAndCombatTheme;
  roster: WorldCharacterRoster;
  relicCount: number;
  onEnterFort: () => void;
}

function PortraitCanvas({
  slotIndex,
  theme,
  relicCount
}: {
  slotIndex: number;
  theme: WorldVisualAndCombatTheme;
  relicCount: number;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    preloadAllGameSprites();
    let raf = 0;
    let flipSmooth = 1;
    const render = (tMs: number) => {
      const cvs = ref.current;
      const ctx = cvs?.getContext("2d");
      if (cvs && ctx) {
        const sec = tMs * 0.001;
        ctx.clearRect(0, 0, cvs.width, cvs.height);

        const vx = Math.cos(sec * 1.9 + slotIndex) * 95;
        const targetFlip = vx < -20 ? -1 : vx > 20 ? 1 : flipSmooth;
        flipSmooth += (targetFlip - flipSmooth) * 0.16;
        const cyc = (sec * 0.8 + slotIndex * 0.35) % 2.5;
        const swing = cyc < 0.38 ? 1 - cyc / 0.38 : 0;

        if (slotIndex === 0) {
          drawIndianKnight(ctx, {
            x: 68,
            y: 114,
            vx,
            vy: 0,
            facing: "front",
            visualFlip: flipSmooth,
            aimAngle: flipSmooth < 0 ? Math.PI : 0,
            walkCycle: sec * 7.2,
            swingAnim: swing,
            dashTimer: 0,
            invuln: 0,
            relicCount: Math.max(2, relicCount),
            activeGear: "khanda",
            theme,
            nowSec: sec
          });
        } else {
          const leadDemon = theme.preferredDemons[0] ?? "betal";
          const key: SpriteKey =
            slotIndex === 1 ? "footman_front" :
            slotIndex === 2 ? (`demon_${leadDemon}` as SpriteKey) :
            "boss_front";
          const img = getSpriteImage(key);
          if (img) {
            const loco =
              slotIndex === 2 && leadDemon === "naga" ? "serpent" :
              slotIndex === 2 && (leadDemon === "betal" || leadDemon === "garuda") ? "winged" :
              slotIndex === 3 ? "heavy" : "biped";
            drawFluidArticulatedSprite(ctx, img, {
              x: 68,
              y: 114,
              vx,
              vy: 0,
              visualFlip: flipSmooth,
              aimAngle: flipSmooth < 0 ? Math.PI : 0,
              stridePhase: sec * 7.0 + slotIndex,
              swingAnim: swing,
              hitFlash: 0,
              targetHeight: slotIndex === 3 ? 102 : 90,
              locomotionStyle: loco,
              auraColor: slotIndex === 2 ? DEMON_SPECIES_META[leadDemon].auraColor : slotIndex === 3 ? "#ef4444" : undefined,
              slashColor: slotIndex === 3 ? "#fb7185" : "#fde047"
            }, sec);
          }
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [slotIndex, theme, relicCount]);

  return (
    <canvas
      ref={ref}
      width={136}
      height={124}
      className="mx-auto rounded-lg bg-black/55 border border-amber-500/20"
    />
  );
}

function SixDemonFluidStrip({ preferred }: { preferred: string[] }) {
  const stripRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    preloadAllGameSprites();
    let raf = 0;
    const flips = new Array<number>(6).fill(1);
    const draw = (tMs: number) => {
      const cvs = stripRef.current;
      const ctx = cvs?.getContext("2d");
      if (cvs && ctx) {
        const sec = tMs * 0.001;
        ctx.clearRect(0, 0, cvs.width, cvs.height);

        const colW = cvs.width / ALL_SIX_DEMONS.length;
        ALL_SIX_DEMONS.forEach((sp, i) => {
          const meta = DEMON_SPECIES_META[sp];
          const img = getSpriteImage(`demon_${sp}` as SpriteKey);
          const baseCx = colW * i + colW * 0.5;
          const paceOffset = Math.sin(sec * 2.0 + i * 1.05) * 13;
          const vx = Math.cos(sec * 2.0 + i * 1.05) * 115;
          const tgt = vx < -22 ? -1 : vx > 22 ? 1 : flips[i];
          flips[i] += (tgt - flips[i]) * 0.16;

          const cyc = (sec * 0.85 + i * 0.42) % 2.6;
          const swing = cyc < 0.38 ? 1 - cyc / 0.38 : 0;
          const isActivePref = preferred.slice(0, 4).includes(sp);

          if (isActivePref) {
            ctx.fillStyle = "rgba(251, 191, 36, 0.07)";
            ctx.fillRect(colW * i + 3, 4, colW - 6, cvs.height - 8);
          }

          if (img) {
            const loco =
              sp === "naga" ? "serpent" :
              sp === "betal" || sp === "garuda" ? "winged" :
              sp === "rakshasa" || sp === "yaksha" ? "heavy" : "biped";

            drawFluidArticulatedSprite(ctx, img, {
              x: baseCx + paceOffset,
              y: 118,
              vx,
              vy: 0,
              visualFlip: flips[i],
              aimAngle: flips[i] < 0 ? Math.PI : 0,
              stridePhase: sec * 7.8 + i * 1.1,
              swingAnim: swing,
              hitFlash: 0,
              targetHeight: 92,
              locomotionStyle: loco,
              auraColor: meta.auraColor,
              slashColor: meta.slashColor
            }, sec);
          }

          ctx.fillStyle = isActivePref ? "#fde68a" : "#cbd5e1";
          ctx.font = "bold 10px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(meta.name, baseCx, 134);
        });
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [preferred]);

  return (
    <canvas
      ref={stripRef}
      width={864}
      height={142}
      className="w-full h-auto rounded-xl bg-zinc-950/90 border border-amber-500/25"
    />
  );
}

export function WorldCastIntro({ theme, roster, relicCount, onEnterFort }: WorldCastIntroProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3">
      <div className="w-full max-w-5xl rounded-2xl border border-amber-500/40 bg-zinc-950/95 p-4 md:p-5 shadow-2xl text-zinc-100">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
          <div>
            <div className="text-[11px] font-bold tracking-widest uppercase text-amber-400">
              {roster.realmBanner}
            </div>
            <h2 className="text-lg md:text-xl font-extrabold text-amber-100">
              {theme.worldLabel} — Dramatis Personae &amp; 6-Demon Lineages
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">{roster.realmRuleSummary}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadSixDemonAnimatedSheet()}
              className="rounded-lg border border-purple-400/50 bg-purple-950/60 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-900/70 transition"
            >
              ⬇ Export 6-Demon Sheet PNG
            </button>
            <button
              type="button"
              onClick={onEnterFort}
              className="rounded-lg border border-amber-400 bg-amber-500/20 px-4 py-1.5 text-xs md:text-sm font-bold text-amber-200 hover:bg-amber-500/35 transition"
            >
              ⚔ Enter Spirit Fort
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
          {roster.cards.map((c, idx) => (
            <div
              key={c.role}
              className="rounded-xl border border-zinc-800 bg-zinc-900/75 p-2.5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span
                    className="text-[10px] font-extrabold px-2 py-0.5 rounded-full text-zinc-950"
                    style={{ backgroundColor: c.badgeColor }}
                  >
                    {c.role}
                  </span>
                  <span className="text-[10px] text-zinc-400 truncate">{c.subtitle}</span>
                </div>
                <PortraitCanvas slotIndex={idx} theme={theme} relicCount={relicCount} />
                <div className="mt-2 font-bold text-xs text-amber-100 truncate">{c.name}</div>
                <p className="text-[11px] text-zinc-400 leading-snug mt-0.5">{c.trait}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
            <span className="font-semibold text-amber-300">
              6 MYTHIC INDIAN DEMONS — SEAMLESS SPRING KINEMATICS &amp; KATANA SLASH PREVIEW
            </span>
            <span>WASD Move • Click/J Slash • Space Roll • Q Astra • E Heal • V Zoom</span>
          </div>
          <SixDemonFluidStrip preferred={theme.preferredDemons} />
        </div>
      </div>
    </div>
  );
}