import { RuneName } from "@/engine/ritualValidator";
import { GearSlotId } from "@/engine/useKnightFallGame";
import { ALL_SIX_DEMONS, DEMON_SPECIES_META, DemonSpecies, WorldVisualAndCombatTheme } from "@/engine/worldTheme";
import { playArenaSfx } from "@/lib/arenaSfx";

export type CameraViewMode = "fort_25d" | "warrior_pov";
export type PoseFacing = "front" | "back" | "left" | "right";
export type EntityKind = "footman" | "corpse" | DemonSpecies | "horde_demon" | "asura_general";
export type FortPhase =
  | "entering"
  | "guard_patrol"
  | "guard_combat"
  | "ritual_purify"
  | "soul_extract"
  | "horde_waves"
  | "sanctum_seals"
  | "boss_duel"
  | "room_cleared"
  | "exiting";

export interface FortEntity {
  id: number;
  kind: EntityKind;
  reviveInto: DemonSpecies;
  title: string;
  sealOrder: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: PoseFacing;
  flipTarget: number;
  visualFlip: number;
  aimAngle: number;
  posture: "campfire_sit" | "stand_guard" | "chasing";
  hp: number;
  maxHp: number;
  speed: number;
  radius: number;
  dmg: number;
  alertIcon: "" | "?" | "!";
  reviveTimer: number;
  hitFlash: number;
  atkCd: number;
  windup: number;
  swingAnim: number;
  stride: number;
}

export interface SoulWisp { sx: number; sy: number; x: number; y: number; progress: number; color: string; }
export interface SwordArc { x: number; y: number; angle: number; radius: number; isRing: boolean; life: number; maxLife: number; color: string; }
export interface PopText { x: number; y: number; text: string; color: string; life: number; }
export interface DustPuff { x: number; y: number; vx: number; vy: number; r: number; life: number; color: string; }

export const FORT_W = 1040;
export const FORT_H = 580;
export const COURT_TOP = 148;
export const COURT_BOT = 534;
export const COURT_LEFT = 112;
export const COURT_RIGHT = 928;

export const EXIT_ARCH = { x: 306, y: 184 };
export const ENTRY_ARCH = { x: 542, y: 522 };
export const CAMPFIRE_POS = { x: 604, y: 332 };

export const FORT_OBSTACLES = [
  { x: 256, y: 326, r: 28, kind: "well" as const },
  { x: 794, y: 268, r: 26, kind: "crates" as const }
];

export const SIDE_ARCHWAYS = [
  { x: 168, y: 282 },
  { x: 872, y: 282 },
  { x: 158, y: 446 },
  { x: 882, y: 446 }
];

export const SANCTUM_SEAL_PADS: Array<{ rune: RuneName; x: number; y: number; color: string }> = [
  { rune: "Sun", x: 520, y: 196, color: "#f59e0b" },
  { rune: "Fire", x: 676, y: 252, color: "#ef4444" },
  { rune: "Wind", x: 676, y: 358, color: "#a3e635" },
  { rune: "Moon", x: 520, y: 412, color: "#38bdf8" },
  { rune: "Water", x: 364, y: 358, color: "#0ea5e9" },
  { rune: "Void", x: 364, y: 252, color: "#c084fc" }
];

export const FORT_ROOM_TITLES: Record<number, string> = {
  1: "Outer Sandstone Garrison",
  2: "Campfire Guard Courtyard",
  3: "Royal Armory & Brazier Court",
  4: "Sinhasan Antechamber",
  5: "Fifth Seal Sanctum of the General",
  6: "Opposite-Realm Blood Gatehouse",
  7: "Asura Penance Barracks",
  8: "Cursed Six-Demon War Hall",
  9: "Abyssal Throne of Asura-Kaal"
};

export interface FortSimState {
  room: number;
  roomTitle: string;
  phase: FortPhase;
  phaseTimer: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  facing: PoseFacing;
  flipTarget: number;
  visualFlip: number;
  aimAngle: number;
  dir8Label: string;
  walkCycle: number;
  swingAnim: number;
  dustCd: number;
  hitStop: number;
  shakeTimer: number;
  shakeMag: number;
  hp: number;
  maxHp: number;
  stamina: number;
  suspicion: number;
  guardsAlerted: boolean;
  dashTimer: number;
  dashCd: number;
  dashDx: number;
  dashDy: number;
  invuln: number;
  atkCd: number;
  shockCd: number;
  herbCharges: number;
  herbCd: number;
  expectedSeal: number;
  totalSeals: number;
  sealOrderText: string;
  hordeTotal: number;
  hordeSlain: number;
  hordeBatch: number;
  hordeTotalBatches: number;
  nextWaveTimer: number;
  chestOpened: boolean;
  northGateSwing: number;
  plaqueTitle: string;
  plaqueSub: string;
  plaqueColor: string;
  plaqueTimer: number;
  hoverRune: RuneName | null;
  hoverRuneCharge: number;
  runeLock: RuneName | null;
  runeCd: number;
  bossShockwaveR: number;
  entities: FortEntity[];
  wisps: SoulWisp[];
  arcs: SwordArc[];
  pops: PopText[];
  dust: DustPuff[];
}

