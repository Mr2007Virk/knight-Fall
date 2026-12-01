let ctx: AudioContext | null = null;
export function playArenaSfx(kind: "slash" | "hit" | "crit" | "task" | "relic" | "rune" | "boss") {
  if (typeof window === "undefined") return;
  try {
    const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
    const AC = w.AudioContext ?? w.webkitAudioContext; if (!AC) return;
    if (!ctx) ctx = new AC();
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    const m = ({ slash: [260, 110, 0.09, "triangle"], hit: [150, 70, 0.11, "sawtooth"], crit: [520, 880, 0.16, "triangle"], task: [440, 660, 0.18, "sine"], relic: [523, 1046, 0.32, "sine"], rune: [392, 587, 0.22, "sine"], boss: [110, 55, 0.35, "sawtooth"] } as const)[kind];
    o.type = m[3]; o.frequency.setValueAtTime(m[0], t); o.frequency.exponentialRampToValueAtTime(m[1], t + m[2]);
    g.gain.setValueAtTime(0.11, t); g.gain.exponentialRampToValueAtTime(0.001, t + m[2]);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + m[2]);
  } catch {}
}
