"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import type { Flashcard } from "@/lib/types";

const EXAMPLES = [
  "A software engineer designs, develops, and maintains software systems. They work with data structures, algorithms, and system design principles. Candidates are evaluated in multiple technical interview rounds including coding, system design, and behavioral.",
  "Machine learning is a subset of artificial intelligence that gives systems the ability to automatically learn and improve from experience. It focuses on developing programs that can access data and use it to learn for themselves.",
];

export default function FlashcardsPage() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [error, setError] = useState("");
  const [coldStart, setColdStart] = useState(false);

  async function handleGenerate() {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    setSummary("");
    setFlashcards([]);
    setFlipped({});
    setColdStart(false);

    // Show cold-start warning after 5s
    const coldTimer = setTimeout(() => setColdStart(true), 5000);

    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      clearTimeout(coldTimer);
      if (!res.ok) throw new Error(data.error ?? "Generation failed");
      setSummary(data.summary ?? "");
      setFlashcards(data.flashcards ?? []);
    } catch (err: unknown) {
      clearTimeout(coldTimer);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
      setColdStart(false);
    }
  }

  function toggleFlip(id: number) {
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function flipAll() {
    const allFlipped = flashcards.every((c) => flipped[c.id]);
    const next: Record<number, boolean> = {};
    flashcards.forEach((c) => { next[c.id] = !allFlipped; });
    setFlipped(next);
  }

  return (
    <>
      <Navbar />
      <main className="page-container">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">
            🃏 <span className="gradient-text">Smart Flashcard Generator</span>
          </h1>
          <p className="page-subtitle">
            Paste any text and our AI will summarise it, then generate interactive flashcards. Powered by Hugging Face BART + Flan-T5 (free tier).
          </p>
        </div>

        {/* Input Card */}
        <div className="glass-card" style={{ padding: 28, marginBottom: 24 }}>
          <div className="flex-between" style={{ marginBottom: 12 }}>
            <label style={{ fontWeight: 600, fontSize: "0.9rem" }}>Your Text / Notes</label>
            <div style={{ display: "flex", gap: 8 }}>
              {EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  id={`example-btn-${i + 1}`}
                  onClick={() => setText(ex)}
                  className="btn-secondary"
                  style={{ fontSize: "0.75rem", padding: "6px 12px" }}
                >
                  Example {i + 1}
                </button>
              ))}
            </div>
          </div>

          <textarea
            id="notes-input"
            className="input-field"
            style={{ height: 160, resize: "vertical" }}
            placeholder="Paste a job description, your notes, a textbook passage, or any topic you want to study…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <div className="flex-between" style={{ marginTop: 16 }}>
            <span className="text-xs text-muted">{text.length} / 3000 chars recommended</span>
            <button
              id="generate-btn"
              className="btn-primary"
              onClick={handleGenerate}
              disabled={loading || !text.trim()}
            >
              {loading ? <><span className="spinner" /> Generating…</> : "✨ Generate Flashcards"}
            </button>
          </div>
        </div>

        {/* Cold-start notice */}
        {coldStart && loading && (
          <div className="toast toast-info" style={{ position: "static", marginBottom: 20 }}>
            <span>⏳</span>
            <span>Hugging Face model is warming up — this may take 20–40 s on free tier. Please wait…</span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="toast toast-error" style={{ position: "static", marginBottom: 20 }}>
            ❌ {error}
          </div>
        )}

        {/* Results */}
        {summary && (
          <div style={{ marginBottom: 32 }}>
            <div className="glass-card" style={{ padding: 24, marginBottom: 28, borderLeft: "3px solid var(--accent-violet)" }}>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--accent-violet-light)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>
                📝 AI Summary
              </div>
              <p style={{ color: "var(--text-primary)", lineHeight: 1.8 }}>{summary}</p>
            </div>

            <div className="flex-between" style={{ marginBottom: 16 }}>
              <h2 style={{ fontWeight: 700, fontSize: "1.1rem" }}>
                🃏 Flashcards <span className="badge badge-cyan" style={{ marginLeft: 8 }}>{flashcards.length}</span>
              </h2>
              {flashcards.length > 0 && (
                <button id="flip-all-btn" className="btn-secondary" onClick={flipAll} style={{ fontSize: "0.8rem", padding: "8px 14px" }}>
                  Flip All
                </button>
              )}
            </div>

            {flashcards.length === 0 ? (
              <div className="glass-card" style={{ padding: 24, textAlign: "center", color: "var(--text-muted)" }}>
                No flashcards were generated — try pasting more detailed text.
              </div>
            ) : (
              <div className="grid-2">
                {flashcards.map((card) => (
                  <div
                    key={card.id}
                    id={`flashcard-${card.id}`}
                    className={`flip-card ${flipped[card.id] ? "flipped" : ""}`}
                    onClick={() => toggleFlip(card.id)}
                    role="button"
                    aria-label={`Flashcard ${card.id} — click to flip`}
                  >
                    <div className="flip-inner">
                      <div className="flip-front">
                        <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--accent-violet-light)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
                          Question {card.id} · Click to reveal
                        </div>
                        <p style={{ fontWeight: 600, fontSize: "0.9rem", lineHeight: 1.5 }}>{card.question}</p>
                      </div>
                      <div className="flip-back">
                        <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--accent-cyan-light)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
                          Answer
                        </div>
                        <p style={{ fontSize: "0.9rem", lineHeight: 1.5, color: "var(--text-primary)" }}>{card.answer}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </>
  );
}
