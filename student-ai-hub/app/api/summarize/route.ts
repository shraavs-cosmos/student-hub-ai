// app/api/summarize/route.ts
// POST /api/summarize
// Body: { text: string }
// Returns: { summary: string, flashcards: Flashcard[] }
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

const HF_API_KEY = process.env.HUGGINGFACE_API_KEY!;
const HF_BASE = "https://api-inference.huggingface.co/models";

async function hfPost(model: string, payload: object, retries = 3): Promise<unknown> {
  for (let attempt = 0; attempt < retries; attempt++) {
    const res = await fetch(`${HF_BASE}/${model}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HF_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 503) {
      // Model is cold-starting — parse estimated_time and wait
      const body = await res.json() as { estimated_time?: number };
      const waitMs = Math.min((body.estimated_time ?? 20) * 1000, 25000);
      await new Promise((r) => setTimeout(r, waitMs));
      continue;
    }

    if (!res.ok) {
      throw new Error(`HF error ${res.status}: ${await res.text()}`);
    }

    return res.json();
  }
  throw new Error("Hugging Face model failed to load after retries. Please try again.");
}

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "text is required" }, { status: 400 });
    }

    // Step 1 — Summarize with BART Large CNN
    const summaryResult = await hfPost("facebook/bart-large-cnn", {
      inputs: text.slice(0, 3000), // BART token limit safety
      parameters: { max_length: 150, min_length: 40, do_sample: false },
    }) as Array<{ summary_text: string }>;

    const summary: string = summaryResult[0]?.summary_text ?? "";

    // Step 2 — Generate flashcard Q&A pairs with Flan-T5-Large
    const flashcardPrompt = `Generate 5 question and answer pairs from this text. 
Format each pair exactly as: Q: <question> A: <answer>
Each pair on a new line.
Text: ${summary}`;

    const flashcardResult = await hfPost("google/flan-t5-large", {
      inputs: flashcardPrompt,
      parameters: { max_new_tokens: 400, temperature: 0.7 },
    }) as Array<{ generated_text: string }>;

    const rawFlashcards: string = flashcardResult[0]?.generated_text ?? "";

    // Parse Q/A pairs
    const flashcards = rawFlashcards
      .split("\n")
      .filter((line) => line.trim().startsWith("Q:"))
      .map((line, i) => {
        const parts = line.split(" A: ");
        return {
          id: i + 1,
          question: (parts[0] ?? "").replace(/^Q:\s*/i, "").trim(),
          answer: (parts[1] ?? "").trim(),
        };
      })
      .filter((c) => c.question && c.answer);

    return NextResponse.json({ summary, flashcards });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
