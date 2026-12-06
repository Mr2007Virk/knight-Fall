import {
  CAMPFIRE_POS,
  COURT_BOT,
  COURT_LEFT,
  COURT_RIGHT,
  COURT_TOP,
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

function drawIsometricCourtyardArchitecture(
  ctx: CanvasRenderingContext2D,
  st: FortSimState,
  theme: WorldVisualAndCombatTheme,
  nowSec: number
) {
  const inv = theme.isOppositeWorld;
  // 1. Deep Atmospheric Sky & Abyssal Void Base (Zero distorted JPEG artifacts!)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, FORT_H);
  if (inv) {
    bgGrad.addColorStop(0, "#16040d");
    bgGrad.addColorStop(0.35, "#240815");
    bgGrad.addColorStop(1, "#0b0308");
  } else {
    bgGrad.addColorStop(0, "#0f1021");
    bgGrad.addColorStop(0.35, "#1e162b");
    bgGrad.addColorStop(1, "#0c0a0e");
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, FORT_W, FORT_H);

  // 2. Distant Rajput Fort Battlements & Twilight Eclipse Sun/Moon
  ctx.save();
  const moonX = 820;
  const moonY = 66;
  const moonGrad = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 64);
  moonGrad.addColorStop(0, inv ? "rgba(244, 63, 94, 0.85)" : "rgba(251, 191, 36, 0.75)");
  moonGrad.addColorStop(0.45, inv ? "rgba(159, 18, 57, 0.35)" : "rgba(180, 83, 9, 0.25)");
  moonGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 64, 0, Math.PI * 2);
  ctx.fill();

  // Eclipse Dark Core
  ctx.fillStyle = inv ? "#2a0410" : "#181224";
  ctx.beginPath();
  ctx.arc(moonX + 6, moonY - 3, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Upper Sandstone Fort Ramparts & Crenellations
  ctx.save();
  ctx.fillStyle = inv ? "#2b121c" : "#29201b";
  ctx.fillRect(70, 56, FORT_W - 140, COURT_TOP - 46);
  ctx.strokeStyle = inv ? "#881337" : "#574132";
  ctx.lineWidth = 2;
  ctx.strokeRect(70, 56, FORT_W - 140, COURT_TOP - 46);

  // Merlons (Crenellations along top wall)
  for (let mx = 82; mx < FORT_W - 90; mx += 38) {
    ctx.fillStyle = inv ? "#3b1726" : "#382b24";
    ctx.fillRect(mx, 40, 24, 18);
    ctx.strokeRect(mx, 40, 24, 18);
  }

  // Carved Rajput Archways along the North Wall
  const archXs = [200, 306, 460, 620, 770];
  for (const ax of archXs) {
    const isExit = ax === 306;
    const w = isExit ? 76 : 52;
    const h = isExit ? 72 : 54;
    ctx.fillStyle = isExit && st.phase === "room_cleared" ? "#052e16" : "#09070c";
    ctx.beginPath();
    ctx.roundRect(ax - w * 0.5, COURT_TOP - h - 4, w, h,);
    ctx.fill();
    ctx.strokeStyle = isExit ? (st.phase === "room_cleared" ? "#4ade80" : "#f59e0b") : (inv ? "#9f1239" : "#785a40");
    ctx.lineWidth = isExit ? 2.8 : 1.6;
    ctx.stroke();
  }
  ctx.restore();

  // 4. Isometric Courtyard Floor Polygon & Diamond Sandstone Flagstones
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(COURT_LEFT + 28, COURT_TOP);
  ctx.lineTo(COURT_RIGHT - 28, COURT_TOP);
  ctx.lineTo(COURT_RIGHT + 24, COURT_BOT);
  ctx.lineTo(COURT_LEFT - 24, COURT_BOT);
  ctx.closePath();

  const floorGrad = ctx.createLinearGradient(0, COURT_TOP, 0, COURT_BOT);
  if (inv) {
    floorGrad.addColorStop(0, "#230f18");
    floorGrad.addColorStop(0.5, "#2d141e");
    floorGrad.addColorStop(1, "#190a11");
  } else {
    floorGrad.addColorStop(0, "#2c221e");
    floorGrad.addColorStop(0.5, "#3a2d27");
    floorGrad.addColorStop(1, "#221a17");
  }
  ctx.fillStyle = floorGrad;
  ctx.fill();
  ctx.clip();

  // Isometric Diamond Tile Grid
  const tileW = 64;
  const tileH = 32;
  ctx.lineWidth = 1;
  for (let row = -2; row < 16; row++) {
    for (let col = -2; col < 18; col++) {
      const tx = COURT_LEFT + col * tileW + (row % 2 === 0 ? 0 : tileW * 0.5);
      const ty = COURT_TOP + row * (tileH * 0.5);
      const hash = Math.abs((row * 31 + col * 17 + st.room * 13) % 7);
      ctx.fillStyle =
        hash === 0
          ? inv ? "rgba(136, 19, 55, 0.16)" : "rgba(180, 120, 72, 0.10)"
          : hash === 1
          ? "rgba(0, 0, 0, 0.14)"
          : "rgba(255, 255, 255, 0.02)";
      ctx.strokeStyle = inv ? "rgba(244, 63, 94, 0.11)" : "rgba(217, 179, 130, 0.11)";
      ctx.beginPath();
      ctx.moveTo(tx, ty - tileH * 0.5);
      ctx.lineTo(tx + tileW * 0.5, ty);
      ctx.lineTo(tx, ty + tileH * 0.5);
      ctx.lineTo(tx - tileW * 0.5, ty);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Carved Vedic Mandala Inlay in Center of Courtyard
  const cx = 520;
  const cy = 328;
  ctx.strokeStyle = inv ? "rgba(244, 63, 94, 0.24)" : "rgba(245, 158, 11, 0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 135, 68, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, 92, 46, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Courtyard Outer Perimeter Stone Curb
  ctx.save();
  ctx.strokeStyle = inv ? "#be123c" : "#926c4c";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(COURT_LEFT + 28, COURT_TOP);
  ctx.lineTo(COURT_RIGHT - 28, COURT_TOP);
  ctx.lineTo(COURT_RIGHT + 24, COURT_BOT);
  ctx.lineTo(COURT_LEFT - 24, COURT_BOT);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // 5. Central Vedic Forge Anvil & Campfire Pit
  ctx.save();
  const fx = CAMPFIRE_POS.x;
  const fy = CAMPFIRE_POS.y;
  // Stone Fire Ring
  ctx.fillStyle = "#1c1917";
  ctx.strokeStyle = "#78716c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(fx, fy + 4, 28, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Animated Roaring Campfire Flames
  const flicker = Math.sin(nowSec * 12) * 3;
  const fireGrad = ctx.createRadialGradient(fx, fy - 6, 2, fx, fy - 6, 32);
  fireGrad.addColorStop(0, "#fef08a");
  fireGrad.addColorStop(0.45, inv ? "#f43f5e" : "#f97316");
  fireGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = fireGrad;
  ctx.beginPath();
  ctx.arc(fx, fy - 6, 30 + flicker, 0, Math.PI * 2);
  ctx.fill();

  // Field Forge Anvil next to Campfire
  ctx.fillStyle = "#3f3f46";
  ctx.strokeStyle = "#a1a1aa";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(fx - 54, fy - 14, 24, 14, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("⚒ FORGE", fx - 42, fy - 18);
  ctx.restore();
}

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

  // Draw Jasoos Stealth Line-of-Sight Vision Cone for unalerted Guards!
  if (e.kind === "footman" && !st.guardsAlerted && e.hp > 0) {
    ctx.save();
    const coneLen = 135;
    const coneSpread = 0.42;
    const lookAng = e.posture === "campfire_sit" ? Math.atan2(CAMPFIRE_POS.y - e.y, CAMPFIRE_POS.x - e.x) : e.aimAngle;
    const coneGrad = ctx.createRadialGradient(e.x, e.y - 12, 8, e.x, e.y - 12, coneLen);
    coneGrad.addColorStop(0, e.alertIcon === "?" ? "rgba(239, 68, 68, 0.30)" : "rgba(251, 191, 36, 0.18)");
    coneGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y - 12);
    ctx.arc(e.x, e.y - 12, coneLen, lookAng - coneSpread, lookAng + coneSpread);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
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

  const barW = e.kind === "asura_general" ? 78 : 48;
  const barY = e.y - targetH - 12;
  ctx.save();
  ctx.fillStyle = "rgba(8, 8, 12, 0.88)";
  ctx.fillRect(e.x - barW * 0.5, barY, barW, 6);
  const pct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
  ctx.fillStyle =
    e.kind === "footman" ? "#f59e0b" :
    e.kind === "asura_general" ? "#ef4444" :
    aura ?? "#c084fc";
  ctx.fillRect(e.x - barW * 0.5 + 1, barY + 1, (barW - 2) * pct, 4);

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
  } else if (e.kind === "footman" && !st.guardsAlerted) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(e.x - 38, barY - 17, 76, 14, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 8.5px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(e.alertIcon === "?" ? "⚠ SUSPICIOUS" : "🗡 BACKSTAB 2.5x", e.x, barY - 7);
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
  drawIsometricCourtyardArchitecture(ctx, st, theme, nowSec);

  // Sanctum Hexagonal Floor Seals (Rooms 5 & 9)
  if ((st.room === 5 || st.room === 9) && st.phase === "sanctum_seals") {
    for (const pad of SANCTUM_SEAL_PADS) {
      const done = steppedRunes.includes(pad.rune);
      const charging = st.hoverRune === pad.rune ? st.hoverRuneCharge : 0;
      ctx.save();
      ctx.fillStyle = done ? `${pad.color}55` : "rgba(9, 13, 22, 0.82)";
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
    ctx.fillStyle = "rgba(0,0,0,0.85)";
    ctx.fillText(p.text, p.x + 1, p.y + 1);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
    ctx.restore();
  }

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

  // Cinematic Twilight-to-Patala Vignette
  const vig = ctx.createRadialGradient(FORT_W * 0.5, FORT_H * 0.52, FORT_W * 0.32, FORT_W * 0.5, FORT_H * 0.5, FORT_W * 0.66);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, theme.isOppositeWorld ? "rgba(28, 4, 14, 0.54)" : "rgba(8, 6, 16, 0.48)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, FORT_W, FORT_H);

  // Sleek Top Banner (Boss HP or Room Objective)
  const bossEntity = st.entities.find((e) => e.kind === "asura_general" && e.hp > 0);
  if (bossEntity) {
    ctx.save();
    ctx.fillStyle = "rgba(9, 7, 14, 0.92)";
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
    ctx.fillStyle = "rgba(8, 8, 14, 0.90)";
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
