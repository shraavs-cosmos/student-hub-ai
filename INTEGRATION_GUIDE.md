# student-ai-hub — Integration Guide

> A Next.js application that wires together **Hugging Face** (flashcard generation & summarization), **Groq API** (AI chatbot), **Supabase** (credential storage + PDF bucket), and **Kaggle** (placement datasets) into a single, cohesive platform for student placement preparation.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Environment Variables](#2-environment-variables)
3. [Project Structure](#3-project-structure)
4. [Next.js — Install & Config](#4-nextjs--install--config)
5. [Supabase — Schema, Queries & Storage](#5-supabase--schema-queries--storage)
6. [Hugging Face — Flashcards & Summarization](#6-hugging-face--flashcards--summarization)
7. [Groq API — AI Chatbot](#7-groq-api--ai-chatbot)
8. [Kaggle — Placement Datasets](#8-kaggle--placement-datasets)
9. [Next.js Client Usage Examples](#9-nextjs-client-usage-examples)
10. [Deployment Tips](#10-deployment-tips)
11. [Troubleshooting & Common Pitfalls](#11-troubleshooting--common-pitfalls)
12. [Appendix — Environment Variable Reference](#12-appendix--environment-variable-reference)

---

## 1. Prerequisites

Before starting, ensure you have the following accounts and tools ready:

- **Node.js** ≥ 18 and **npm** / **pnpm** / **yarn**
- **Next.js** ≥ 14 (App Router supported)
- [Hugging Face](https://huggingface.co/settings/tokens) account — generate a `read` token
- [Groq](https://console.groq.com) account — generate an API key
- [Supabase](https://supabase.com) project — note your project URL and keys
- [Kaggle](https://www.kaggle.com/settings/account) account — download `kaggle.json` or note username/key
- **Python 3.9+** and `pip` (for Kaggle CLI)
- **Git** (for version control)

---

## 2. Environment Variables

Create a `.env.local` file in the root of your Next.js project. **Never commit this file.**

```bash
# .env.local — student-ai-hub
# ─────────────────────────────────────────────────────────────
# Add .env.local to your .gitignore immediately.
# ─────────────────────────────────────────────────────────────

# ── Hugging Face ──────────────────────────────────────────────
# Generate at: https://huggingface.co/settings/tokens
HUGGINGFACE_API_KEY=hf_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# ── Groq ──────────────────────────────────────────────────────
# Generate at: https://console.groq.com
GROQ_API_KEY=gsk_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# ── Supabase (public — safe for browser) ──────────────────────
# Found in: Supabase Dashboard → Project Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://xyzabcdefg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.YOUR_ANON_KEY

# ── Supabase (secret — server-side only, never expose to browser)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.YOUR_SERVICE_ROLE_KEY

# ── Kaggle ────────────────────────────────────────────────────
# Found in: https://www.kaggle.com/settings/account → Create New Token
KAGGLE_USERNAME=your_kaggle_username
KAGGLE_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> ⚠️ **Rule:** Variables prefixed with `NEXT_PUBLIC_` are bundled into the client JS. All secret keys (`HUGGINGFACE_API_KEY`, `GROQ_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) must **never** use the `NEXT_PUBLIC_` prefix.

---

## 3. Project Structure

```
student-ai-hub/
├── .env.local                        # Secret environment variables (gitignored)
├── .env.example                      # Safe-to-commit template (no real values)
├── .gitignore
├── next.config.js
├── package.json
├── tsconfig.json
│
├── app/                              # Next.js App Router
│   ├── layout.tsx
│   ├── page.tsx                      # Landing / dashboard
│   ├── login/
│   │   └── page.tsx
│   ├── flashcards/
│   │   └── page.tsx
│   ├── chat/
│   │   └── page.tsx
│   └── upload/
│       └── page.tsx                  # PDF upload page
│
├── app/api/                          # Next.js API Routes (server-side)
│   ├── summarize/
│   │   └── route.ts                  # POST → HF summarization
│   ├── flashcards/
│   │   └── route.ts                  # POST → HF flashcard generation
│   ├── chat/
│   │   └── route.ts                  # POST → Groq chatbot proxy
│   └── credentials/
│       └── route.ts                  # POST/GET → Supabase credentials
│
├── lib/
│   ├── supabaseClient.ts             # Public Supabase client (browser)
│   ├── supabaseAdmin.ts              # Admin Supabase client (server only)
│   └── types.ts                      # Shared TypeScript types
│
├── data/                             # Kaggle datasets (gitignored)
│   └── .gitkeep
│
└── scripts/
    └── download-dataset.sh           # Kaggle download helper
```

Add these to `.gitignore`:

```
.env.local
data/
*.csv
```

---

## 4. Next.js — Install & Config

### Create the Project

```bash
npx create-next-app@latest student-ai-hub --typescript --app --tailwind
cd student-ai-hub
```

### Install Dependencies

```bash
npm install @supabase/supabase-js     # Supabase JS client
npm install @supabase/ssr             # SSR helpers for Next.js
```

### `next.config.js`

```js
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow images from Supabase storage
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
};

module.exports = nextConfig;
```

---

## 5. Supabase — Schema, Queries & Storage

### 5.1 Create the Credentials Table

Run the following SQL in your **Supabase SQL Editor** (Dashboard → SQL Editor → New Query):

```sql
-- Creates the credentials table for login storage
-- ⚠️ RLS is NOT enabled here — this is unauthenticated access.
-- Enable RLS before going to production (see security note below).

CREATE TABLE IF NOT EXISTS credentials (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  email        TEXT        NOT NULL UNIQUE,
  password_hash TEXT       NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast email lookups
CREATE INDEX IF NOT EXISTS idx_credentials_email ON credentials(email);
```

> 🔐 **Security Note — Unauthenticated Table Risks**
>
> Without Row Level Security (RLS), **anyone** with your `SUPABASE_ANON_KEY` can read, insert, update, or delete every row in this table. Before going to production:
> 1. Enable RLS: `ALTER TABLE credentials ENABLE ROW LEVEL SECURITY;`
> 2. Add policies restricting each user to their own row.
> 3. Never store plaintext passwords — always hash with bcrypt or Argon2 before inserting.
> 4. Consider migrating to **Supabase Auth** (built-in JWT flows) instead of a custom credentials table.

### 5.2 Supabase Client Setup

```typescript
// lib/supabaseClient.ts — browser-safe client (uses ANON key)
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

```typescript
// lib/supabaseAdmin.ts — server-only client (uses SERVICE_ROLE key)
// ⚠️ Never import this file in client components or pages.
import { createClient } from "@supabase/supabase-js";

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!   // bypasses RLS — server only
);
```

### 5.3 Insert & Select Credentials

```typescript
// app/api/credentials/route.ts
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import bcrypt from "bcryptjs";

// POST /api/credentials — register a new user
export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  // Hash password before storing — never store plaintext
  const passwordHash = await bcrypt.hash(password, 12);

  const { data, error } = await supabaseAdmin
    .from("credentials")
    .insert([{ email, password_hash: passwordHash }])
    .select("id, email, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ user: data }, { status: 201 });
}

// GET /api/credentials?email=... — look up a user (server-side only)
export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email");

  const { data, error } = await supabaseAdmin
    .from("credentials")
    .select("id, email, password_hash, created_at")
    .eq("email", email)
    .single();

  if (error) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({ user: data });
}
```

Install bcrypt:

```bash
npm install bcryptjs
npm install --save-dev @types/bcryptjs
```

### 5.4 Create a Storage Bucket for PDFs

In the Supabase Dashboard → **Storage** → **New Bucket**:
- Name: `pdfs`
- Public: ❌ (keep private; use signed URLs)

Or via SQL:

```sql
-- Enable storage extension (already enabled by default in Supabase)
INSERT INTO storage.buckets (id, name, public)
VALUES ('pdfs', 'pdfs', false)
ON CONFLICT DO NOTHING;
```

### 5.5 Upload & Retrieve PDFs

```typescript
// Upload a PDF from the browser (uses public anon client)
import { supabase } from "@/lib/supabaseClient";

export async function uploadPDF(file: File, userId: string) {
  const filePath = `${userId}/${Date.now()}_${file.name}`;

  const { data, error } = await supabase.storage
    .from("pdfs")
    .upload(filePath, file, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (error) throw new Error(error.message);
  return data.path;  // store this path in your DB to retrieve later
}

// Get a temporary signed URL (valid for 60 minutes)
export async function getPDFSignedURL(filePath: string) {
  const { data, error } = await supabase.storage
    .from("pdfs")
    .createSignedUrl(filePath, 3600);   // 3600 seconds = 1 hour

  if (error) throw new Error(error.message);
  return data.signedUrl;
}
```

> **Note:** If you need a permanent public URL instead of a signed URL, set the bucket to **public** and use `supabase.storage.from("pdfs").getPublicUrl(filePath)`. For user documents, signed URLs are safer.

---

## 6. Hugging Face — Flashcards & Summarization

### 6.1 Recommended Models

| Task | Model | HF Model ID |
|---|---|---|
| Summarization | BART Large CNN | `facebook/bart-large-cnn` |
| Summarization (lightweight) | T5 Small | `t5-small` |
| Flashcard / Q&A generation | Text generation | `google/flan-t5-large` |
| Transcription | Whisper Large v3 | `openai/whisper-large-v3` |

### 6.2 Sample HTTP Request

```bash
# Summarization — curl example
curl -X POST \
  https://api-inference.huggingface.co/models/facebook/bart-large-cnn \
  -H "Authorization: Bearer $HUGGINGFACE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "inputs": "A software engineer designs, develops, and maintains software systems. They work with data structures, algorithms, and system design principles. Candidates are evaluated in multiple technical interview rounds.",
    "parameters": { "max_length": 130, "min_length": 30 }
  }'
```

### 6.3 Next.js API Route — Summarize & Generate Flashcards

```typescript
// app/api/summarize/route.ts
import { NextRequest, NextResponse } from "next/server";

const HF_API_KEY = process.env.HUGGINGFACE_API_KEY!;
const HF_BASE = "https://api-inference.huggingface.co/models";

async function hfPost(model: string, payload: object) {
  const res = await fetch(`${HF_BASE}/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${HF_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`HF error: ${res.status} ${await res.text()}`);
  return res.json();
}

// POST /api/summarize
// Body: { text: string }
// Returns: { summary: string, flashcards: Array<{ question: string, answer: string }> }
export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text) return NextResponse.json({ error: "text is required" }, { status: 400 });

    // Step 1: Summarize
    const summaryResult = await hfPost("facebook/bart-large-cnn", {
      inputs: text,
      parameters: { max_length: 150, min_length: 40, do_sample: false },
    });
    const summary: string = summaryResult[0]?.summary_text ?? "";

    // Step 2: Generate flashcard questions from summary
    const flashcardPrompt = `Generate 3 question and answer pairs from this text. 
Format each as "Q: ... A: ..." on separate lines.
Text: ${summary}`;

    const flashcardResult = await hfPost("google/flan-t5-large", {
      inputs: flashcardPrompt,
      parameters: { max_new_tokens: 300, temperature: 0.7 },
    });
    const rawFlashcards: string = flashcardResult[0]?.generated_text ?? "";

    // Parse Q/A pairs
    const flashcards = rawFlashcards
      .split("\n")
      .filter((line) => line.startsWith("Q:"))
      .map((line, i) => {
        const [q, a] = line.split(" A: ");
        return {
          id: i + 1,
          question: q.replace("Q: ", "").trim(),
          answer: (a ?? "").trim(),
        };
      });

    return NextResponse.json({ summary, flashcards });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
```

> **Tip:** Hugging Face free inference tier cold-starts models. If you receive `{"estimated_time": N}`, wait N seconds and retry. For production, use [HF Inference Endpoints](https://huggingface.co/inference-endpoints) (dedicated, always-on).

---

## 7. Groq API — AI Chatbot

### 7.1 Sample HTTP Request

```bash
# Groq chat completion — curl example
curl -X POST \
  https://api.groq.com/openai/v1/chat/completions \
  -H "Authorization: Bearer $GROQ_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama3-70b-8192",
    "messages": [
      {
        "role": "system",
        "content": "You are an expert interview coach for software engineering placements."
      },
      {
        "role": "user",
        "content": "What are the most important topics to revise before a system design interview?"
      }
    ],
    "temperature": 0.7,
    "max_tokens": 1024,
    "stream": false
  }'
```

### 7.2 Next.js API Route — Chat Proxy

```typescript
// app/api/chat/route.ts
import { NextRequest, NextResponse } from "next/server";

const GROQ_API_KEY = process.env.GROQ_API_KEY!;
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

// POST /api/chat
// Body: { messages: Message[], systemPrompt?: string }
// Returns: { reply: string }
export async function POST(req: NextRequest) {
  try {
    const { messages, systemPrompt }: { messages: Message[]; systemPrompt?: string } =
      await req.json();

    const systemMessage: Message = {
      role: "system",
      content:
        systemPrompt ??
        "You are an expert AI coach helping students prepare for campus placements.",
    };

    const payload = {
      model: "llama3-70b-8192",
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

    const data = await res.json();
    const reply: string = data.choices[0]?.message?.content ?? "";

    return NextResponse.json({ reply });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
```

> ⚠️ **Never call Groq directly from the browser.** Always route through a Next.js API route so `GROQ_API_KEY` stays server-side.

---

## 8. Kaggle — Placement Datasets

### 8.1 Install Kaggle CLI

```bash
pip install kaggle

# Verify
kaggle --version
```

### 8.2 Configure Credentials

**Option A — `kaggle.json` file (local dev):**

```bash
mkdir -p ~/.kaggle
echo '{"username":"<KAGGLE_USERNAME>","key":"<KAGGLE_KEY>"}' > ~/.kaggle/kaggle.json
chmod 600 ~/.kaggle/kaggle.json
```

**Option B — Environment variables (CI/CD and servers, recommended):**

```bash
export KAGGLE_USERNAME=your_kaggle_username
export KAGGLE_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 8.3 Search & Download Placement Datasets

```bash
# Search for placement datasets
kaggle datasets list -s "campus placement" --sort-by votes
kaggle datasets list -s "placement prediction" --sort-by relevance

# Download a specific dataset into /data (examples — verify slugs at kaggle.com)
kaggle datasets download -d benroshan/factors-affecting-campus-placement \
  -p data/ --unzip

kaggle datasets download -d tejashvi14/engineering-placements-prediction \
  -p data/ --unzip

kaggle datasets download -d nikhilroxtomar/placement-prediction \
  -p data/ --unzip
```

### 8.4 Helper Shell Script

```bash
#!/usr/bin/env bash
# scripts/download-dataset.sh
# Usage: ./scripts/download-dataset.sh <owner/dataset-slug>

set -e

DATASET="${1:-benroshan/factors-affecting-campus-placement}"
DATA_DIR="./data"

mkdir -p "$DATA_DIR"

echo "Downloading: $DATASET → $DATA_DIR"
kaggle datasets download -d "$DATASET" -p "$DATA_DIR" --unzip

echo "Done. Files in $DATA_DIR:"
ls -lh "$DATA_DIR"
```

```bash
chmod +x scripts/download-dataset.sh
./scripts/download-dataset.sh benroshan/factors-affecting-campus-placement
```

### 8.5 Quick CSV Preview (Python)

```python
# scripts/preview_dataset.py
import pandas as pd, sys, os

csv_file = sys.argv[1] if len(sys.argv) > 1 else "data/Placement_Data_Full_Class.csv"
df = pd.read_csv(csv_file)
df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

print(f"Shape: {df.shape}")
print(f"Columns: {list(df.columns)}")
print(df.head(3).to_string())
```

```bash
python scripts/preview_dataset.py
```

---

## 9. Next.js Client Usage Examples

### 9.1 Call Summarize / Flashcard API

```typescript
// app/flashcards/page.tsx
"use client";
import { useState } from "react";

export default function FlashcardsPage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Generate Flashcards</h1>
      <textarea
        className="w-full border rounded p-2 mb-4 h-32"
        placeholder="Paste job description, notes, or interview text…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button
        onClick={handleGenerate}
        disabled={loading || !text}
        className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {loading ? "Generating…" : "Generate"}
      </button>

      {result && (
        <div className="mt-6">
          <h2 className="font-semibold text-lg">Summary</h2>
          <p className="text-gray-700 mb-4">{result.summary}</p>
          <h2 className="font-semibold text-lg">Flashcards</h2>
          {result.flashcards?.map((card: any) => (
            <div key={card.id} className="border rounded p-3 mb-2">
              <p className="font-medium">Q: {card.question}</p>
              <p className="text-gray-600">A: {card.answer}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
```

### 9.2 Call the Chatbot

```typescript
// app/chat/page.tsx  (simplified)
"use client";
import { useState } from "react";

interface Message { role: "user" | "assistant"; content: string; }

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    if (!input.trim()) return;
    const newMessages: Message[] = [...messages, { role: "user", content: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: newMessages }),
    });
    const data = await res.json();
    setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    setLoading(false);
  }

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">AI Interview Coach</h1>
      <div className="border rounded h-80 overflow-y-auto p-4 mb-4 bg-gray-50">
        {messages.map((m, i) => (
          <p key={i} className={m.role === "user" ? "text-blue-700" : "text-gray-800"}>
            <strong>{m.role === "user" ? "You" : "Coach"}:</strong> {m.content}
          </p>
        ))}
        {loading && <p className="text-gray-400 italic">Coach is typing…</p>}
      </div>
      <div className="flex gap-2">
        <input
          className="flex-1 border rounded p-2"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Ask your interview coach…"
        />
        <button
          onClick={sendMessage}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Send
        </button>
      </div>
    </main>
  );
}
```

### 9.3 Upload a PDF to Supabase Storage

```typescript
// app/upload/page.tsx
"use client";
import { useState } from "react";
import { uploadPDF, getPDFSignedURL } from "@/lib/supabaseStorage";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string>("");
  const [status, setStatus] = useState<string>("");

  async function handleUpload() {
    if (!file) return;
    setStatus("Uploading…");
    try {
      // Replace "demo-user-id" with the real logged-in user's ID
      const path = await uploadPDF(file, "demo-user-id");
      const signedUrl = await getPDFSignedURL(path);
      setUrl(signedUrl);
      setStatus("Uploaded! Signed URL ready.");
    } catch (e: any) {
      setStatus(`Error: ${e.message}`);
    }
  }

  return (
    <main className="p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Upload PDF Resume / Notes</h1>
      <input
        type="file"
        accept="application/pdf"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="mb-4 block"
      />
      <button
        onClick={handleUpload}
        disabled={!file}
        className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        Upload
      </button>
      {status && <p className="mt-4 text-sm text-gray-600">{status}</p>}
      {url && (
        <a href={url} target="_blank" rel="noopener noreferrer"
           className="mt-2 block text-blue-600 underline text-sm">
          Open PDF (signed URL — expires in 1 hour)
        </a>
      )}
    </main>
  );
}
```

Add the helper to `lib/supabaseStorage.ts`:

```typescript
// lib/supabaseStorage.ts
import { supabase } from "./supabaseClient";

export async function uploadPDF(file: File, userId: string): Promise<string> {
  const filePath = `${userId}/${Date.now()}_${file.name}`;
  const { data, error } = await supabase.storage
    .from("pdfs")
    .upload(filePath, file, { contentType: "application/pdf", upsert: false });
  if (error) throw new Error(error.message);
  return data.path;
}

export async function getPDFSignedURL(filePath: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from("pdfs")
    .createSignedUrl(filePath, 3600);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}
```

---

## 10. Deployment Tips

### Vercel (Recommended)

1. Push your repo to GitHub / GitLab.
2. Import the project in [vercel.com](https://vercel.com).
3. Set all environment variables in **Project Settings → Environment Variables**:

| Variable | Environment |
|---|---|
| `HUGGINGFACE_API_KEY` | Production, Preview |
| `GROQ_API_KEY` | Production, Preview |
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production, Preview, Development |
| `SUPABASE_SERVICE_ROLE_KEY` | Production, Preview |
| `KAGGLE_USERNAME` | Production (if dataset scripts run server-side) |
| `KAGGLE_KEY` | Production |

4. **Kaggle datasets are large** — do not download them at runtime on serverless functions. Pre-process and store results in Supabase or another database.
5. Vercel functions have a **10 s default timeout** (60 s on Pro). Hugging Face cold-start can exceed 10 s — upgrade plan or use cached results.

### Runtime Considerations

- Set `export const maxDuration = 60;` in API routes that call HF or Groq (Pro plan needed for >10 s).
- Use `next/cache` or Redis to cache HF summarization results for repeated inputs.
- Enable **Supabase RLS** before exposing any tables to real users.

---

## 11. Troubleshooting & Common Pitfalls

| Problem | Cause | Fix |
|---|---|---|
| `401 Unauthorized` from HF | Invalid/expired `HUGGINGFACE_API_KEY` | Regenerate token at huggingface.co/settings/tokens |
| HF returns `{"estimated_time": N}` | Model is cold-starting | Wait N seconds and retry; use exponential backoff |
| `401` or `403` from Groq | Invalid `GROQ_API_KEY` | Regenerate at console.groq.com |
| `429 Too Many Requests` from Groq | Rate limit hit (free tier ~30 req/min) | Add retry with backoff; upgrade plan |
| Supabase RLS blocking inserts | RLS enabled without a matching policy | Write a policy or use `service_role` key server-side |
| `NEXT_PUBLIC_` key exposed in bundle | Secret prefixed with `NEXT_PUBLIC_` by mistake | Remove the prefix; call via API route |
| Vercel timeout on HF call | Default 10 s serverless limit | Add `export const maxDuration = 60` (Pro) |
| `kaggle: command not found` | Kaggle CLI not in PATH | `pip install kaggle` then `export PATH="$HOME/.local/bin:$PATH"` |
| PDF upload fails with `403` | Bucket is private and anon key lacks permission | Add a Supabase Storage policy for `INSERT` on the `pdfs` bucket |
| CORS error calling API directly from browser | Calling HF/Groq directly in client JS | Always proxy via Next.js API routes |

---

## 12. Appendix — Environment Variable Reference

| Variable | Where Used | Side | Description |
|---|---|---|---|
| `HUGGINGFACE_API_KEY` | HF Inference API calls | Server only | Bearer token for Hugging Face API |
| `GROQ_API_KEY` | Groq chat completions | Server only | Bearer token for Groq API |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase JS client | Client + Server | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase JS client | Client + Server | Anon/public key — safe for browser (with RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase admin client | **Server only** | Bypasses RLS — never expose to browser |
| `KAGGLE_USERNAME` | Kaggle CLI / API | Server / Local | Your Kaggle account username |
| `KAGGLE_KEY` | Kaggle CLI / API | Server / Local | Your Kaggle API key |

### Security Checklist

- [ ] `.env.local` is listed in `.gitignore` and has never been committed
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is used only in server-side files (`lib/supabaseAdmin.ts`, API routes)
- [ ] `GROQ_API_KEY` and `HUGGINGFACE_API_KEY` are never used in client components
- [ ] Supabase RLS is enabled on `credentials` table before production
- [ ] Passwords are hashed with bcrypt (cost ≥ 12) before being stored
- [ ] Supabase storage bucket `pdfs` is private; signed URLs are used for access
- [ ] All API keys are rotated immediately if accidentally exposed
- [ ] GDPR / privacy: inform users that their email and hashed credentials are stored; provide a deletion mechanism
- [ ] Kaggle datasets are gitignored and not committed to the repository
- [ ] Vercel environment variables are scoped to the correct environments (Production / Preview)

---

*student-ai-hub — Placement preparation powered by AI. Built with Next.js, Hugging Face, Groq, Supabase, and Kaggle.* 🚀
