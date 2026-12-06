import {
  CAMPFIRE_POS,
  EXIT_ARCH,
  FORT_H,
  FORT_W,
  FortEntity,
  FortSimState,
  SANCTUM_SEAL_PADS,
  isDemonEntityKind
} from "@/engine/fortSim";
import { GearSlotId } from "@/engine/useKnightFallGame";
import { DEMON_SPECIES_META, DemonSpecies, WorldVisualAndCombatTheme } from "@/engine/worldTheme";
import {
  SpriteKey,
  drawCorpseRevivalEffect,
  drawFluidArticulatedSprite,
  drawIndianKnight,
  drawKatanaSlashRibbon,
  getSpriteImage
} from "@/components/spriteForge";

function drawEntitySeamless(
  ctx: CanvasRenderingContext2D,
  e: FortEntity,
  st: FortSimState,
  nowSec: number
) {
  if (e.kind === "corpse") {
    const prog = Math.max(0, Math.min(1, 1 - e.reviveTimer / 2.15));
    drawCorpseRevivalEffect(ctx, e.x, e.y, prog, e.reviveInto, e.sealOrder, nowSec);
    return;
  }

  let key: SpriteKey = "footman_front";
  let targetH = 84;
  let loco: "biped" | "serpent" | "winged" | "heavy" = "biped";
  let aura: string | undefined;
  let slash = "#fde68a";

  if (e.kind === "footman") {
    key = e.facing === "back" ? "footman_back" : "footman_front";
    targetH = e.posture === "campfire_sit" ? 76 : 86;
    slash = "#e2e8f0";
  } else if (e.kind === "asura_general") {
    key = e.facing === "back" ? "boss_back" : "boss_front";
    targetH = 128;
    loco = "heavy";
    aura = "#ef4444";
    slash = "#fb7185";
  } else {
    const sp: DemonSpecies = e.kind === "horde_demon" ? e.reviveInto : e.kind;
    const meta = DEMON_SPECIES_META[sp];
    key = `demon_${sp}` as SpriteKey;
    targetH = e.kind === "horde_demon" ? 84 : 96;
    aura = meta.auraColor;
    slash = meta.slashColor;
    loco =
      sp === "naga" ? "serpent" :
      sp === "betal" || sp === "garuda" ? "winged" :
      sp === "rakshasa" || sp === "yaksha" ? "heavy" : "biped";
  }

  if (e.kind === "asura_general" && e.windup > 0) {
    const p = 1 - e.windup / 0.68;
    ctx.save();
    ctx.strokeStyle = "#ef4444";
    ctx.fillStyle = `rgba(239, 68, 68, ${0.12 + p * 0.24})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 4, 116 * p, 58 * p, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  const img = getSpriteImage(key);
  if (img) {
    drawFluidArticulatedSprite(ctx, img, {
      x: e.x,
      y: e.y,
      vx: e.vx,
      vy: e.vy,
      visualFlip: e.visualFlip,
      aimAngle: e.aimAngle,
      stridePhase: e.stride,
      swingAnim: e.swingAnim,
      hitFlash: e.hitFlash,
      targetHeight: targetH,
      locomotionStyle: loco,
      auraColor: aura,
      slashColor: slash
    }, nowSec);
  }

  const barW = e.kind === "asura_general" ? 78 : 46;
  const barY = e.y - targetH - 12;
  ctx.save();
  ctx.fillStyle = "rgba(8, 8, 12, 0.88)";
  ctx.fillRect(e.x - barW * 0.5, barY, barW, 5.5);
  const pct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
  ctx.fillStyle =
    e.kind === "footman" ? "#f59e0b" :
    e.kind === "asura_general" ? "#ef4444" :
    aura ?? "#c084fc";
  ctx.fillRect(e.x - barW * 0.5 + 1, barY + 1, (barW - 2) * pct, 3.5);

  if (isDemonEntityKind(e.kind) && e.sealOrder > 0) {
    const isNext = e.sealOrder === st.expectedSeal;
    ctx.fillStyle = isNext ? "#fbbf24" : "rgba(12, 16, 26, 0.92)";
    ctx.strokeStyle = isNext ? "#fef08a" : "#64748b";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(e.x - 42, barY - 18, 84, 15, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isNext ? "#09090b" : "#e2e8f0";
    ctx.font = "bold 9px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(isNext ? `★ PURIFY #${e.sealOrder}` : `SEAL #${e.sealOrder}`, e.x, barY - 7.5);
  } else if (e.alertIcon) {
    ctx.fillStyle = e.alertIcon === "!" ? "#ef4444" : "#fbbf24";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(e.alertIcon, e.x, barY - 4);
  }
  ctx.restore();
}

