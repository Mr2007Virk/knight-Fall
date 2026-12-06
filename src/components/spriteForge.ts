import { ALL_SIX_DEMONS, DEMON_SPECIES_META, DemonSpecies, WorldVisualAndCombatTheme } from "@/engine/worldTheme";
import { GearSlotId } from "@/engine/useKnightFallGame";

export type SpriteKey =
  | "knight_front"
  | "knight_combat"
  | "knight_back"
  | "footman_front"
  | "footman_back"
  | "boss_front"
  | "boss_back"
  | "demon_betal"
  | "demon_rakshasa"
  | "demon_naga"
  | "demon_garuda"
  | "demon_yaksha"
  | "demon_asura_fiend"
  | "fort_courtyard";

const SPRITE_URLS: Record<SpriteKey, string> = {
  knight_front: "/sprites/knight_front.png",
  knight_combat: "/sprites/knight_combat.png",
  knight_back: "/sprites/knight_back.png",
  footman_front: "/sprites/footman_front.png",
  footman_back: "/sprites/footman_back.png",
  boss_front: "/sprites/boss_front.png",
  boss_back: "/sprites/boss_back.png",
  demon_betal: "/sprites/demon_betal.png",
  demon_rakshasa: "/sprites/demon_rakshasa.png",
  demon_naga: "/sprites/demon_naga.png",
  demon_garuda: "/sprites/demon_garuda.png",
  demon_yaksha: "/sprites/demon_yaksha.png",
  demon_asura_fiend: "/sprites/demon_asura_fiend.png",
  fort_courtyard: "/sprites/fort_courtyard.jpg"
};

const imgCache: Partial<Record<SpriteKey, HTMLImageElement>> = {};
const imgLoaded: Partial<Record<SpriteKey, boolean>> = {};

