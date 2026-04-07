// app/api/chat/route.ts
// POST /api/chat
// Body: { messages: Message[], systemPrompt?: string }
// Returns: { reply: string }
import { NextRequest, NextResponse } from "next/server";
import type { Message } from "@/lib/types";

export const maxDuration = 60;

const GROQ_API_KEY = process.env.GROQ_API_KEY!;
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export async function POST(req: NextRequest) {
  try {
    const {
      messages,
      systemPrompt,
    }: { messages: Message[]; systemPrompt?: string } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "messages array is required" }, { status: 400 });
    }

    const systemMessage: Message = {
      role: "system",
      content:
        systemPrompt ??
        `You are an expert AI coach helping students prepare for campus placements and technical interviews. 
You provide clear, structured answers covering Data Structures & Algorithms, System Design, 
HR interview tips, aptitude preparation, and resume advice. 
Be encouraging, concise, and give practical examples.`,
    };

    const payload = {
      model: process.env.GROQ_MODEL || "llama3-8b-8192",
      messages: [systemMessage, ...messages],
      temperature: 0.7,
      max_tokens: 1024,
      stream: false,
    };

    const res = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json({ error: errText }, { status: res.status });
    }

    const data = await res.json() as {
      choices: Array<{ message: { content: string } }>;
    };
    const reply: string = data.choices[0]?.message?.content ?? "";

    return NextResponse.json({ reply });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