export interface FortCallbacks {
  onStepRune: (r: RuneName) => void;
  onBossDefeated: () => void;
  onPlayerDefeated: () => void;
  onExitGate: () => void;
}

export function isDemonEntityKind(k: EntityKind): k is DemonSpecies {
  return (ALL_SIX_DEMONS as string[]).includes(k);
}

function setPlaque(st: FortSimState, title: string, sub: string, color: string, sec: number) {
  st.plaqueTitle = title; st.plaqueSub = sub; st.plaqueColor = color; st.plaqueTimer = sec;
}

function spawnImpactSparks(st: FortSimState, x: number, y: number, color: string, count: number) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const sp = 95 + Math.random() * 145;
    st.dust.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp * 0.7 - 25,
      r: 2.6 + Math.random() * 2.2,
      life: 0.28 + Math.random() * 0.14,
      color
    });
  }
}

export function read8WayKeys(codes: Record<string, boolean>): { mx: number; my: number; label: string; facing: PoseFacing | null } {
  const u = Boolean(codes.KeyW || codes.ArrowUp);
  const d = Boolean(codes.KeyS || codes.ArrowDown);
  const l = Boolean(codes.KeyA || codes.ArrowLeft);
  const r = Boolean(codes.KeyD || codes.ArrowRight);
  let mx = (r ? 1 : 0) - (l ? 1 : 0);
  let my = (d ? 1 : 0) - (u ? 1 : 0);
  let label = "IDLE";
  let facing: PoseFacing | null = null;
  if (mx === 0 && my < 0) { label = "N ↑"; facing = "back"; }
  else if (mx > 0 && my < 0) { label = "NE ↗"; facing = "right"; }
  else if (mx > 0 && my === 0) { label = "E →"; facing = "right"; }
  else if (mx > 0 && my > 0) { label = "SE ↘"; facing = "right"; }
  else if (mx === 0 && my > 0) { label = "S ↓"; facing = "front"; }
  else if (mx < 0 && my > 0) { label = "SW ↙"; facing = "left"; }
  else if (mx < 0 && my === 0) { label = "W ←"; facing = "left"; }
  else if (mx < 0 && my < 0) { label = "NW ↖"; facing = "left"; }
  if (mx !== 0 && my !== 0) { mx *= Math.SQRT1_2; my *= Math.SQRT1_2; }
  return { mx, my, label, facing };
}

export function summonAsuraGeneral(st: FortSimState, theme: WorldVisualAndCombatTheme) {
  const hp = theme.isOppositeWorld ? 480 : 340;
  st.phase = "boss_duel";
  st.guardsAlerted = true;
  st.suspicion = 100;
  st.shakeTimer = 0.35;
  st.shakeMag = 7;
  st.entities = [{
    id: 999,
    kind: "asura_general",
    reviveInto: "asura_fiend",
    title: theme.isOppositeWorld ? "Ascended Overlord Asura-Kaal" : "Senapati Asura General",
    sealOrder: 1,
    x: 520,
    y: 228,
    vx: 0,
    vy: 0,
    facing: "front",
    flipTarget: 1,
    visualFlip: 1,
    aimAngle: Math.PI * 0.5,
    posture: "chasing",
    hp,
    maxHp: hp,
    speed: theme.isOppositeWorld ? 112 : 92,
    radius: 30,
    dmg: Math.round(24 * theme.difficultyMult),
    alertIcon: "!",
    reviveTimer: 0,
    hitFlash: 0,
    atkCd: 1.3,
    windup: 0,
    swingAnim: 0,
    stride: 0
  }];
  playArenaSfx("boss");
  setPlaque(
    st,
    theme.isOppositeWorld ? "ASCENDED ASURA-KAAL AWOKEN!" : "SENAPATI ASURA GENERAL SUMMONED!",
    "Roll (Space) out of red Gada slams! Falling in Room 5 banishes you to Opposite Patala!",
    "#fbbf24",
    3.6
  );
}

function spawnDemonHordeBatch(st: FortSimState, batchNum: number, theme: WorldVisualAndCombatTheme) {
  st.hordeBatch = batchNum;
  const pool = theme.preferredDemons.length > 0 ? theme.preferredDemons : ALL_SIX_DEMONS;
  for (let i = 0; i < 10; i++) {
    const arch = SIDE_ARCHWAYS[i % SIDE_ARCHWAYS.length];
    let sx = arch.x + (arch.x < 520 ? 36 : -36) + ((i % 2) * 24);
    const sy = arch.y + ((i % 3) - 1) * 28;
    if (Math.hypot(sx - st.px, sy - st.py) < 200) {
      sx = st.px < 520 ? 830 - (i % 3) * 28 : 210 + (i % 3) * 28;
    }
    const sp = pool[i % pool.length];
    const meta = DEMON_SPECIES_META[sp];
    const hp = Math.round(meta.hp * 0.48 * (theme.isOppositeWorld ? 1.22 : 1.0));
    const initFlip = sx < st.px ? 1 : -1;
    st.entities.push({
      id: batchNum * 100 + i,
      kind: "horde_demon",
      reviveInto: sp,
      title: meta.name,
      sealOrder: 0,
      x: sx,
      y: sy,
      vx: 0,
      vy: 0,
      facing: initFlip > 0 ? "right" : "left",
      flipTarget: initFlip,
      visualFlip: initFlip,
      aimAngle: 0,
      posture: "chasing",
      hp,
      maxHp: hp,
      speed: meta.speed * 0.95,
      radius: 17,
      dmg: Math.round(9 * (theme.isOppositeWorld ? 1.22 : 1.0)),
      alertIcon: "",
      reviveTimer: 0,
      hitFlash: 0,
      atkCd: 0.85 + (i % 4) * 0.22,
      windup: 0,
      swingAnim: 0,
      stride: i * 0.9
    });
  }
  playArenaSfx("boss");
  setPlaque(
    st,
    `6-DEMON HORDE — WAVE ${batchNum}/${st.hordeTotalBatches}`,
    "Press Q (Astra Blast), Space (Phase-Roll) & E (Poultice)!",
    "#fb7185",
    3.0
  );
}