function cleanSpriteBackgroundToDataUrl(im: HTMLImageElement, key: SpriteKey): string | null {
  if (key === "fort_courtyard") return null;
  try {
    const w = im.naturalWidth || im.width;
    const h = im.naturalHeight || im.height;
    if (w < 4 || h < 4) return null;
    const cvs = document.createElement("canvas");
    cvs.width = w;
    cvs.height = h;
    const ctx = cvs.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(im, 0, 0);
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    // Sample border colors & detect neutral checkerboard / grey / white / dark background pixels
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let qHead = 0;
    let qTail = 0;

    const isBgPixel = (idx: number): boolean => {
      const p = idx * 4;
      const r = d[p];
      const g = d[p + 1];
      const b = d[p + 2];
      const a = d[p + 3];
      if (a < 35) return true;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC - minC;
      const lum = (r + g + b) / 3;
      // Checkerboard squares and neutral studio backdrops have very low saturation
      if (sat <= 26 && (lum >= 145 || lum <= 78 || (lum >= 95 && lum <= 145))) return true;
      // Also match corner pixel tones
      const cr = d[0], cg = d, cb = d;
      if (Math.abs(r - cr) + Math.abs(g - cg) + Math.abs(b - cb) < 58) return true;
      return false;
    };

    const pushEdge = (x: number, y: number) => {
      const idx = y * w + x;
      if (!visited[idx] && isBgPixel(idx)) {
        visited[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      pushEdge(x, 0);
      pushEdge(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      pushEdge(0, y);
      pushEdge(w - 1, y);
    }

    while (qHead < qTail) {
      const curr = queue[qHead++];
      const p = curr * 4;
      d[p + 3] = 0;
      const cx = curr % w;
      const cy = (curr - cx) / w;
      if (cx > 0) pushEdge(cx - 1, cy);
      if (cx < w - 1) pushEdge(cx + 1, cy);
      if (cy > 0) pushEdge(cx, cy - 1);
      if (cy < h - 1) pushEdge(cx, cy + 1);
    }

    // Soften 1px fringe around flood-filled border
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        if (!visited[idx]) {
          const nTransparent =
            visited[idx - 1] + visited[idx + 1] + visited[idx - w] + visited[idx + w];
          if (nTransparent >= 2) {
            d[idx * 4 + 3] = Math.min(d[idx * 4 + 3], 110);
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return cvs.toDataURL("image/png");
  } catch {
    return null;
  }
}

export function getSpriteImage(key: SpriteKey): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  if (!imgCache[key]) {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.decoding = "async";
    im.onload = () => {
      const cleanedUrl = cleanSpriteBackgroundToDataUrl(im, key);
      if (cleanedUrl) {
        const cleanIm = new Image();
        cleanIm.onload = () => {
          imgCache[key] = cleanIm;
          imgLoaded[key] = true;
        };
        cleanIm.src = cleanedUrl;
      } else {
        imgLoaded[key] = true;
      }
    };
    im.src = SPRITE_URLS[key];
    imgCache[key] = im;
  }
  return imgLoaded[key] ? (imgCache[key] ?? null) : null;
}

export function preloadAllGameSprites(): void {
  if (typeof window === "undefined") return;
  (Object.keys(SPRITE_URLS) as SpriteKey[]).forEach((k) => { void getSpriteImage(k); });
}

export function drawKatanaSlashRibbon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  aimAngle: number,
  radius: number,
  progress01: number,
  glowColor: string
): void {
  const alpha = Math.max(0, Math.sin(progress01 * Math.PI));
  if (alpha <= 0.02) return;

  const sweep = 1.95;
  const rotOffset = (progress01 - 0.45) * 0.65;
  const a0 = aimAngle - sweep * 0.5 + rotOffset;
  const a1 = aimAngle + sweep * 0.5 + rotOffset;
  const steps = 18;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalCompositeOperation = "lighter";

  // Tapered outer crescent (0px at both tips -> 18px razor belly in center)
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = a0 + (a1 - a0) * t;
    const r = radius + Math.sin(t * Math.PI) * 9;
    const px = Math.cos(ang) * r;
    const py = Math.sin(ang) * r * 0.68;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const ang = a0 + (a1 - a0) * t;
    const r = radius - Math.sin(t * Math.PI) * 13;
    const px = Math.cos(ang) * r;
    const py = Math.sin(ang) * r * 0.68;
    ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = glowColor;
  ctx.globalAlpha = alpha * 0.72;
  ctx.fill();

  // White-hot katana edge core
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = a0 + (a1 - a0) * t;
    const r = radius + Math.sin(t * Math.PI) * 6;
    const px = Math.cos(ang) * r;
    const py = Math.sin(ang) * r * 0.68;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.6;
  ctx.globalAlpha = alpha * 0.95;
  ctx.stroke();
  ctx.restore();
}

export interface FluidMotionParams {
  x: number;
  y: number;
  vx: number;
  vy: number;
  visualFlip: number;  // Continuous -1..+1 turn interpolation (zero rapid-flip jitter!)
  aimAngle: number;
  stridePhase: number;
  swingAnim: number;   // 1 -> 0
  hitFlash: number;    // 1 -> 0
  targetHeight: number;
  maxWidthRatio?: number;
  locomotionStyle: "biped" | "serpent" | "winged" | "heavy";
  auraColor?: string;
  slashColor?: string;
}

/**
 * Seamless Whole-Body Spring Kinematics (Cult of the Lamb / Jasoos / Hades style):
 * ZERO waist-chopping or torn capes! Uses volume-preserving squash & stretch,
 * foot-pivot stride rocking, continuous shear lean, and dual animated foot-contact shadows.
 */
export function drawFluidArticulatedSprite(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  m: FluidMotionParams,
  nowSec: number
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (iw < 2 || ih < 2) return;

  const speed = Math.hypot(m.vx, m.vy);
  const move01 = Math.min(1, speed / 120);
  const drawH = m.targetHeight;
  const rawW = drawH * (iw / ih);
  const maxW = m.maxWidthRatio ? drawH * m.maxWidthRatio : rawW;
  const drawW = Math.min(rawW, maxW);

  // Elastic idle breathing + parabolic stride bounce
  const idleBreathe = (1 - move01 * 0.7) * Math.sin(nowSec * 3.1 + m.stridePhase * 0.2);
  let hopY = 0;
  let rockAngle = 0;
  let squashX = 1 + idleBreathe * 0.018;
  let stretchY = 1 - idleBreathe * 0.018;
  let shearX = 0;
  let slitherX = 0;

  if (m.locomotionStyle === "winged") {
    hopY = 7 + Math.sin(nowSec * 5.0 + m.stridePhase * 0.4) * 5.5;
    const flap = Math.sin(nowSec * 8.6 + m.stridePhase * 0.6);
    squashX = 1 + flap * 0.055;
    stretchY = 1 - flap * 0.032;
    rockAngle = (m.vx / 220) * 0.11;
  } else if (m.locomotionStyle === "serpent") {
    const wave = Math.sin(nowSec * 6.8 + m.stridePhase * 0.85);
    slitherX = wave * (2.2 + move01 * 4.8);
    shearX = Math.cos(nowSec * 6.8 + m.stridePhase * 0.85) * (0.045 + move01 * 0.075);
    squashX = 1 + wave * 0.03 * move01;
    stretchY = 1 - wave * 0.025 * move01;
  } else {
    const amp = m.locomotionStyle === "heavy" ? 4.2 : 5.4;
    const s = Math.sin(m.stridePhase);
    const c2 = Math.cos(m.stridePhase * 2);
    hopY = Math.abs(s) * amp * move01;
    rockAngle = s * (m.locomotionStyle === "heavy" ? 0.048 : 0.062) * move01;
    squashX *= 1 + c2 * 0.042 * move01;
    stretchY *= 1 - c2 * 0.042 * move01;
    shearX = Math.max(-0.085, Math.min(0.085, (m.vx / 240) * 0.08));
  }

  // Crisp attack windup -> forward snap lunge -> recovery
  let lungeX = 0;
  let lungeY = 0;
  let strikeRot = 0;
  if (m.swingAnim > 0.01) {
    const p = 1 - m.swingAnim;
    const snap = p < 0.2 ? -(p / 0.2) * 0.35 : Math.sin(((p - 0.2) / 0.8) * Math.PI);
    lungeX = Math.cos(m.aimAngle) * snap * 13;
    lungeY = Math.sin(m.aimAngle) * snap * 8;
    strikeRot = snap * 0.14;
    squashX *= 1 + Math.max(0, snap) * 0.06;
    stretchY *= 1 - Math.max(0, snap) * 0.04;
  }

  // Ground contact shadow + alternating left/right boot-gait shadow pads
  const shadowScale = Math.max(0.68, 1 - hopY * 0.022);
  ctx.save();
  ctx.fillStyle = "rgba(5, 4, 8, 0.56)";
  ctx.beginPath();
  ctx.ellipse(m.x + slitherX * 0.5, m.y + 3, Math.max(15, drawW * 0.30 * shadowScale), Math.max(6.5, drawW * 0.115 * shadowScale), 0, 0, Math.PI * 2);
  ctx.fill();

  if (m.locomotionStyle !== "winged" && m.locomotionStyle !== "serpent" && move01 > 0.15) {
    const strideSpan = Math.sin(m.stridePhase) * 9 * move01;
    ctx.fillStyle = "rgba(12, 9, 14, 0.42)";
    ctx.beginPath();
    ctx.ellipse(m.x - strideSpan, m.y + 4, 6.5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(m.x + strideSpan, m.y + 4, 6.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (m.auraColor) {
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(m.x, m.y - drawH * 0.42, 4, m.x, m.y - drawH * 0.42, drawH * 0.55);
    g.addColorStop(0, `${m.auraColor}36`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(m.x, m.y - drawH * 0.42, drawH * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Smooth horizontal turn scale (clamped away from 0 so sprite never disappears mid-turn)
  const flipSign = m.visualFlip < 0 ? -1 : 1;
  const flipMag = Math.max(0.28, Math.abs(m.visualFlip));

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(m.x + slitherX + lungeX, m.y + lungeY - hopY);
  ctx.rotate(rockAngle + strikeRot * flipSign);
  ctx.transform(1, 0, shearX, 1, 0, 0);
  ctx.scale(flipSign * flipMag * squashX, stretchY);

  if (m.hitFlash > 0.04) {
    ctx.filter = "brightness(2.05) contrast(1.18)";
  }

  ctx.drawImage(img, -drawW * 0.5, -drawH, drawW, drawH);
  ctx.filter = "none";
  ctx.restore();

  if (m.swingAnim > 0.08 && m.slashColor) {
    drawKatanaSlashRibbon(
      ctx,
      m.x,
      m.y - drawH * 0.44,
      m.aimAngle,
      Math.max(34, drawH * 0.52),
      1 - m.swingAnim,
      m.slashColor
    );
  }
}

export interface KnightDrawInput {
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  facing: "front" | "back" | "left" | "right";
  visualFlip?: number;
  aimAngle: number;
  walkCycle: number;
  swingAnim: number;
  dashTimer: number;
  invuln: number;
  relicCount: number;
  activeGear: GearSlotId;
  theme: WorldVisualAndCombatTheme;
  nowSec: number;
}

export function drawIndianKnight(ctx: CanvasRenderingContext2D, k: KnightDrawInput): void {
  // Stable pose selection: upright front/back for smooth stride; lunging combat pose ONLY on active cleave!
  const useBack = k.facing === "back" && k.swingAnim <= 0.22;
  const useStrikePose = !useBack && k.swingAnim > 0.28;
  const key: SpriteKey = useBack ? "knight_back" : useStrikePose ? "knight_combat" : "knight_front";
  const img = getSpriteImage(key) ?? getSpriteImage("knight_front");
  const vFlip = k.visualFlip ?? (k.facing === "left" ? -1 : 1);

  if (k.dashTimer > 0 && img) {
    for (let ghost = 2; ghost >= 1; ghost--) {
      ctx.save();
      ctx.globalAlpha = 0.22 / ghost;
      drawFluidArticulatedSprite(ctx, img, {
        x: k.x - (k.vx ?? 0) * 0.028 * ghost,
        y: k.y - (k.vy ?? 0) * 0.028 * ghost,
        vx: k.vx ?? 0,
        vy: k.vy ?? 0,
        visualFlip: vFlip,
        aimAngle: k.aimAngle,
        stridePhase: k.walkCycle,
        swingAnim: 0,
        hitFlash: 0,
        targetHeight: 92,
        maxWidthRatio: 0.95,
        locomotionStyle: "biped",
        auraColor: "#38bdf8"
      }, k.nowSec);
      ctx.restore();
    }
  }

  if (img) {
    const aura =
      k.activeGear === "dhal" ? "#38bdf8" :
      k.activeGear === "kavacha" ? "#f59e0b" :
      k.relicCount >= 4 ? "#fbbf24" : undefined;

    ctx.save();
    if (k.invuln > 0 && Math.floor(k.nowSec * 18) % 2 === 0) ctx.globalAlpha = 0.72;
    drawFluidArticulatedSprite(ctx, img, {
      x: k.x,
      y: k.y,
      vx: k.vx ?? 0,
      vy: k.vy ?? 0,
      visualFlip: vFlip,
      aimAngle: k.aimAngle,
      stridePhase: k.walkCycle,
      swingAnim: k.swingAnim,
      hitFlash: 0,
      targetHeight: useStrikePose ? 90 : 94,
      maxWidthRatio: useStrikePose ? 1.12 : 0.92,
      locomotionStyle: "biped",
      auraColor: aura,
      slashColor: k.theme.knightPlateTrim
    }, k.nowSec);
    ctx.restore();
  }
}

export function drawCorpseRevivalEffect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  reviveProgress01: number,
  demonSpecies: DemonSpecies,
  sealOrder: number,
  nowSec: number
): void {
  const footImg = getSpriteImage("footman_front");
  const meta = DEMON_SPECIES_META[demonSpecies];

  ctx.save();
  ctx.strokeStyle = meta.auraColor;
  ctx.lineWidth = 2.2;
  ctx.globalAlpha = 0.45 + reviveProgress01 * 0.5;
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 26 + reviveProgress01 * 12, 12 + reviveProgress01 * 5, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (footImg && reviveProgress01 < 0.86) {
    const tremor = reviveProgress01 > 0.45 ? Math.sin(nowSec * 48) * 3 : 0;
    ctx.save();
    ctx.translate(x + tremor, y - 4);
    ctx.rotate(Math.PI * 0.48);
    ctx.globalAlpha = Math.max(0, 1 - reviveProgress01 * 0.8);
    ctx.drawImage(footImg, -24, -36, 48, 72);
    ctx.restore();
  }

  if (reviveProgress01 > 0.55) {
    const b = (reviveProgress01 - 0.55) / 0.45;
    ctx.globalCompositeOperation = "lighter";
    const grad = ctx.createLinearGradient(x, y + 6, x, y - 96 * b);
    grad.addColorStop(0, meta.auraColor);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.ellipse(x, y - 38 * b, 20 * b, 54 * b, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (sealOrder > 0) {
    ctx.save();
    ctx.fillStyle = "rgba(9, 9, 14, 0.9)";
    ctx.strokeStyle = meta.auraColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x - 52, y - 46, 104, 19, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`#${sealOrder} → ${meta.name}`, x, y - 33);
    ctx.restore();
  }
}

export function downloadSixDemonAnimatedSheet(): void {
  if (typeof document === "undefined") return;
  const cols = 4;
  const cellW = 220;
  const cellH = 240;
  const cvs = document.createElement("canvas");
  cvs.width = cols * cellW;
  cvs.height = ALL_SIX_DEMONS.length * cellH;
  const ctx = cvs.getContext("2d");
  if (!ctx) return;

  ALL_SIX_DEMONS.forEach((sp, row) => {
    const img = getSpriteImage(`demon_${sp}` as SpriteKey);
    const meta = DEMON_SPECIES_META[sp];
    const loco: FluidMotionParams["locomotionStyle"] =
      sp === "naga" ? "serpent" :
      sp === "betal" || sp === "garuda" ? "winged" :
      sp === "yaksha" || sp === "rakshasa" ? "heavy" : "biped";

    for (let col = 0; col < cols; col++) {
      const cx = col * cellW + cellW * 0.5;
      const cy = row * cellH + cellH - 26;
      if (img) {
        drawFluidArticulatedSprite(ctx, img, {
          x: cx,
          y: cy,
          vx: col === 0 ? 0 : 120,
          vy: 0,
          visualFlip: 1,
          aimAngle: 0,
          stridePhase: col === 1 ? Math.PI * 0.5 : col === 2 ? Math.PI * 1.5 : 0,
          swingAnim: col === 3 ? 0.55 : 0,
          hitFlash: 0,
          targetHeight: 174,
          locomotionStyle: loco,
          auraColor: meta.auraColor,
          slashColor: meta.slashColor
        }, col * 0.35);
      }
      ctx.fillStyle = "rgba(9, 12, 20, 0.86)";
      ctx.fillRect(col * cellW + 8, row * cellH + 8, cellW - 16, 20);
      ctx.fillStyle = "#fde68a";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      const lbl = col === 0 ? "IDLE" : col === 1 ? "STRIDE L" : col === 2 ? "STRIDE R" : "KATANA LUNGE";
      ctx.fillText(`${meta.name.toUpperCase()} • ${lbl}`, cx, row * cellH + 22);
    }
  });

  const a = document.createElement("a");
  a.href = cvs.toDataURL("image/png");
  a.download = "knight-fall-6-demon-katana-sheet.png";
  a.click();
}