export function drawPaintedIsometricFort(
  ctx: CanvasRenderingContext2D,
  st: FortSimState,
  theme: WorldVisualAndCombatTheme,
  relicCount: number,
  activeGear: GearSlotId,
  steppedRunes: string[],
  nowSec: number
): void {
  const fortImg = getSpriteImage("fort_courtyard");
  if (fortImg) {
    ctx.drawImage(fortImg, 0, 0, FORT_W, FORT_H);
  } else {
    ctx.fillStyle = theme.stoneBase;
    ctx.fillRect(0, 0, FORT_W, FORT_H);
  }

  if (theme.isOppositeWorld) {
    ctx.fillStyle = "rgba(76, 8, 28, 0.32)";
    ctx.fillRect(0, 0, FORT_W, FORT_H);
  } else if (theme.hazard === "frost") {
    ctx.fillStyle = "rgba(12, 74, 110, 0.18)";
    ctx.fillRect(0, 0, FORT_W, FORT_H);
  }

  // Additive Torch & Campfire Pools (Jasoos-style warm dramatic contrast)
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const torches = [
    { x: CAMPFIRE_POS.x, y: CAMPFIRE_POS.y, r: 150 },
    { x: 350, y: 185, r: 90 },
    { x: 760, y: 225, r: 90 }
  ];
  for (let i = 0; i < torches.length; i++) {
    const t = torches[i];
    const flk = 0.9 + Math.sin(nowSec * 8.5 + i * 2.1) * 0.1;
    const g = ctx.createRadialGradient(t.x, t.y, 4, t.x, t.y, t.r * flk);
    g.addColorStop(0, theme.isOppositeWorld ? "rgba(244, 63, 94, 0.28)" : "rgba(251, 146, 60, 0.25)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r * flk, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Unchained Exit Gate Beacon
  if (st.phase === "room_cleared" && st.room !== 5 && st.room !== 9) {
    const gPulse = 0.8 + Math.sin(nowSec * 6) * 0.2;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const gateGrad = ctx.createRadialGradient(EXIT_ARCH.x, EXIT_ARCH.y, 8, EXIT_ARCH.x, EXIT_ARCH.y, 82);
    gateGrad.addColorStop(0, `rgba(74, 222, 128, ${0.58 * gPulse})`);
    gateGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gateGrad;
    ctx.beginPath();
    ctx.arc(EXIT_ARCH.x, EXIT_ARCH.y, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(EXIT_ARCH.x, EXIT_ARCH.y + 8, 40, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(6, 78, 59, 0.92)";
    ctx.beginPath();
    ctx.roundRect(EXIT_ARCH.x - 68, EXIT_ARCH.y - 42, 136, 20, 6);
    ctx.fill();
    ctx.fillStyle = "#bbf7d0";
    ctx.font = "bold 10.5px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("▲ LION GATE UNCHAINED", EXIT_ARCH.x, EXIT_ARCH.y - 28);
    ctx.restore();
  }

  // Sanctum Hexagonal Floor Seals (Rooms 5 & 9)
  if ((st.room === 5 || st.room === 9) && st.phase === "sanctum_seals") {
    for (const pad of SANCTUM_SEAL_PADS) {
      const done = steppedRunes.includes(pad.rune);
      const charging = st.hoverRune === pad.rune ? st.hoverRuneCharge : 0;
      ctx.save();
      ctx.fillStyle = done ? `${pad.color}55` : "rgba(9, 13, 22, 0.76)";
      ctx.strokeStyle = done ? "#fde047" : pad.color;
      ctx.lineWidth = done ? 3 : 2;
      ctx.beginPath();
      ctx.ellipse(pad.x, pad.y, 34, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (charging > 0.02) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(pad.x, pad.y, 25, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * Math.min(1, charging));
        ctx.stroke();
      }
      ctx.fillStyle = done ? "#fef08a" : "#f8fafc";
      ctx.font = "bold 10.5px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(done ? `✓ ${pad.rune.toUpperCase()}` : pad.rune.toUpperCase(), pad.x, pad.y + 4);
      ctx.restore();
    }
  }

  // Dust & Hit Sparks
  for (const d of st.dust) {
    ctx.save();
    ctx.fillStyle = d.color;
    ctx.globalAlpha = Math.min(1, d.life * 3.2);
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Y-Sorted Seamless Characters & Demons
  type Drawable = { y: number; render: () => void };
  const drawables: Drawable[] = [{
    y: st.py,
    render: () => {
      drawIndianKnight(ctx, {
        x: st.px,
        y: st.py,
        vx: st.vx,
        vy: st.vy,
        facing: st.facing,
        visualFlip: st.visualFlip,
        aimAngle: st.aimAngle,
        walkCycle: st.walkCycle,
        swingAnim: st.swingAnim,
        dashTimer: st.dashTimer,
        invuln: st.invuln,
        relicCount,
        activeGear,
        theme,
        nowSec
      });
    }
  }];

  for (const e of st.entities) {
    if (e.hp <= 0 && e.kind !== "corpse") continue;
    drawables.push({ y: e.y, render: () => drawEntitySeamless(ctx, e, st, nowSec) });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.render();

  // Tapered Katana Slash Ribbons & Astra Shockwave Rings
  for (const a of st.arcs) {
    if (a.isRing) {
      const p = 1 - a.life / a.maxLife;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = a.color;
      ctx.lineWidth = Math.max(1.5, 6 * (1 - p));
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.beginPath();
      ctx.ellipse(a.x, a.y + 16, a.radius * p, a.radius * 0.54 * p, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      drawKatanaSlashRibbon(ctx, a.x, a.y, a.angle, a.radius, 1 - a.life / a.maxLife, a.color);
    }
  }

  if (st.bossShockwaveR > 0) {
    const boss = st.entities.find((x) => x.kind === "asura_general");
    if (boss) {
      ctx.save();
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(boss.x, boss.y + 4, st.bossShockwaveR, st.bossShockwaveR * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  for (const w of st.wisps) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = w.color;
    ctx.beginPath();
    ctx.arc(w.x, w.y, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const p of st.pops) {
    ctx.save();
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(0,0,0,0.82)";
    ctx.fillText(p.text, p.x + 1, p.y + 1);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
    ctx.restore();
  }

    // [TWILIGHT_ECLIPSE_SHADER] Twilight-to-Patala Atmospheric Dusk & Eclipse Pass
  const twGrad = ctx.createLinearGradient(0, 0, 0, FORT_H);
  if (theme.isOppositeWorld) {
    twGrad.addColorStop(0, "rgba(88, 12, 36, 0.34)");
    twGrad.addColorStop(0.5, "rgba(30, 8, 28, 0.16)");
    twGrad.addColorStop(1, "rgba(12, 4, 18, 0.42)");
  } else {
    twGrad.addColorStop(0, "rgba(49, 27, 78, 0.24)");
    twGrad.addColorStop(0.45, "rgba(180, 83, 9, 0.08)");
    twGrad.addColorStop(1, "rgba(15, 23, 42, 0.28)");
  }
  ctx.fillStyle = twGrad;
  ctx.fillRect(0, 0, FORT_W, FORT_H);

  // Cinematic Noir Vignette Frame (Jasoos Atmospheric Polish)
  const vig = ctx.createRadialGradient(FORT_W * 0.5, FORT_H * 0.52, FORT_W * 0.30, FORT_W * 0.5, FORT_H * 0.5, FORT_W * 0.64);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(4, 3, 8, 0.58)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, FORT_W, FORT_H);

  // Sleek Top Banner (Boss HP or Room Objective)
  const bossEntity = st.entities.find((e) => e.kind === "asura_general" && e.hp > 0);
  if (bossEntity) {
    ctx.save();
    ctx.fillStyle = "rgba(9, 7, 14, 0.9)";
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(FORT_W * 0.5 - 190, 12, 380, 34, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fecaca";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${bossEntity.title.toUpperCase()} (${bossEntity.hp}/${bossEntity.maxHp})`, FORT_W * 0.5, 26);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(FORT_W * 0.5 - 170, 32, 340 * (bossEntity.hp / bossEntity.maxHp), 7);
    ctx.restore();
  } else if (st.plaqueTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, st.plaqueTimer);
    ctx.fillStyle = "rgba(8, 8, 14, 0.88)";
    ctx.strokeStyle = st.plaqueColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(FORT_W * 0.5 - 260, 12, 520, 40, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = st.plaqueColor;
    ctx.font = "bold 11.5px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(st.plaqueTitle, FORT_W * 0.5, 28);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "11px sans-serif";
    ctx.fillText(st.plaqueSub, FORT_W * 0.5, 43);
    ctx.restore();
  }
}

export const drawFortCourtyardArchitecture = drawPaintedIsometricFort;