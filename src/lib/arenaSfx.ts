let ctx: AudioContext | null = null;
let sfxMuted = false;

export function isArenaSfxMuted(): boolean {
  return sfxMuted;
}

export function setArenaSfxMuted(muted: boolean): boolean {
  sfxMuted = muted;
  if (typeof window !== "undefined" && muted && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  return sfxMuted;
}

interface SfxPreset {
  f0: number;
  f1: number;
  dur: number;
  wave: OscillatorType;
}

const PRESETS: Record<"slash" | "hit" | "crit" | "task" | "relic" | "rune" | "boss", SfxPreset> = {
  slash: { f0: 260, f1: 110, dur: 0.09, wave: "triangle" },
  hit: { f0: 150, f1: 70, dur: 0.11, wave: "sawtooth" },
  crit: { f0: 520, f1: 880, dur: 0.16, wave: "triangle" },
  task: { f0: 440, f1: 660, dur: 0.18, wave: "sine" },
  relic: { f0: 523, f1: 1046, dur: 0.32, wave: "sine" },
  rune: { f0: 392, f1: 587, dur: 0.22, wave: "sine" },
  boss: { f0: 110, f1: 55, dur: 0.35, wave: "sawtooth" }
};

export function playArenaSfx(kind: keyof typeof PRESETS) {
  if (sfxMuted || typeof window === "undefined") return;
  try {
    const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
    const AC = w.AudioContext ?? w.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const m = PRESETS[kind];
    o.type = m.wave;
    o.frequency.setValueAtTime(m.f0, t);
    o.frequency.exponentialRampToValueAtTime(m.f1, t + m.dur);
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + m.dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + m.dur);
  } catch {}
}