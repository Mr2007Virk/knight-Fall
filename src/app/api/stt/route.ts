import { NextResponse } from "next/server";
export async function POST(){return NextResponse.json({supported:Boolean(process.env.GROQ_API_KEY || process.env.SARVAM_API_KEY),fallback:"sacred-rune-click"});}
