export type CameraMode = "angled_34" | "gta_90";
export type TileRune = "Sun" | "Moon" | "Fire" | "Water" | "Wind" | "Void";
export type TaskKind = "traps" | "braziers" | "totems" | "hold_zone";
export type MonsterKind = "stalker" | "raider" | "juggernaut" | "boss";
export interface Vec2 { x: number; y: number; }
export interface FieldProp { id: number; kind: TaskKind; x: number; y: number; done: boolean; progress: number; }
export interface ArenaEnemy { id: number; kind: MonsterKind; name: string; x: number; y: number; vx: number; vy: number; angle: number; hp: number; maxHp: number; radius: number; speed: number; dmg: number; color: string; hitFlash: number; stunTimer: number; atkCd: number; windup: number; }
export const ARENA_W = 840;
export const ARENA_H = 500;
export const RUNE_RING: Array<{ rune: TileRune; x: number; y: number; color: string }> = [
  { rune: "Sun", x: 420, y: 115, color: "#f59e0b" },
  { rune: "Fire", x: 575, y: 195, color: "#ef4444" },
  { rune: "Wind", x: 575, y: 335, color: "#a3e635" },
  { rune: "Moon", x: 420, y: 405, color: "#38bdf8" },
  { rune: "Water", x: 265, y: 335, color: "#0ea5e9" },
  { rune: "Void", x: 265, y: 195, color: "#c084fc" }
];
export const PILLARS: Vec2[] = [{ x: 185, y: 145 }, { x: 655, y: 145 }, { x: 185, y: 355 }, { x: 655, y: 355 }];
