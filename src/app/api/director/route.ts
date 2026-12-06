import { NextResponse } from "next/server";
import stockpile from "@/stockpile/betalTrials.json";
import { TAG_BY_ID } from "@/stockpile/preferences30";

export interface DirectorAgentTelemetry {
  flavor: string;
  omen: string;
  source: "groq-qwen3-32b" | "openrouter-qwen3" | "deterministic-0ms";
  latencyMs: number;
  agents: {
    realmArchitect: {
      activePolarityCount: number;
      eclipsePhase: string;
      worldModifier: string;
      hazardScaling: string;
    };
    combatDirector: {
      room: number;
      difficultyMultiplier: number;
      hordeAggression: string;
      recommendedStance: string;
      tacticalDirective: string;
    };
    loreChronicler: {
      speaker: string;
      trialTitle: string;
      omenText: string;
    };
  };
}

async function queryModelWithTimeout(
  url: string,
  apiKey: string,
  model: string,
  prompt: string,
  timeoutMs = 1750
): Promise<string | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: "You are the 3-Agent Autonomous Game Director for Knight-Fall (Realm Architect, Combat Director, Lore Chronicler). Output one vivid 18-word Vedic dark-fantasy tactical omen for the current chamber. No markdown."
          },
          { role: "user", content: prompt }
        ],
        max_tokens: 90,
        temperature: 0.65
      }),
      signal: ctrl.signal
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw = (data?.choices?.[0]?.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
    return raw || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  const t0 = Date.now();
  let body: {
    room?: number;
    tags?: string[];
    isInverted?: boolean;
    vitality?: number;
    maxVitality?: number;
    activeGear?: string;
  } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const room = Math.max(1, Math.min(9, Number(body.room ?? 1)));
  const tags = Array.isArray(body.tags) ? body.tags : [];
  const inv = Boolean(body.isInverted);
  const vitality = Number(body.vitality ?? 100);
  const maxVitality = Math.max(1, Number(body.maxVitality ?? 100));
  const hpRatio = Math.round((vitality / maxVitality) * 100);
  const activeGear = String(body.activeGear ?? "khanda");

  const tagLabels = tags.map((id) => TAG_BY_ID[id]?.label ?? id).slice(0, 5);
  const tr = stockpile.trials[Math.abs(room - 1) % stockpile.trials.length];

  const eclipsePhase = inv ? "Blood-Moon Patala Inversion (1.5x Hostile)" : room >= 5 ? "Deep Abyssal Umbra" : "Twilight Sandstone Dusk";
  const worldModifier = tagLabels.length > 0 ? tagLabels.join(" • ") : "Balanced Vedic Sanctum Resonance";
  const hazardScaling = inv ? "1.5x Inverted Traps & Demon Revival" : `${(1 + room * 0.08).toFixed(2)}x Chamber Scaling`;

  const diffMult = inv ? 1.5 : Number((1 + (room - 1) * 0.08).toFixed(2));
  const hordeAggression = hpRatio < 45 ? "SURGE (Low Vitality Press)" : inv ? "APEX FRENZY (Inverted)" : "MEASURED PACK FLANK";
  const recommendedStance = room === 5 || room === 9 ? "Kavacha Plate or Mirror Dhal for Boss Shockwaves" : hpRatio < 50 ? "Mirror Dhal + Phase-Roll [Space] & Poultice [E]" : "Khanda Blade Backstab Ambush (2.2x Crit)";
  const tacticalDirective = `Vitality ${hpRatio}% | Stance: ${activeGear.toUpperCase()} | Purify Demon Seals in ascending order.`;

  const prompt = `Room ${room}/9 (${eclipsePhase}). Modifiers: ${worldModifier}. Player HP: ${hpRatio}%, Stance: ${activeGear}. Trial: ${tr.speaker} - ${tr.title}.`;
  let omenText = `${inv ? "[1.5x Inverted] " : ""}${tr.speaker}: "${tr.title}" — ${recommendedStance}`;
  let source: DirectorAgentTelemetry["source"] = "deterministic-0ms";

  const groqKey = (process.env.GROQ_API_KEY ?? "").trim();
  if (groqKey) {
    const groqModel = (process.env.GROQ_MODEL ?? "qwen/qwen3-32b").trim();
    const out = await queryModelWithTimeout("https://api.groq.com/openai/v1/chat/completions", groqKey, groqModel, `${prompt} /no_think`);
    if (out) {
      omenText = out;
      source = "groq-qwen3-32b";
    }
  } else {
    const orKey = (process.env.OPENROUTER_API_KEY ?? "").trim();
    if (orKey) {
      const orModel = (process.env.OPENROUTER_MODEL ?? "qwen/qwen3-32b:free").trim();
      const out = await queryModelWithTimeout("https://openrouter.ai/api/v1/chat/completions", orKey, orModel, `${prompt} /no_think`);
      if (out) {
        omenText = out;
        source = "openrouter-qwen3";
      }
    }
  }

  const latencyMs = source === "deterministic-0ms" ? 0 : Math.max(1, Date.now() - t0);

  const payload: DirectorAgentTelemetry = {
    flavor: omenText,
    omen: omenText,
    source,
    latencyMs,
    agents: {
      realmArchitect: {
        activePolarityCount: tags.length,
        eclipsePhase,
        worldModifier,
        hazardScaling
      },
      combatDirector: {
        room,
        difficultyMultiplier: diffMult,
        hordeAggression,
        recommendedStance,
        tacticalDirective
      },
      loreChronicler: {
        speaker: tr.speaker,
        trialTitle: tr.title,
        omenText
      }
    }
  };

  return NextResponse.json(payload);
}
