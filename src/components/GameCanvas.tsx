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
import { playArenaSfx } from "@/lib/arenaSfx";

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

interface InteractiveNode {
  id: number;
  kind: "brazier" | "wootz_ore" | "soma_herb" | "supply_crate" | "clue_scroll";
  label: string;
  x: number;
  y: number;
  active: boolean;
  hp: number;
}

interface ChakramProj {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bounces: number;
  life: number;
}

interface FlameTurret {
  x: number;
  y: number;
  cd: number;
  life: number;
}

export function GameCanvas(p: GameCanvasProps) {
  const cvsRef = useRef<HTMLCanvasElement | null>(null);
  const stRef = useRef<FortSimState | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const mouseWorldRef = useRef<{ x: number | null; y: number | null }>({ x: null, y: null });
  const camRef = useRef<{ x: number; y: number; zoom: number }>({ x: FORT_W * 0.5, y: FORT_H * 0.5, zoom: 1 });
  const localRunesRef = useRef<string[]>([]);

  // Westland Survival + Jasoos Interactive State
  const nodesRef = useRef<InteractiveNode[]>([]);
  const chakramsRef = useRef<ChakramProj[]>([]);
  const turretsRef = useRef<FlameTurret[]>([]);
  const survivalRef = useRef({
    steel: 3,
    wood: 3,
    rawHerbs: 2,
    clues: 0,
    weaponTier: 1,
    boons: [] as string[],
    killStreak: 0
  });

  const [hudSnap, setHudSnap] = useState({
    hp: 155,
    maxHp: 155,
    stamina: 100,
    herbs: 3,
    suspicion: 0,
    braziersLit: 0,
    steel: 3,
    wood: 3,
    rawHerbs: 2,
    clues: 0,
    weaponTier: 1,
    boons: [] as string[],
    sealInfo: "",
    nearbyPrompt: ""
  });
  const [boonModal, setBoonModal] = useState<boolean>(false);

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
    chakramsRef.current = [];
    turretsRef.current = [];
    nodesRef.current = [
      { id: 1, kind: "brazier", label: "West Sacred Brazier", x: 310, y: 245, active: false, hp: 1 },
      { id: 2, kind: "brazier", label: "East Sacred Brazier", x: 735, y: 245, active: false, hp: 1 },
      { id: 3, kind: "brazier", label: "South Gate Brazier", x: 430, y: 445, active: false, hp: 1 },
      { id: 4, kind: "wootz_ore", label: "Wootz Meteoric Ore", x: 215, y: 365, active: false, hp: 2 },
      { id: 5, kind: "wootz_ore", label: "Wootz Meteoric Ore", x: 825, y: 380, active: false, hp: 2 },
      { id: 6, kind: "soma_herb", label: "Sanjeevani Lotus Shrub", x: 265, y: 465, active: false, hp: 1 },
      { id: 7, kind: "supply_crate", label: "Rajput Armory Crate", x: 780, y: 290, active: false, hp: 1 },
      { id: 8, kind: "clue_scroll", label: "Ember Court Conspiracy Scroll", x: 520, y: 225, active: false, hp: 1 }
    ];
  }, [p.room, p.isInverted, theme]);

  useEffect(() => {
    const st = stRef.current;
    if (st && p.bossSummoned && st.phase !== "boss_duel" && st.phase !== "room_cleared") {
      summonAsuraGeneral(st, theme);
    }
  }, [p.bossSummoned, theme]);

  const interactNearestNode = () => {
    const st = stRef.current;
    if (!st) return;
    for (const n of nodesRef.current) {
      if (n.active) continue;
      const dist = Math.hypot(st.px - n.x, st.py - n.y);
      if (dist <= 78) {
        n.active = true;
        playArenaSfx("relic");
        if (n.kind === "brazier") {
          st.hp = Math.min(st.maxHp, st.hp + 25);
          st.suspicion = Math.max(0, st.suspicion - 35);
          st.pops.push({ x: n.x, y: n.y - 36, text: "🔥 BRAZIER IGNITED (+25 HP & SANCTUARY)", color: "#fbbf24", life: 1.4 });
        } else if (n.kind === "wootz_ore") {
          survivalRef.current.steel += 2;
          st.pops.push({ x: n.x, y: n.y - 32, text: "⛏ +2 WOOTZ STEEL", color: "#38bdf8", life: 1.2 });
        } else if (n.kind === "soma_herb") {
          survivalRef.current.rawHerbs += 2;
          st.herbCharges += 1;
          st.pops.push({ x: n.x, y: n.y - 32, text: "🌿 +2 SOMA HERBS (+1 POULTICE)", color: "#4ade80", life: 1.2 });
        } else if (n.kind === "supply_crate") {
          survivalRef.current.wood += 2;
          survivalRef.current.steel += 1;
          st.pops.push({ x: n.x, y: n.y - 32, text: "📦 +2 SAL WOOD & +1 STEEL", color: "#fde047", life: 1.2 });
        } else if (n.kind === "clue_scroll") {
          survivalRef.current.clues = Math.min(3, survivalRef.current.clues + 1);
          st.pops.push({ x: n.x, y: n.y - 36, text: "📜 CONSPIRACY CLUE DISCOVERED!", color: "#c084fc", life: 1.5 });
          setBoonModal(true);
        }
        return;
      }
    }
  };

  const fireChakram = () => {
    const st = stRef.current;
    if (!st || st.stamina < 14) return;
    st.stamina = Math.max(0, st.stamina - 14);
    const ang = st.aimAngle;
    const bounces = survivalRef.current.boons.includes("Surya Ricochet") ? 4 : 2;
    chakramsRef.current.push({
      x: st.px + Math.cos(ang) * 24,
      y: st.py - 24 + Math.sin(ang) * 24,
      vx: Math.cos(ang) * 440,
      vy: Math.sin(ang) * 440,
      bounces,
      life: 1.6
    });
    playArenaSfx("hit");
    st.pops.push({ x: st.px, y: st.py - 56, text: "☸ SURYASTRA CHAKRAM!", color: "#fde047", life: 0.7 });
  };

  const craftPoultice = () => {
    const st = stRef.current;
    if (!st || survivalRef.current.rawHerbs < 2) return;
    survivalRef.current.rawHerbs -= 2;
    st.herbCharges += 1;
    st.hp = Math.min(st.maxHp, st.hp + 35);
    playArenaSfx("relic");
    st.pops.push({ x: st.px, y: st.py - 58, text: "🌿 CRAFTED POULTICE (+35 HP)", color: "#4ade80", life: 1.2 });
  };

  const craftWeaponTemper = () => {
    const st = stRef.current;
    if (!st || survivalRef.current.steel < 2) return;
    survivalRef.current.steel -= 2;
    survivalRef.current.weaponTier += 1;
    playArenaSfx("relic");
    st.pops.push({
      x: st.px,
      y: st.py - 62,
      text: `⚒ FORGED TIER ${survivalRef.current.weaponTier} KHANDA (+25% DMG)!`,
      color: "#fbbf24",
      life: 1.5
    });
  };

  const deployAgniTurret = () => {
    const st = stRef.current;
    if (!st || survivalRef.current.wood < 2 || survivalRef.current.steel < 1) return;
    survivalRef.current.wood -= 2;
    survivalRef.current.steel -= 1;
    turretsRef.current.push({ x: st.px, y: st.py, cd: 0.2, life: 28 });
    playArenaSfx("boss");
    st.pops.push({ x: st.px, y: st.py - 58, text: "🗼 AGNI AUTO-TURRET DEPLOYED!", color: "#fb923c", life: 1.4 });
  };

  const chooseBoon = (boonName: string) => {
    if (!survivalRef.current.boons.includes(boonName)) {
      survivalRef.current.boons = [...survivalRef.current.boons, boonName];
    }
    const st = stRef.current;
    if (st) {
      st.hp = Math.min(st.maxHp, st.hp + 40);
      st.pops.push({ x: st.px, y: st.py - 64, text: `✨ BOON UNLOCKED: ${boonName.toUpperCase()}`, color: "#c084fc", life: 1.6 });
    }
    setBoonModal(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      keysRef.current[e.code] = true;
      const cur = cbRef.current;
      const st = stRef.current;
      if (!st || cur.paused || boonModal) return;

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
        triggerKnightSlash(st, cur.activeGear, cur.relicCount + (survivalRef.current.weaponTier - 1) * 2, theme, callbacks);
        interactNearestNode();
      } else if (e.code === "KeyQ" && !e.repeat) {
        triggerAstraShockwave(st, cur.relicCount + survivalRef.current.weaponTier, theme, callbacks);
      } else if (e.code === "KeyE" && !e.repeat) {
        triggerSanjeevaniHerb(st);
      } else if (e.code === "KeyF" && !e.repeat) {
        interactNearestNode();
      } else if (e.code === "KeyR" && !e.repeat) {
        fireChakram();
      } else if (e.code === "KeyZ" && !e.repeat) {
        craftPoultice();
      } else if (e.code === "KeyX" && !e.repeat) {
        craftWeaponTemper();
      } else if (e.code === "KeyC" && !e.repeat) {
        deployAgniTurret();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [theme, boonModal]);

  useEffect(() => {
    let raf = 0;
    let lastMs = performance.now();
    let hudTick = 0;

    const loop = (nowMs: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) * 0.001));
      lastMs = nowMs;
      const nowSec = nowMs * 0.001;

      const st = stRef.current;
      const cvs = cvsRef.current;
      const ctx = cvs?.getContext("2d");
      const cur = cbRef.current;

      if (st && cvs && ctx) {
        if (!cur.paused && !boonModal) {
          const { mx, my, label } = read8WayKeys(keysRef.current);
          st.dir8Label = label;
          stepFortSim(
            st,
            dt,
            mx,
            my,
            mouseWorldRef.current.x,
            mouseWorldRef.current.y,
            cur.activeGear,
            cur.relicCount + (survivalRef.current.weaponTier - 1) * 2,
            theme,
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

          // Step Ignited Braziers (Sanctuary Healing + Demon Burn)
          for (const n of nodesRef.current) {
            if (n.kind === "brazier" && n.active) {
              if (Math.hypot(st.px - n.x, st.py - n.y) < 110) {
                st.hp = Math.min(st.maxHp, st.hp + dt * 4.5);
              }
              for (const e of st.entities) {
                if (e.hp > 0 && e.kind !== "corpse" && Math.hypot(e.x - n.x, e.y - n.y) < 95) {
                  e.hp = Math.max(1, e.hp - dt * 9);
                }
              }
            }
          }

          // Step Player-Deployed Agni Turrets
          for (const t of turretsRef.current) {
            t.life -= dt;
            t.cd -= dt;
            if (t.cd <= 0) {
              const target = st.entities.find((e) => e.hp > 0 && e.kind !== "corpse" && Math.hypot(e.x - t.x, e.y - t.y) < 280);
              if (target) {
                t.cd = 0.85;
                const ang = Math.atan2(target.y - t.y, target.x - t.x);
                chakramsRef.current.push({
                  x: t.x,
                  y: t.y - 18,
                  vx: Math.cos(ang) * 410,
                  vy: Math.sin(ang) * 410,
                  bounces: 1,
                  life: 0.9
                });
              }
            }
          }
          turretsRef.current = turretsRef.current.filter((t) => t.life > 0);

          // Step Flying Suryastra Chakrams
          for (const ch of chakramsRef.current) {
            ch.x += ch.vx * dt;
            ch.y += ch.vy * dt;
            ch.life -= dt;
            for (const e of st.entities) {
              if (e.hp > 0 && e.kind !== "corpse" && Math.hypot(e.x - ch.x, (e.y - 28) - ch.y) < e.radius + 22) {
                const dmg = Math.round((28 + survivalRef.current.weaponTier * 12) * (survivalRef.current.boons.includes("Surya Ricochet") ? 1.35 : 1));
                e.hp = Math.max(1, e.hp - dmg);
                e.hitFlash = 1;
                st.pops.push({ x: e.x, y: e.y - 54, text: `☸ -${dmg}`, color: "#fde047", life: 0.65 });
                if (survivalRef.current.boons.includes("Rudra Lifesteal")) {
                  st.hp = Math.min(st.maxHp, st.hp + 5);
                }
                if (ch.bounces > 0) {
                  ch.bounces -= 1;
                  ch.vx = -ch.vx + (Math.random() - 0.5) * 180;
                  ch.vy = -ch.vy + (Math.random() - 0.5) * 180;
                } else {
                  ch.life = 0;
                }
                break;
              }
            }
          }
          chakramsRef.current = chakramsRef.current.filter((c) => c.life > 0);
        }

        const targetZoom = cur.cameraMode === "warrior_pov" ? 1.42 : 1.0;
        camRef.current.zoom += (targetZoom - camRef.current.zoom) * Math.min(1, dt * 8.0);
        const z = camRef.current.zoom;
        const halfW = (FORT_W * 0.5) / z;
        const halfH = (FORT_H * 0.5) / z;
        const targetX = z > 1.02 ? Math.max(halfW, Math.min(FORT_W - halfW, st.px)) : FORT_W * 0.5;
        const targetY = z > 1.02 ? Math.max(halfH, Math.min(FORT_H - halfH, st.py - 20)) : FORT_H * 0.5;
        camRef.current.x += (targetX - camRef.current.x) * Math.min(1, dt * 8.0);
        camRef.current.y += (targetY - camRef.current.y) * Math.min(1, dt * 8.0);

        ctx.save();
        ctx.clearRect(0, 0, FORT_W, FORT_H);
        const sx = st.shakeTimer > 0 ? (Math.random() - 0.5) * st.shakeMag * 2 : 0;
        const sy = st.shakeTimer > 0 ? (Math.random() - 0.5) * st.shakeMag * 2 : 0;
        ctx.translate(FORT_W * 0.5 + sx, FORT_H * 0.5 + sy);
        ctx.scale(z, z);
        ctx.translate(-camRef.current.x, -camRef.current.y);

        drawPaintedIsometricFort(
          ctx,
          st,
          theme,
          cur.relicCount,
          cur.activeGear,
          localRunesRef.current,
          nowSec
        );

        // Draw Interactive Braziers, Resource Nodes, & Clues on the Courtyard
        for (const n of nodesRef.current) {
          ctx.save();
          if (n.kind === "brazier") {
            if (n.active) {
              ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
              ctx.fillStyle = "rgba(251, 191, 36, 0.08)";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(n.x, n.y + 4, 95, 48, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
            ctx.fillStyle = n.active ? "#f59e0b" : "#44403c";
            ctx.strokeStyle = n.active ? "#fef08a" : "#a8a29e";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(n.x, n.y, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = n.active ? "#fef08a" : "#fde68a";
            ctx.font = "bold 9.5px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(n.active ? "🔥 SANCTUARY LIT" : "🔥 [F] IGNITE", n.x, n.y - 20);
          } else if (!n.active) {
            const badgeColor =
              n.kind === "wootz_ore" ? "#38bdf8" :
              n.kind === "soma_herb" ? "#4ade80" :
              n.kind === "supply_crate" ? "#fbbf24" : "#c084fc";
            ctx.fillStyle = "rgba(15, 23, 42, 0.90)";
            ctx.strokeStyle = badgeColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(n.x, n.y, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = badgeColor;
            ctx.font = "bold 9px sans-serif";
            ctx.textAlign = "center";
            const icon =
              n.kind === "wootz_ore" ? "⛏ [F] ORE" :
              n.kind === "soma_herb" ? "🌿 [F] HERB" :
              n.kind === "supply_crate" ? "📦 [F] CRATE" : "📜 [F] CLUE";
            ctx.fillText(icon, n.x, n.y - 18);
          }
          ctx.restore();
        }

        // Draw Deployed Agni Auto-Turret Totems
        for (const t of turretsRef.current) {
          ctx.save();
          ctx.fillStyle = "#7c2d12";
          ctx.strokeStyle = "#fb923c";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fed7aa";
          ctx.font = "bold 9px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`🗼 AGNI (${Math.ceil(t.life)}s)`, t.x, t.y - 20);
          ctx.restore();
        }

        // Draw Spinning Suryastra Chakrams
        for (const ch of chakramsRef.current) {
          ctx.save();
          ctx.translate(ch.x, ch.y);
          ctx.rotate(nowSec * 18);
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 11, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.restore();

        // Draw Top-Left Live Tactical Radar Minimap
        ctx.save();
        const mapX = 14, mapY = 14, mapW = 132, mapH = 76;
        ctx.fillStyle = "rgba(9, 11, 18, 0.86)";
        ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(mapX, mapY, mapW, mapH, 8);
        ctx.fill();
        ctx.stroke();
        // Player dot on radar
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(mapX + (st.px / FORT_W) * mapW, mapY + (st.py / FORT_H) * mapH, 3.5, 0, Math.PI * 2);
        ctx.fill();
        // Enemy dots on radar
        for (const e of st.entities) {
          if (e.hp <= 0 || e.kind === "corpse") continue;
          ctx.fillStyle = e.kind === "asura_general" ? "#ef4444" : "#f59e0b";
          ctx.beginPath();
          ctx.arc(mapX + (e.x / FORT_W) * mapW, mapY + (e.y / FORT_H) * mapH, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#fde68a";
        ctx.font = "bold 8.5px sans-serif";
        ctx.fillText(`RADAR • TIER ${survivalRef.current.weaponTier}`, mapX + 8, mapY + 11);
        ctx.restore();

        hudTick += dt;
        if (hudTick > 0.1) {
          hudTick = 0;
          const litCount = nodesRef.current.filter((n) => n.kind === "brazier" && n.active).length;
          const nearNode = nodesRef.current.find((n) => !n.active && Math.hypot(st.px - n.x, st.py - n.y) <= 78);
          setHudSnap({
            hp: Math.round(st.hp),
            maxHp: Math.round(st.maxHp),
            stamina: Math.round(st.stamina),
            herbs: st.herbCharges,
            suspicion: Math.round(st.suspicion),
            braziersLit: litCount,
            steel: survivalRef.current.steel,
            wood: survivalRef.current.wood,
            rawHerbs: survivalRef.current.rawHerbs,
            clues: survivalRef.current.clues,
            weaponTier: survivalRef.current.weaponTier,
            boons: survivalRef.current.boons,
            sealInfo:
              st.room === 5 || st.room === 9
                ? "Step 3 Sanctum Seals (0.45s charge)"
                : `Purify Seal #${Math.min(st.expectedSeal, st.totalSeals)} (${st.sealOrderText})`,
            nearbyPrompt: nearNode ? `Press [F] to interact with ${nearNode.label}` : ""
          });
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [theme, boonModal]);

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
    <div className="flex w-full max-w-[1280px] mx-auto items-stretch gap-3 select-none px-1">
      {/* Left/Center Main Interactive 60fps Isometric Arena */}
      <div className="relative flex-1">
        <canvas
          ref={cvsRef}
          width={FORT_W}
          height={FORT_H}
          onContextMenu={(e) => {
            e.preventDefault();
            fireChakram();
          }}
          onMouseMove={(e) => {
            mouseWorldRef.current = toWorldCoords(e.clientX, e.clientY);
          }}
          onMouseDown={(e) => {
            if (p.paused || boonModal || !stRef.current) return;
            const w = toWorldCoords(e.clientX, e.clientY);
            mouseWorldRef.current = w;
            stRef.current.aimAngle = Math.atan2(w.y - (stRef.current.py - 32), w.x - stRef.current.px);
            if (e.button === 2) {
              fireChakram();
              return;
            }
            triggerKnightSlash(
              stRef.current,
              p.activeGear,
              p.relicCount + (survivalRef.current.weaponTier - 1) * 2,
              theme,
              {
                onStepRune: (r: RuneName) => {
                  if (!localRunesRef.current.includes(r)) localRunesRef.current = [...localRunesRef.current, r];
                  p.onStepRune(r);
                },
                onBossDefeated: p.onBossDefeated,
                onPlayerDefeated: p.onPlayerDefeated,
                onExitGate: p.onExitGate
              }
            );
            interactNearestNode();
          }}
          className="w-full h-auto rounded-2xl border border-amber-500/40 shadow-[0_0_40px_rgba(0,0,0,0.85)] cursor-crosshair bg-zinc-950"
        />

        {/* Interactive Contextual Prompt Banner */}
        {hudSnap.nearbyPrompt ? (
          <button
            type="button"
            onClick={interactNearestNode}
            className="absolute top-14 left-1/2 -translate-x-1/2 rounded-full border border-amber-300 bg-amber-500/95 px-4 py-1 text-xs font-black text-stone-950 shadow-xl animate-bounce"
          >
            ⚡ {hudSnap.nearbyPrompt}
          </button>
        ) : null}

        {/* Bottom Westland Survival Quick-Craft & Combat Action Bar */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-amber-500/35 bg-zinc-950/90 backdrop-blur-md px-3 py-1.5 text-xs shadow-lg">
            <span className="font-bold text-rose-400">♥ {hudSnap.hp}/{hudSnap.maxHp}</span>
            <span className="font-bold text-sky-400">⚡ {hudSnap.stamina}%</span>
            <button
              type="button"
              onClick={() => stRef.current && triggerSanjeevaniHerb(stRef.current)}
              className="rounded bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 font-bold text-emerald-300 hover:bg-emerald-900"
            >
              🌿 [E] Heal ({hudSnap.herbs})
            </button>
            <button
              type="button"
              onClick={fireChakram}
              className="rounded bg-amber-950/80 border border-amber-500/40 px-2 py-0.5 font-bold text-amber-200 hover:bg-amber-900"
            >
              ☸ [R] Chakram
            </button>
          </div>

          {/* Westland Survival Field Crafting Buttons */}
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-xl border border-stone-700/80 bg-zinc-950/90 backdrop-blur-md px-2.5 py-1 text-[11px] shadow-lg">
            <button
              type="button"
              onClick={craftPoultice}
              disabled={hudSnap.rawHerbs < 2}
              className="rounded border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 font-bold text-emerald-200 disabled:opacity-40 hover:bg-emerald-900/70"
            >
              [Z] Brew Poultice (2🌿)
            </button>
            <button
              type="button"
              onClick={craftWeaponTemper}
              disabled={hudSnap.steel < 2}
              className="rounded border border-sky-500/40 bg-sky-950/60 px-2 py-0.5 font-bold text-sky-200 disabled:opacity-40 hover:bg-sky-900/70"
            >
              [X] Forge Blade T{hudSnap.weaponTier + 1} (2⛏)
            </button>
            <button
              type="button"
              onClick={deployAgniTurret}
              disabled={hudSnap.wood < 2 || hudSnap.steel < 1}
              className="rounded border border-orange-500/40 bg-orange-950/60 px-2 py-0.5 font-bold text-orange-200 disabled:opacity-40 hover:bg-orange-900/70"
            >
              [C] Build Turret (2📦1⛏)
            </button>
          </div>
        </div>

        {/* Roguelike Deva Boon Draft Modal when Clue Scroll is Discovered */}
        {boonModal ? (
          <div className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg rounded-2xl border border-amber-400/50 bg-stone-900 p-5 text-center shadow-2xl">
              <div className="text-xs font-bold uppercase tracking-widest text-purple-300">
                Ember Court Conspiracy Scroll Deciphered
              </div>
              <h3 className="mt-1 text-lg font-black text-amber-300">
                CHOOSE A VEDIC BOON OF THE DEVAS
              </h3>
              <p className="mt-1 text-xs text-stone-300">
                Each scroll reveals the traitor General&apos;s seal ritual and grants a permanent combat evolution:
              </p>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left">
                <button
                  type="button"
                  onClick={() => chooseBoon("Surya Ricochet")}
                  className="rounded-xl border border-amber-500/40 bg-stone-950 p-3 hover:border-amber-300 transition"
                >
                  <div className="font-black text-amber-300 text-xs">☀ Surya Ricochet</div>
                  <div className="mt-1 text-[11px] text-stone-300">
                    Suryastra Chakram [R] bounces 4x and deals +35% solar burn damage.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => chooseBoon("Rudra Lifesteal")}
                  className="rounded-xl border border-rose-500/40 bg-stone-950 p-3 hover:border-rose-300 transition"
                >
                  <div className="font-black text-rose-300 text-xs">🩸 Rudra Lifesteal</div>
                  <div className="mt-1 text-[11px] text-stone-300">
                    Chakram & Khanda strikes siphon +5 HP vitality on impact.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => chooseBoon("Kubera Harvest")}
                  className="rounded-xl border border-emerald-500/40 bg-stone-950 p-3 hover:border-emerald-300 transition"
                >
                  <div className="font-black text-emerald-300 text-xs">💎 Kubera Harvest</div>
                  <div className="mt-1 text-[11px] text-stone-300">
                    Instantly grants +4 Wootz Steel, +4 Sal Wood, and +2 Soma Herbs!
                  </div>
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Right-Hand "Ember Court" Tactical & Survival Inspector Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col justify-between rounded-2xl border border-amber-600/30 bg-stone-900/95 p-3.5 text-xs text-stone-200 shadow-2xl">
        <div className="space-y-3">
          <div className="border-b border-stone-800 pb-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              YOUR CHAMPION
            </div>
            <div className="text-sm font-black text-amber-100">The Oathkeeper</div>
            <div className="text-[11px] text-stone-400">
              Rajput Holy Initiate • Blade Tier {hudSnap.weaponTier}
            </div>
          </div>

          {/* Survival Backpack Resources */}
          <div className="rounded-xl border border-stone-800 bg-stone-950/80 p-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
              SURVIVAL BACKPACK ([F] Harvest)
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <div className="rounded bg-stone-900 px-2 py-1">⛏ Steel: <b className="text-sky-300">{hudSnap.steel}</b></div>
              <div className="rounded bg-stone-900 px-2 py-1">📦 Wood: <b className="text-amber-300">{hudSnap.wood}</b></div>
              <div className="rounded bg-stone-900 px-2 py-1">🌿 Herbs: <b className="text-emerald-300">{hudSnap.rawHerbs}</b></div>
              <div className="rounded bg-stone-900 px-2 py-1">📜 Clues: <b className="text-purple-300">{hudSnap.clues}/3</b></div>
            </div>
          </div>

          {/* Jasoos Stealth & Ember Court Objectives */}
          <div className="rounded-xl border border-stone-800 bg-stone-950/80 p-2.5 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              EMBER COURT OBJECTIVES
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-stone-400">Sacred Braziers Lit:</span>
              <span className="font-bold text-amber-300">{hudSnap.braziersLit} / 3</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-stone-400">Guard Suspicion:</span>
              <span className={`font-bold ${hudSnap.suspicion >= 80 ? "text-rose-400" : "text-emerald-300"}`}>
                {hudSnap.suspicion}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-stone-800 overflow-hidden">
              <div
                className={`h-full transition-all ${hudSnap.suspicion >= 80 ? "bg-rose-500" : "bg-amber-400"}`}
                style={{ width: `${Math.min(100, hudSnap.suspicion)}%` }}
              />
            </div>
            <div className="text-[11px] text-amber-200/90 pt-1">
              {hudSnap.sealInfo}
            </div>
          </div>

          {/* Active Deva Boons */}
          {hudSnap.boons.length > 0 ? (
            <div className="rounded-xl border border-purple-500/30 bg-purple-950/30 p-2">
              <div className="text-[10px] font-bold uppercase text-purple-300">Active Deva Boons</div>
              <div className="mt-1 flex flex-wrap gap-1">
                {hudSnap.boons.map((b) => (
                  <span key={b} className="rounded bg-purple-900/70 px-1.5 py-0.5 text-[10px] font-bold text-purple-100">
                    ✨ {b}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Quick Controls Guide */}
        <div className="rounded-xl border border-stone-800 bg-stone-950/90 p-2.5 text-[10px] text-stone-400 space-y-1">
          <div className="font-bold text-stone-200">INTERACTIVE CONTROLS</div>
          <div><b className="text-amber-300">[F]</b> Ignite Brazier / Mine Ore / Read Clue</div>
          <div><b className="text-amber-300">[L-Click / J]</b> Khanda Cleave (2.5x Backstab)</div>
          <div><b className="text-amber-300">[R-Click / R]</b> Throw Suryastra Chakram</div>
          <div><b className="text-amber-300">[Z / X / C]</b> Brew / Forge Blade / Build Turret</div>
          <div><b className="text-amber-300">[Space]</b> Phase-Roll • <b className="text-amber-300">[Q]</b> Astra Blast</div>
        </div>
      </aside>
    </div>
  );
}
