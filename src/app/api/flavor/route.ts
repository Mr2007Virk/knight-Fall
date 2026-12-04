import { NextResponse } from "next/server";
import stockpile from "@/stockpile/betalTrials.json";

function stripThink(raw: string): string {
  const closed = raw.lastIndexOf("</think>");
  const afterClose = closed >= 0 ? raw.slice(closed + 8) : raw;
  const open = afterClose.indexOf("<think>");
  return (open >= 0 ? afterClose.slice(0, open) : afterClose).trim();
}

async function askModel(
  url: string,
  key: string,
  model: string,
  prompt: string,
  timeoutMs: number,
  disableReasoning: boolean
): Promise<string | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const payload: Record<string, unknown> = {
      model,
      temperature: 0.7,
      max_tokens: 90,
      messages: [
        {
          role: "system",
          content: "Write one punchy plain-English dark-fantasy tactical warrior tip or omen (max 18 words). No quotes, no markdown."
        },
        { role: "user", content: prompt }
      ]
    };
    if (disableReasoning) payload.reasoning_effort = "none";
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = stripThink(String(data?.choices?.[0]?.message?.content ?? ""));
    return text.length > 4 ? text : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  let room = 1;
  let tags: string[] = [];
  let inv = false;
  try {
    const body = (await req.json()) as { room?: number; tags?: string[]; isInverted?: boolean };
    room = body.room || 1;
    tags = Array.isArray(body.tags) ? body.tags : [];
    inv = Boolean(body.isInverted);
  } catch {}

  const prompt = `Room ${room}${inv ? " (1.5x Inverted Hard Mode)" : ""}, Active Modifiers: ${tags.join(", ") || "tactical dungeon gauntlet"}`;
  const groqKey = (process.env.GROQ_API_KEY ?? "").trim();
  if (groqKey) {
    const m1 = (process.env.GROQ_MODEL ?? "qwen/qwen3-32b").trim();
    const groqOut =
      (await askModel("https://api.groq.com/openai/v1/chat/completions", groqKey, m1, prompt, 1400, m1.includes("qwen"))) ??
      (await askModel("https://api.groq.com/openai/v1/chat/completions", groqKey, "llama-3.3-70b-versatile", prompt, 1200, false));
    if (groqOut) return NextResponse.json({ flavor: groqOut, omen: groqOut, source: "groq-qwen" });
  }

  const orKey = (process.env.OPENROUTER_API_KEY ?? "").trim();
  if (orKey) {
    const orModel = (process.env.OPENROUTER_MODEL ?? "qwen/qwen3-32b:free").trim();
    const orOut = await askModel("https://openrouter.ai/api/v1/chat/completions", orKey, orModel, `${prompt} /no_think`, 1000, false);
    if (orOut) return NextResponse.json({ flavor: orOut, omen: orOut, source: "openrouter-qwen" });
  }

  const tr = stockpile.trials[Math.abs(room - 1) % stockpile.trials.length];
  const fb = `${inv ? "[1.5x Inverted] " : ""}${tr.speaker}: ${tr.title}`;
  return NextResponse.json({ flavor: fb, omen: fb, source: "stockpile-0ms" });
}