export function initFortRoom(room: number, relicCount: number, bossSummoned: boolean, theme: WorldVisualAndCombatTheme): FortSimState {
  const isSanctum = room === 5 || room === 9;
  const maxHp = 155 + relicCount * 25;
  const title = FORT_ROOM_TITLES[room] ?? `Fort Chamber ${room}`;
  const guardCount = room <= 2 ? 3 : 4;

  const spots = [
    { x: CAMPFIRE_POS.x - 66, y: CAMPFIRE_POS.y - 6, posture: "campfire_sit" as const, flip: 1 },
    { x: CAMPFIRE_POS.x + 66, y: CAMPFIRE_POS.y - 6, posture: "campfire_sit" as const, flip: -1 },
    { x: 418, y: 242, posture: "stand_guard" as const, flip: 1 },
    { x: 734, y: 404, posture: "stand_guard" as const, flip: -1 }
  ];

  const pool = theme.preferredDemons.length > 0 ? theme.preferredDemons : ALL_SIX_DEMONS;
  const chosenSpecies: DemonSpecies[] = Array.from(
    { length: guardCount },
    (_, idx) => pool[(idx + (room - 1) * 2) % pool.length]
  );
  const sealOrderText = chosenSpecies.map((sp, i) => `#${i + 1} ${DEMON_SPECIES_META[sp].name}`).join(" → ");

  const entities: FortEntity[] = isSanctum ? [] : spots.slice(0, guardCount).map((sp, idx) => {
    const hp = Math.round((96 + room * 8) * (theme.isOppositeWorld ? 1.25 : 1.0));
    return {
      id: idx + 1,
      kind: "footman",
      reviveInto: chosenSpecies[idx],
      title: `Dacoit Guard #${idx + 1}`,
      sealOrder: idx + 1,
      x: sp.x,
      y: sp.y,
      vx: 0,
      vy: 0,
      facing: sp.flip > 0 ? "right" : "left",
      flipTarget: sp.flip,
      visualFlip: sp.flip,
      aimAngle: Math.PI * 0.5,
      posture: sp.posture,
      hp,
      maxHp: hp,
      speed: 94 * (theme.isOppositeWorld ? 1.12 : 1.0),
      radius: 19,
      dmg: Math.round(12 * theme.difficultyMult),
      alertIcon: "",
      reviveTimer: 0,
      hitFlash: 0,
      atkCd: 1.0 + idx * 0.22,
      windup: 0,
      swingAnim: 0,
      stride: idx * 1.4
    };
  });

  const batches = room <= 3 && !theme.isOppositeWorld ? 2 : 3;
  const st: FortSimState = {
    room, roomTitle: title,
    phase: isSanctum ? "sanctum_seals" : "entering",
    phaseTimer: isSanctum ? 0 : 0.65,
    px: ENTRY_ARCH.x, py: ENTRY_ARCH.y,
    vx: 0, vy: 0,
    facing: "back", flipTarget: 1, visualFlip: 1,
    aimAngle: -Math.PI * 0.5, dir8Label: "N ↑",
    walkCycle: 0, swingAnim: 0, dustCd: 0,
    hitStop: 0, shakeTimer: 0, shakeMag: 0,
    hp: maxHp, maxHp, stamina: 100,
    suspicion: 0, guardsAlerted: false,
    dashTimer: 0, dashCd: 0, dashDx: 0, dashDy: -1, invuln: 1.1,
    atkCd: 0, shockCd: 0, herbCharges: 3, herbCd: 0,
    expectedSeal: 1, totalSeals: entities.length, sealOrderText,
    hordeTotal: batches * 10, hordeSlain: 0, hordeBatch: 0, hordeTotalBatches: batches, nextWaveTimer: 0,
    chestOpened: false, northGateSwing: 0,
    plaqueTitle: "", plaqueSub: "", plaqueColor: "#fbbf24", plaqueTimer: 0,
    hoverRune: null, hoverRuneCharge: 0, runeLock: null, runeCd: 0.65, bossShockwaveR: 0,
    entities, wisps: [], arcs: [], pops: [], dust: []
  };

  setPlaque(
    st,
    `ROOM ${room}/9 — ${title.toUpperCase()}`,
    isSanctum
      ? "Stand on each Sanctum Floor Seal for 0.45s in Hint Order!"
      : `Purify Order: ${sealOrderText}`,
    theme.isOppositeWorld ? "#fb7185" : "#fbbf24",
    3.6
  );
  if (isSanctum && bossSummoned) { st.py = 486; summonAsuraGeneral(st, theme); }
  return st;
}

