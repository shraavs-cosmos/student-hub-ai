"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";

type Mode = "login" | "register";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);

  function showToast(msg: string, type: "success" | "error" | "info") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "register") {
        const res = await fetch("/api/credentials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Registration failed");
        localStorage.setItem("user", JSON.stringify(data.user));
        showToast("Account created successfully! Welcome aboard 🎉", "success");
        setEmail(""); setPassword("");
      } else {
        const res = await fetch(`/api/credentials?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Login failed");
        localStorage.setItem("user", JSON.stringify(data.user));
        showToast(`Welcome back, ${data.user.email}! 👋`, "success");
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="page-container" style={{ maxWidth: 480 }}>
        {/* Header */}
        <div className="page-header" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: 16 }}>🔐</div>
          <h1 className="page-title gradient-text">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="page-subtitle">
            {mode === "login"
              ? "Sign in to access your AI coaching tools"
              : "Join Student AI Hub and start your placement prep"}
          </p>
        </div>

        {/* Form Card */}
        <div className="glass-card" style={{ padding: 32 }}>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: 8, color: "var(--text-secondary)" }}>
                Email Address
              </label>
              <input
                id="email"
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: 8, color: "var(--text-secondary)" }}>
                Password {mode === "register" && <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(min 8 characters)</span>}
              </label>
              <input
                id="password"
                type="password"
                className="input-field"
                placeholder={mode === "register" ? "Create a strong password" : "Your password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={mode === "register" ? 8 : 1}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
              />
            </div>

            <button
              id="submit-btn"
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ justifyContent: "center", marginTop: 4 }}
            >
              {loading ? <><span className="spinner" /> Processing…</> : mode === "login" ? "Sign In →" : "Create Account →"}
            </button>
          </form>

          <div style={{ marginTop: 24, paddingTop: 24, borderTop: "1px solid var(--border)", textAlign: "center" }}>
            <span style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
              {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button
              id="toggle-mode-btn"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent-violet-light)", fontWeight: 600, fontSize: "0.875rem" }}
            >
              {mode === "login" ? "Register here" : "Sign in instead"}
            </button>
          </div>
        </div>

        {/* Security note */}
        <p style={{ textAlign: "center", marginTop: 20, fontSize: "0.78rem", color: "var(--text-muted)" }}>
          🔒 Passwords are hashed with bcrypt (cost 12) and stored in Supabase.
        </p>
      </main>

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          <span>{toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️"}</span>
          {toast.msg}
        </div>
      )}
    </>
  );
}
