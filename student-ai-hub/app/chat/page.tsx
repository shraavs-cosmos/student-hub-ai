"use client";
import { useState, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import type { Message } from "@/lib/types";

const suggestions = [
  "What DSA topics should I focus on for FAANG interviews?",
  "Explain the STAR method for HR interviews.",
  "How do I approach system design problems?",
  "What are common mistakes in campus placement aptitude tests?",
  "How do I improve my resume for tech roles?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text?: string) {
    const content = (text ?? input).trim();
    if (!content) return;

    const newMessages: Message[] = [...messages, { role: "user", content }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Chat failed");
      setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setMessages([...newMessages, { role: "assistant", content: `⚠️ ${msg}` }]);
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    setMessages([]);
  }

  return (
    <>
      <Navbar />
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "32px 24px", display: "flex", flexDirection: "column", height: "calc(100vh - 64px)" }}>
        {/* Header */}
        <div className="flex-between" style={{ marginBottom: 24, flexShrink: 0 }}>
          <div>
            <h1 className="page-title" style={{ marginBottom: 4 }}>
              💬 <span className="gradient-text">AI Interview Coach</span>
            </h1>
            <p className="text-muted text-sm">Powered by Groq · Llama 3 70B · Free tier</p>
          </div>
          {messages.length > 0 && (
            <button id="clear-chat-btn" onClick={clearChat} className="btn-secondary" style={{ padding: "8px 16px", fontSize: "0.8rem" }}>
              🗑 Clear
            </button>
          )}
        </div>

        {/* Chat Area */}
        <div
          className="glass-card"
          style={{ flex: 1, overflowY: "auto", padding: 24, display: "flex", flexDirection: "column", gap: 16, marginBottom: 16 }}
        >
          {messages.length === 0 ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 24 }}>
              <div style={{ fontSize: "4rem" }}>🤖</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 8 }}>Your AI Placement Coach</div>
                <p className="text-muted text-sm" style={{ maxWidth: 400 }}>
                  Ask anything about DSA, System Design, HR rounds, aptitude, resume tips, and company-specific prep.
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="btn-secondary"
                    style={{ fontSize: "0.78rem", padding: "8px 14px" }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages
                .filter((m) => m.role !== "system")
                .map((m, i) => (
                  <div
                    key={i}
                    style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}
                  >
                    <div className={`chat-bubble ${m.role}`}>
                      {m.role === "assistant" && (
                        <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--accent-cyan-light)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                          AI Coach
                        </div>
                      )}
                      <div style={{ whiteSpace: "pre-wrap" }}>{m.content}</div>
                    </div>
                  </div>
                ))}
              {loading && (
                <div style={{ display: "flex", justifyContent: "flex-start" }}>
                  <div className="chat-bubble assistant" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className="spinner" style={{ borderTopColor: "var(--accent-cyan)" }} />
                    <span className="text-muted text-sm">Thinking…</span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {/* Input */}
        <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
          <input
            id="chat-input"
            className="input-field"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
            placeholder="Ask your interview coach… (Enter to send)"
            disabled={loading}
          />
          <button
            id="send-btn"
            className="btn-primary"
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            style={{ flexShrink: 0 }}
          >
            {loading ? <span className="spinner" /> : "Send →"}
          </button>
        </div>
      </div>
    </>
  );
}