export function triggerKnightRoll(st: FortSimState, mx: number, my: number, activeGear: GearSlotId, relicCount: number) {
  if (st.phase === "entering" || st.phase === "exiting" || st.dashCd > 0 || st.stamina < 20) return;
  const hasDir = Math.hypot(mx, my) > 0.1;
  st.dashDx = hasDir ? mx : Math.cos(st.aimAngle);
  st.dashDy = hasDir ? my : Math.sin(st.aimAngle);
  if (Math.abs(st.dashDx) > 0.25) st.flipTarget = st.dashDx < 0 ? -1 : 1;
  st.dashTimer = 0.22;
  st.dashCd = activeGear === "helm" ? 0.48 : 0.68;
  st.invuln = 0.36;
  st.stamina = Math.max(0, st.stamina - 20);
  playArenaSfx("rune");
  spawnImpactSparks(st, st.px, st.py + 2, "rgba(226, 200, 168, 0.7)", 6);

  if (relicCount >= 4 || activeGear === "dhal") {
    for (const e of st.entities) {
      if (e.hp > 0 && e.kind !== "corpse") {
        const d = Math.hypot(e.x - st.px, e.y - st.py);
        if (d < 78) {
          const ang = Math.atan2(e.y - st.py, e.x - st.px);
          e.vx += Math.cos(ang) * 250;
          e.vy += Math.sin(ang) * 250;
        }
      }
    }
  }
}

export function triggerSanjeevaniHerb(st: FortSimState) {
  if (st.herbCharges <= 0 || st.herbCd > 0 || st.hp >= st.maxHp) return;
  st.herbCharges -= 1;
  st.herbCd = 1.1;
  const heal = Math.round(st.maxHp * 0.42);
  st.hp = Math.min(st.maxHp, st.hp + heal);
  playArenaSfx("relic");
  spawnImpactSparks(st, st.px, st.py - 28, "#4ade80", 10);
  st.pops.push({ x: st.px, y: st.py - 56, text: `+${heal} SANJEEVANI`, color: "#4ade80", life: 1.0 });
}

function handleEntityDeath(st: FortSimState, e: FortEntity, theme: WorldVisualAndCombatTheme, cb: FortCallbacks) {
  if (e.kind === "footman") {
    e.kind = "corpse";
    e.hp = 1;
    e.vx = 0;
    e.vy = 0;
    e.reviveTimer = 2.15;
    spawnImpactSparks(st, e.x, e.y - 24, DEMON_SPECIES_META[e.reviveInto].auraColor, 10);
    st.pops.push({
      x: e.x,
      y: e.y - 44,
      text: `SEAL #${e.sealOrder} STIRS...`,
      color: DEMON_SPECIES_META[e.reviveInto].auraColor,
      life: 1.3
    });
    return;
  }

  if (e.kind === "asura_general") {
    st.entities = [];
    st.phase = "room_cleared";
    st.northGateSwing = 1;
    st.shakeTimer = 0.45;
    st.shakeMag = 9;
    playArenaSfx("relic");
    cb.onBossDefeated();
    return;
  }

  if (e.kind === "horde_demon") {
    st.hordeSlain += 1;
    const col = DEMON_SPECIES_META[e.reviveInto].auraColor;
    spawnImpactSparks(st, e.x, e.y - 26, col, 8);
    st.wisps.push({ sx: e.x, sy: e.y - 24, x: e.x, y: e.y - 24, progress: 0, color: col });
    const alive = st.entities.filter((m) => m.hp > 0 && m.id !== e.id).length;
    if (alive === 0) {
      if (st.hordeBatch < st.hordeTotalBatches) {
        st.nextWaveTimer = 1.15;
      } else {
        st.phase = "room_cleared";
        st.chestOpened = true;
        st.hp = Math.min(st.maxHp, st.hp + theme.healOnClear);
        playArenaSfx("relic");
        setPlaque(st, "HORDE PURGED — LION GATE UNCHAINED!", "Walk through the glowing Upper-Left Lion Gate to advance!", "#4ade80", 4.0);
      }
    }
    return;
  }

  if (isDemonEntityKind(e.kind)) {
    const meta = DEMON_SPECIES_META[e.kind];
    if (e.sealOrder === st.expectedSeal) {
      st.expectedSeal += 1;
      st.shakeTimer = 0.2;
      st.shakeMag = 5;
      playArenaSfx("relic");
      spawnImpactSparks(st, e.x, e.y - 30, "#fde047", 14);
      st.wisps.push({ sx: e.x, sy: e.y - 28, x: e.x, y: e.y - 28, progress: 0, color: meta.auraColor });
      st.pops.push({ x: e.x, y: e.y - 54, text: `SEAL #${e.sealOrder} PURIFIED!`, color: "#fde047", life: 1.15 });

      const remaining = st.entities.filter((m) => m.id !== e.id && m.hp > 0).length;
      if (remaining === 0) {
        st.phase = "room_cleared";
        st.chestOpened = true;
        st.hp = Math.min(st.maxHp, st.hp + theme.healOnClear);
        setPlaque(st, "RELIC FORGED — LION GATE UNCHAINED!", "Walk through the glowing Upper-Left Gate to enter the next chamber!", "#fbbf24", 4.2);
      }
    } else {
      st.entities = [];
      st.phase = "horde_waves";
      st.hordeBatch = 0;
      st.hordeSlain = 0;
      st.shakeTimer = 0.35;
      st.shakeMag = 8;
      spawnDemonHordeBatch(st, 1, theme);
    }
  }
}

