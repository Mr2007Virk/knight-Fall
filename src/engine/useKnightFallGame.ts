"use client";
import { useState, useEffect } from "react";
import { synthesizeRealmCards, invertPreferences, RealmCard } from "@/engine/WorldShiftEngine";
import { pickPatternForSeed, evaluateRitualStep, resolveBossVictory, RuneName } from "@/engine/ritualValidator";
import {
  PlayerProfile,
  PersistedRunState,
  loadLocalProfile,
  loadLocalRun,
  signInGuestSafe,
  signInPersonalizedGoogle,
  syncProfileAndRun
} from "@/lib/firebase";
import stockpile from "@/stockpile/betalTrials.json";

export type StageView = "hero" | "matrix" | "cards" | "cutscene" | "play" | "altar" | "end";
export type GearSlotId = "khanda" | "kavacha" | "helm" | "dhal";

export function useKnightFallGame() {
  const [view, setView] = useState<StageView>("hero");
  const [profile, setProfile] = useState<PlayerProfile>({
    uid: "local_guest",
    displayName: "Wanderer",
    isGuest: true,
    preferences: [],
    highestClear: "none"
  });
  const [draftTags, setDraftTags] = useState<string[]>([]);
  const [cards, setCards] = useState<RealmCard[]>([]);
  const [seed, setSeed] = useState(1001);
  const [run, setRun] = useState<PersistedRunState | null>(null);
  const [savedRun, setSavedRun] = useState<PersistedRunState | null>(null);
  const [flavor, setFlavor] = useState("");
  const [ritualStep, setRitualStep] = useState(0);
  const [bossOn, setBossOn] = useState(false);
  const [bossHp, setBossHp] = useState(220);
  const [voluntary, setVoluntary] = useState(false);
  const [activeGear, setActiveGear] = useState<GearSlotId>("khanda");

  useEffect(() => {
    const lp = loadLocalProfile();
    const lr = loadLocalRun();
    if (lp) {
      setProfile(lp);
      setDraftTags(lp.preferences);
    }
    if (lr && (lr.status === "active" || lr.status === "inverted_penance")) {
      setSavedRun(lr);
    }
  }, []);

  useEffect(() => {
    if (view !== "play" || !run) return;
    fetch("/api/director", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room: run.currentRoom, tags: run.activeTags, isInverted: run.isInverted })
    })
      .then((r) => r.json())
      .then((d: { flavor?: string }) => setFlavor(d.flavor || ""))
      .catch(() => {});
  }, [view, run?.currentRoom, run?.isInverted, run?.activeTags]);

  const startGuest = async () => {
    const p = await signInGuestSafe();
    const s = Math.floor(Math.random() * 900000) + 100;
    setProfile(p);
    setSeed(s);
    setCards(synthesizeRealmCards([], s));
    setView("cards");
  };

  const openMatrix = async () => {
    const p = await signInPersonalizedGoogle();
    setProfile(p);
    if (p.preferences.length > 0) setDraftTags(p.preferences);
    setView("matrix");
  };

  const confirmMatrix = () => {
    const s = Math.floor(Math.random() * 900000) + 100;
    const np = { ...profile, preferences: draftTags };
    setProfile(np);
    void syncProfileAndRun(np, run);
    setSeed(s);
    setCards(synthesizeRealmCards(draftTags, s));
    setView("cards");
  };

  const launchCard = (c: RealmCard) => {
    const pat = pickPatternForSeed(seed);
    const cardTagIds = c.primaryTags.map((t) => t.id);
    const mergedTags = c.isGuestPreset
      ? cardTagIds
      : Array.from(new Set([...draftTags, ...cardTagIds]));

    const nr: PersistedRunState = {
      runId: "run_" + seed,
      runSeed: seed,
      sigilPatternId: pat.id,
      currentRoom: 1,
      vitality: 140,
      maxVitality: 140,
      unlockedRelics: ["khanda"],
      collectedHints: [],
      dealtTrialIds: [],
      selectedTags: mergedTags,
      activeTags: mergedTags,
      isInverted: false,
      enteredPenanceViaAltar: false,
      status: "active"
    };
    setRun(nr);
    setSavedRun(nr);
    setRitualStep(0);
    setBossOn(false);
    setBossHp(stockpile.bosses.room5TrueBoss.baseHp);
    setActiveGear("khanda");
    void syncProfileAndRun(profile, nr);
    setView("play");
  };

  const resumeSaved = () => {
    if (!savedRun) return;
    setRun(savedRun);
    setRitualStep(0);
    setBossOn(false);
    setBossHp(savedRun.isInverted ? stockpile.bosses.room9AscendedBoss.baseHp : stockpile.bosses.room5TrueBoss.baseHp);
    setView("play");
  };

  const endRun = (r: PersistedRunState, np = profile) => {
    setRun(r);
    setSavedRun(null);
    void syncProfileAndRun(np, null);
    setView("end");
  };

  // Transport Knight into the 1.5x Opposite-Preference World (Rooms 6-9)
  // Triggered on Room 5 Tile Failure OR Room 5 Boss Defeat OR Voluntary Altar Shatter!
  const triggerOppositeWorld = (isVoluntary: boolean) => {
    if (!run) return;
    const oppositeTags = invertPreferences(run.selectedTags.length > 0 ? run.selectedTags : run.activeTags);
    const inv: PersistedRunState = {
      ...run,
      currentRoom: 6,
      vitality: run.maxVitality,
      isInverted: true,
      enteredPenanceViaAltar: isVoluntary,
      collectedHints: [], // Wipe pre-inversion Room 3/4 hints so Room 7/8 give true Inverted Seals!
      activeTags: oppositeTags,
      status: "inverted_penance"
    };
    setRun(inv);
    setSavedRun(inv);
    setRitualStep(0);
    setBossOn(false);
    setBossHp(stockpile.bosses.room9AscendedBoss.baseHp);
    setVoluntary(isVoluntary);
    void syncProfileAndRun(profile, inv);
    setView("cutscene");
  };

  const solveTrial = (ok: boolean, slot: string) => {
    if (!run) return;
    if (!ok) {
      // Room 5 defeat (either ritual or falling to Asura General) banishes player to Opposite World!
      if (run.currentRoom === 5 && !run.isInverted) {
        triggerOppositeWorld(false);
        return;
      }
      // Room 9 defeat in Opposite World is terminal permadeath
      if (run.currentRoom === 9) {
        endRun({ ...run, vitality: 0, status: "fallen" });
        return;
      }
      const v = run.vitality - (run.isInverted ? 35 : 24);
      if (v <= 0) {
        endRun({ ...run, vitality: 0, status: "fallen" });
        return;
      }
      const h = { ...run, vitality: v };
      setRun(h);
      void syncProfileAndRun(profile, h);
      return;
    }

    const pat = pickPatternForSeed(run.runSeed);
    const hints = [...run.collectedHints];
    if (run.currentRoom === 3 && !hints.includes(pat.hintRoom3)) hints.push(pat.hintRoom3);
    if (run.currentRoom === 4 && !hints.includes(pat.hintRoom4)) hints.push(pat.hintRoom4);
    if (run.currentRoom === 7 && !hints.includes(pat.corruptedHintRoom7)) hints.push(pat.corruptedHintRoom7);
    if (run.currentRoom === 8 && !hints.includes(pat.corruptedHintRoom8)) hints.push(pat.corruptedHintRoom8);

    const gearOrder: GearSlotId[] = ["khanda", "kavacha", "helm", "dhal"];
    const nextGear = gearOrder[Math.min(3, run.unlockedRelics.length)];
    const rel = run.unlockedRelics.includes(nextGear)
      ? run.unlockedRelics
      : slot && !run.unlockedRelics.includes(slot)
        ? [...run.unlockedRelics, nextGear]
        : [...run.unlockedRelics];

    const newMax = 140 + rel.length * 20;
    const nx: PersistedRunState = {
      ...run,
      currentRoom: run.currentRoom + 1,
      maxVitality: newMax,
      vitality: Math.min(newMax, run.vitality + 25),
      unlockedRelics: rel,
      collectedHints: hints
    };
    setRun(nx);
    setSavedRun(nx);
    setRitualStep(0);
    setBossOn(false);
    void syncProfileAndRun(profile, nx);
  };

  const stepRune = (r: RuneName) => {
    if (!run) return;
    const ev = evaluateRitualStep({
      patternId: run.sigilPatternId,
      stepIndex: ritualStep,
      steppedRune: r,
      isInverted: run.isInverted,
      currentRoom: run.currentRoom
    });
    if (ev.outcome === "step_ok") {
      setRitualStep(ev.nextStepIndex);
      return;
    }
    if (ev.outcome === "boss_summoned") {
      setBossOn(true);
      setBossHp(run.isInverted ? 320 : 230);
      return;
    }
    if (ev.outcome === "trigger_inversion") {
      triggerOppositeWorld(false);
      return;
    }
    endRun({ ...run, vitality: 0, status: "fallen" });
  };

  const completeBossVictory = () => {
    if (!run) return;
    const vic = resolveBossVictory(run.isInverted, run.enteredPenanceViaAltar);
    const np = { ...profile, highestClear: vic.tier };
    setProfile(np);
    if (vic.canShatterSeal) {
      void syncProfileAndRun(np, run);
      setView("altar");
    } else {
      endRun({ ...run, status: "victory" }, np);
    }
  };

  const strikeBoss = () => {
    if (!run) return;
    const nextHp = bossHp - (32 + run.unlockedRelics.length * 8);
    if (nextHp <= 0) {
      setBossHp(0);
      completeBossVictory();
      return;
    }
    setBossHp(nextHp);
  };

  const shatterSeal = () => {
    triggerOppositeWorld(true);
  };

  const finishStandardWin = () => {
    if (run) endRun({ ...run, status: "victory" });
  };

  const abandon = () => {
    setSavedRun(null);
    void syncProfileAndRun(profile, null);
    setView("hero");
  };

  return {
    view,
    setView,
    profile,
    draftTags,
    setDraftTags,
    cards,
    run,
    savedRun,
    flavor,
    ritualStep,
    bossOn,
    bossHp,
    voluntary,
    activeGear,
    setActiveGear,
    startGuest,
    openMatrix,
    confirmMatrix,
    launchCard,
    resumeSaved,
    solveTrial,
    stepRune,
    strikeBoss,
    completeBossVictory,
    triggerOppositeWorld,
    shatterSeal,
    finishStandardWin,
    abandon
  };
}