export function triggerKnightSlash(
  st: FortSimState,
  activeGear: GearSlotId,
  relicCount: number,
  theme: WorldVisualAndCombatTheme,
  cb: FortCallbacks
) {
  if (st.phase === "entering" || st.phase === "exiting" || st.atkCd > 0) return;
  st.atkCd = activeGear === "khanda" ? 0.26 : 0.32;
  st.swingAnim = 1.0;

  const cosA = Math.cos(st.aimAngle);
  const sinA = Math.sin(st.aimAngle);
  if (Math.abs(cosA) > 0.22) st.flipTarget = cosA < 0 ? -1 : 1;
  st.facing = sinA < -0.68 ? "back" : "front";

  playArenaSfx("slash");
  const reach = activeGear === "khanda" ? 90 : 78;
  const baseDmg = (35 + relicCount * 7) * theme.playerDmgMult * (activeGear === "khanda" ? 1.22 : 1.0);
  st.arcs.push({ x: st.px, y: st.py - 38, angle: st.aimAngle, radius: reach, isRing: false, life: 0.22, maxLife: 0.22, color: theme.knightPlateTrim });

  st.vx += cosA * 85;
  st.vy += sinA * 85;

  let hitAny = false;
  for (const e of [...st.entities]) {
    if (e.hp <= 0 || e.kind === "corpse") continue;
    const dx = e.x - st.px;
    const dy = e.y - st.py;
    const dist = Math.hypot(dx, dy);
    if (dist <= reach + e.radius) {
      const angDiff = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - st.aimAngle), Math.cos(Math.atan2(dy, dx) - st.aimAngle)));
      if (angDiff <= 1.28 || dist < 40) {
        const ambush = !st.guardsAlerted && e.kind === "footman";
        const dmg = Math.round(baseDmg * (ambush ? 2.2 : 1.0));
        e.hp -= dmg;
        e.hitFlash = 1.0;
        e.vx += cosA * 185;
        e.vy += sinA * 185;
        st.guardsAlerted = true;
        st.suspicion = 100;
        e.posture = "chasing";
        e.alertIcon = "!";
        hitAny = true;

        playArenaSfx(ambush ? "crit" : "hit");
        spawnImpactSparks(st, e.x, e.y - 34, ambush ? "#fde047" : "#fb923c", ambush ? 12 : 7);
        st.pops.push({
          x: e.x,
          y: e.y - 54,
          text: ambush ? `AMBUSH -${dmg}!` : `-${dmg}`,
          color: ambush ? "#fde047" : "#f8fafc",
          life: 0.85
        });
        if (ambush) { st.shakeTimer = 0.18; st.shakeMag = 6; }
        if (e.hp <= 0) handleEntityDeath(st, e, theme, cb);
      }
    }
  }
  if (hitAny) {
    st.hitStop = 0.036; // Crisp katana micro hit-stop!
    if (st.shakeTimer <= 0) { st.shakeTimer = 0.11; st.shakeMag = 3.5; }
  }
}

export function triggerAstraShockwave(
  st: FortSimState,
  relicCount: number,
  theme: WorldVisualAndCombatTheme,
  cb: FortCallbacks
) {
  if (st.shockCd > 0 || st.stamina < 30) return;
  st.shockCd = 3.0;
  st.stamina = Math.max(0, st.stamina - 30);
  st.swingAnim = 1.0;
  st.shakeTimer = 0.24;
  st.shakeMag = 6.5;
  playArenaSfx("boss");

  const radius = 152;
  const dmg = Math.round((48 + relicCount * 9) * theme.playerDmgMult);
  st.arcs.push({ x: st.px, y: st.py - 24, angle: 0, radius, isRing: true, life: 0.34, maxLife: 0.34, color: "#38bdf8" });
  spawnImpactSparks(st, st.px, st.py - 24, "#38bdf8", 16);

  for (const e of [...st.entities]) {
    if (e.hp <= 0 || e.kind === "corpse") continue;
    const d = Math.hypot(e.x - st.px, e.y - st.py);
    if (d <= radius + e.radius) {
      const ang = Math.atan2(e.y - st.py, e.x - st.px);
      e.hp -= dmg;
      e.hitFlash = 1.0;
      e.vx += Math.cos(ang) * 290;
      e.vy += Math.sin(ang) * 290;
      st.guardsAlerted = true;
      e.posture = "chasing";
      st.pops.push({ x: e.x, y: e.y - 56, text: `ASTRA -${dmg}`, color: "#38bdf8", life: 0.95 });
      if (e.hp <= 0) handleEntityDeath(st, e, theme, cb);
    }
  }
}

/**
 * Isometric Courtyard Polygon Clamp: prevents walking onto angled castle walls/battlements!
 */
function clampIsometricCourtyard(x: number, y: number, r: number): { x: number; y: number } {
  let nx = Math.max(COURT_LEFT + r, Math.min(COURT_RIGHT - r, x));
  let ny = Math.max(COURT_TOP + r, Math.min(COURT_BOT - r, y));

  // Angled upper-left & upper-right sandstone fort walls matching fort_courtyard.jpg
  const minTopLeftY = 298 - (nx - 112) * 0.46 + r * 0.5;
  if (ny < minTopLeftY) ny = minTopLeftY;

  const minTopRightY = 154 + Math.max(0, nx - 560) * 0.40 + r * 0.5;
  if (ny < minTopRightY) ny = minTopRightY;

  for (const ob of FORT_OBSTACLES) {
    const dx = nx - ob.x, dy = ny - ob.y;
    const d = Math.hypot(dx, dy);
    const minD = r + ob.r;
    if (d > 0.001 && d < minD) {
      nx = ob.x + (dx / d) * minD;
      ny = ob.y + (dy / d) * minD;
    }
  }
  return { x: nx, y: ny };
}

export function stepFortSim(
  st: FortSimState,
  dt: number,
  mx: number,
  my: number,
  aimWorldX: number | null,
  aimWorldY: number | null,
  activeGear: GearSlotId,
  relicCount: number,
  theme: WorldVisualAndCombatTheme,
  cb: FortCallbacks
) {
  const rawDt = Math.min(0.05, Math.max(0.001, dt));
  if (st.shakeTimer > 0) st.shakeTimer = Math.max(0, st.shakeTimer - rawDt);

  // Crisp Hit-Stop freeze on heavy blade contact
  if (st.hitStop > 0) {
    st.hitStop = Math.max(0, st.hitStop - rawDt);
    return;
  }

  const safeDt = rawDt;
  const nowSec = performance.now() * 0.001;

  if (st.plaqueTimer > 0) st.plaqueTimer = Math.max(0, st.plaqueTimer - safeDt);
  if (st.atkCd > 0) st.atkCd = Math.max(0, st.atkCd - safeDt);
  if (st.shockCd > 0) st.shockCd = Math.max(0, st.shockCd - safeDt);
  if (st.dashCd > 0) st.dashCd = Math.max(0, st.dashCd - safeDt);
  if (st.herbCd > 0) st.herbCd = Math.max(0, st.herbCd - safeDt);
  if (st.invuln > 0) st.invuln = Math.max(0, st.invuln - safeDt);
  if (st.runeCd > 0) st.runeCd = Math.max(0, st.runeCd - safeDt);
  if (st.swingAnim > 0) st.swingAnim = Math.max(0, st.swingAnim - safeDt * 4.1);
  if (st.bossShockwaveR > 0) {
    st.bossShockwaveR += safeDt * 350;
    if (st.bossShockwaveR > 195) st.bossShockwaveR = 0;
  }
  st.stamina = Math.min(100, st.stamina + safeDt * 24);

  if (aimWorldX !== null && aimWorldY !== null) {
    st.aimAngle = Math.atan2(aimWorldY - (st.py - 32), aimWorldX - st.px);
  } else if (Math.hypot(mx, my) > 0.1) {
    st.aimAngle = Math.atan2(my, mx);
  }

  // Smooth horizontal turn interpolation (eliminates rapid left/right snapping!)
  st.visualFlip += (st.flipTarget - st.visualFlip) * Math.min(1, safeDt * 18);

  if (st.phase === "entering") {
    st.phaseTimer -= safeDt;
    st.vx = 0;
    st.vy = -88;
    st.py += st.vy * safeDt;
    st.walkCycle += safeDt * 10;
    st.facing = "back";
    if (st.phaseTimer <= 0) {
      st.phase = st.room === 5 || st.room === 9 ? "sanctum_seals" : "guard_patrol";
    }
    return;
  }

  const gearSpeed = activeGear === "helm" ? 1.14 : activeGear === "kavacha" ? 0.94 : 1.0;
  const maxSpd = 184 * theme.playerSpeedMult * gearSpeed;
  if (st.dashTimer > 0) {
    st.dashTimer = Math.max(0, st.dashTimer - safeDt);
    st.vx = st.dashDx * 425;
    st.vy = st.dashDy * 425;
  } else {
    const accel = Math.hypot(mx, my) > 0.05 ? 15.5 : 12.5;
    st.vx += (mx * maxSpd - st.vx) * Math.min(1, accel * safeDt);
    st.vy += (my * maxSpd - st.vy) * Math.min(1, accel * safeDt);
  }

  const pNext = clampIsometricCourtyard(st.px + st.vx * safeDt, st.py + st.vy * safeDt, 18);
  st.px = pNext.x;
  st.py = pNext.y;

  const curSpd = Math.hypot(st.vx, st.vy);
  if (curSpd > 16) {
    st.walkCycle += curSpd * safeDt * 0.068;
    // Hysteresis deadzone so Knight NEVER flickers between poses/directions!
    if (st.swingAnim <= 0.1) {
      if (st.vx < -30) st.flipTarget = -1;
      else if (st.vx > 30) st.flipTarget = 1;

      if (st.vy < -55 && Math.abs(st.vx) < 95) st.facing = "back";
      else if (st.vy > -18 || Math.abs(st.vx) > 115) st.facing = "front";
    }
    st.dustCd -= safeDt;
    if (st.dustCd <= 0) {
      st.dustCd = 0.15;
      st.dust.push({
        x: st.px + (Math.random() - 0.5) * 10,
        y: st.py + 3,
        vx: -st.vx * 0.12,
        vy: -12,
        r: 3.5 + Math.random() * 2.5,
        life: 0.28,
        color: "rgba(214, 180, 142, 0.55)"
      });
    }
  } else if (st.swingAnim <= 0.1 && aimWorldX !== null) {
    // Subtle cursor look-turn only with wide 36px deadzone
    if (aimWorldX < st.px - 36) st.flipTarget = -1;
    else if (aimWorldX > st.px + 36) st.flipTarget = 1;
  }

  if (st.phase === "horde_waves" && st.nextWaveTimer > 0) {
    st.nextWaveTimer -= safeDt;
    if (st.nextWaveTimer <= 0 && st.hordeBatch < st.hordeTotalBatches) {
      spawnDemonHordeBatch(st, st.hordeBatch + 1, theme);
    }
  }

  if ((st.room === 5 || st.room === 9) && st.phase === "sanctum_seals" && st.runeCd <= 0) {
    let stepped: RuneName | null = null;
    for (const pad of SANCTUM_SEAL_PADS) {
      if (Math.hypot(st.px - pad.x, st.py - pad.y) < 34) { stepped = pad.rune; break; }
    }
    if (!stepped) {
      st.hoverRune = null; st.hoverRuneCharge = 0; st.runeLock = null;
    } else if (stepped !== st.runeLock) {
      if (st.hoverRune === stepped) {
        st.hoverRuneCharge += safeDt / 0.45;
        if (st.hoverRuneCharge >= 1) {
          st.runeLock = stepped; st.hoverRuneCharge = 0; st.runeCd = 0.55;
          playArenaSfx("rune");
          cb.onStepRune(stepped);
        }
      } else {
        st.hoverRune = stepped; st.hoverRuneCharge = 0.05;
      }
    }
  }

  if (!st.guardsAlerted && st.phase === "guard_patrol") {
    let minGuardDist = 9999;
    for (const e of st.entities) {
      if (e.kind === "footman" && e.hp > 0) {
        const d = Math.hypot(e.x - st.px, e.y - st.py);
        if (d < minGuardDist) minGuardDist = d;
        e.alertIcon = d < 220 ? "?" : "";
      }
    }
    if (minGuardDist < 205) {
      st.suspicion = Math.min(100, st.suspicion + safeDt * (minGuardDist < 125 ? 70 : 35));
      if (st.suspicion >= 100) {
        st.guardsAlerted = true;
        st.phase = "guard_combat";
        for (const g of st.entities) { g.posture = "chasing"; g.alertIcon = "!"; }
        setPlaque(st, "GUARDS ALERTED!", "Slay them—then purify their reviving Demon Spirits in Seal Order!", "#f59e0b", 2.6);
      }
    } else {
      st.suspicion = Math.max(0, st.suspicion - safeDt * 18);
    }
  }

  // Smooth Boids Separation
  for (let i = 0; i < st.entities.length; i++) {
    const a = st.entities[i];
    if (a.hp <= 0 || a.kind === "corpse") continue;
    for (let j = i + 1; j < st.entities.length; j++) {
      const b = st.entities[j];
      if (b.hp <= 0 || b.kind === "corpse") continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minSep = a.radius + b.radius + 12;
      if (dist > 0.01 && dist < minSep) {
        const push = ((minSep - dist) / minSep) * 200 * safeDt;
        const ux = dx / dist, uy = dy / dist;
        a.x -= ux * push; a.y -= uy * push;
        b.x += ux * push; b.y += uy * push;
      }
    }
  }

  for (const e of st.entities) {
    if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - safeDt * 5.0);
    if (e.swingAnim > 0) e.swingAnim = Math.max(0, e.swingAnim - safeDt * 3.8);
    e.visualFlip += (e.flipTarget - e.visualFlip) * Math.min(1, safeDt * 14);

    if (e.kind === "corpse") {
      e.reviveTimer -= safeDt;
      if (e.reviveTimer <= 0) {
        const sp = e.reviveInto;
        const meta = DEMON_SPECIES_META[sp];
        e.kind = sp;
        e.title = meta.name;
        e.maxHp = Math.round(meta.hp * (theme.isOppositeWorld ? 1.25 : 1.0));
        e.hp = e.maxHp;
        e.speed = meta.speed * (theme.isOppositeWorld ? 1.08 : 1.0);
        e.dmg = Math.round(meta.dmg * theme.difficultyMult);
        e.radius = meta.radius;
        e.posture = "chasing";
        e.atkCd = 0.85;
        st.phase = "ritual_purify";
        st.shakeTimer = 0.16;
        st.shakeMag = 4;
        playArenaSfx("boss");
        spawnImpactSparks(st, e.x, e.y - 34, meta.auraColor, 14);
        st.pops.push({ x: e.x, y: e.y - 58, text: `${meta.name.toUpperCase()}!`, color: meta.auraColor, life: 1.25 });
      }
      continue;
    }

    if (e.hp <= 0) continue;
    if (e.posture !== "chasing") { e.stride += safeDt * 1.4; continue; }

    const toPx = st.px - e.x;
    const toPy = st.py - e.y;
    const dist = Math.hypot(toPx, toPy);
    const baseAng = Math.atan2(toPy, toPx);
    const weave = dist > 68 ? Math.sin(nowSec * 2.1 + e.id * 1.7) * 0.38 : 0;
    const moveAng = baseAng + weave;

    e.aimAngle = baseAng;
    // Clean hysteresis on enemy flip so enemies NEVER jitter left/right!
    if (toPx < -24) e.flipTarget = -1;
    else if (toPx > 24) e.flipTarget = 1;
    e.facing = toPy < -58 && Math.abs(toPx) < 75 ? "back" : "front";

    const desiredSpd = dist > e.radius + 26 ? e.speed : 0;
    e.vx += (Math.cos(moveAng) * desiredSpd - e.vx) * Math.min(1, 8.5 * safeDt);
    e.vy += (Math.sin(moveAng) * desiredSpd - e.vy) * Math.min(1, 8.5 * safeDt);

    const eNext = clampIsometricCourtyard(e.x + e.vx * safeDt, e.y + e.vy * safeDt, e.radius);
    e.x = eNext.x;
    e.y = eNext.y;
    e.stride += Math.hypot(e.vx, e.vy) * safeDt * 0.068;

    e.atkCd -= safeDt;
    if (e.kind === "asura_general" && e.windup > 0) {
      e.windup -= safeDt;
      if (e.windup <= 0) {
        e.swingAnim = 1.0;
        st.bossShockwaveR = 24;
        st.shakeTimer = 0.28;
        st.shakeMag = 7.5;
        playArenaSfx("boss");
        if (Math.hypot(st.px - e.x, st.py - e.y) < 118 && st.invuln <= 0) {
          const mitigated = Math.round(e.dmg * 1.25 * theme.playerArmorMult * (activeGear === "kavacha" ? 0.78 : 1.0));
          st.hp -= mitigated;
          st.invuln = 0.65;
          st.pops.push({ x: st.px, y: st.py - 58, text: `GADA SLAM -${mitigated}`, color: "#ef4444", life: 1.0 });
          if (st.hp <= 0) { st.hp = 0; cb.onPlayerDefeated(); return; }
        }
      }
      continue;
    }

    if (dist <= e.radius + 36 && e.atkCd <= 0) {
      if (e.kind === "asura_general") {
        e.windup = 0.68;
        e.atkCd = 2.0;
      } else {
        e.atkCd = 1.15;
        e.swingAnim = 1.0;
        if (st.invuln <= 0) {
          const dhalBlock = activeGear === "dhal" ? 0.72 : 1.0;
          const plateMult = activeGear === "kavacha" ? 0.80 : 1.0;
          const dmg = Math.max(3, Math.round(e.dmg * theme.playerArmorMult * dhalBlock * plateMult));
          st.hp -= dmg;
          st.invuln = 0.48;
          st.shakeTimer = 0.14;
          st.shakeMag = 4;
          playArenaSfx("hit");
          spawnImpactSparks(st, st.px, st.py - 32, "#fb7185", 8);
          st.pops.push({ x: st.px, y: st.py - 52, text: `-${dmg}`, color: "#fb7185", life: 0.85 });
          if (st.hp <= 0) { st.hp = 0; cb.onPlayerDefeated(); return; }
        }
      }
    }
  }

  for (const w of st.wisps) {
    w.progress = Math.min(1, w.progress + safeDt * 1.9);
    w.x = w.sx + (st.px - w.sx) * w.progress;
    w.y = w.sy + (st.py - 34 - w.sy) * w.progress;
  }
  st.wisps = st.wisps.filter((w) => w.progress < 1);
  st.arcs = st.arcs.filter((a) => { a.life -= safeDt; return a.life > 0; });
  st.pops = st.pops.filter((p) => { p.y -= safeDt * 30; p.life -= safeDt; return p.life > 0; });
  st.dust = st.dust.filter((d) => {
    d.x += d.vx * safeDt;
    d.y += d.vy * safeDt;
    d.life -= safeDt;
    return d.life > 0;
  });

  if (st.phase === "room_cleared" && st.room !== 5 && st.room !== 9) {
    if (Math.hypot(st.px - EXIT_ARCH.x, st.py - EXIT_ARCH.y) < 62) {
      st.phase = "exiting";
      cb.onExitGate();
    }
  }
}