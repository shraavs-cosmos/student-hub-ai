import Navbar from "@/components/Navbar";
import Link from "next/link";

const features = [
  {
    icon: "💬",
    title: "AI Interview Coach",
    description:
      "Chat with a Groq-powered LLM trained as a placement expert. Get answers on DSA, System Design, HR prep, and more — instantly.",
    href: "/chat",
    badge: "Groq · Llama 3 70B",
    badgeClass: "badge-violet",
    glow: "var(--accent-violet)",
  },
  {
    icon: "🃏",
    title: "Smart Flashcards",
    description:
      "Paste any text, job description, or notes. Our AI summarises it and generates interactive flip-card flashcards for quick revision.",
    href: "/flashcards",
    badge: "Hugging Face · BART + Flan-T5",
    badgeClass: "badge-cyan",
    glow: "var(--accent-cyan)",
  },
  {
    icon: "📁",
    title: "Upload Notes",
    description:
      "Drag and drop your PDFs, images, or docs. Files are stored securely in Supabase cloud storage with instant access via signed URLs.",
    href: "/upload",
    badge: "Supabase · notes bucket",
    badgeClass: "badge-violet",
    glow: "var(--accent-violet)",
  },
  {
    icon: "📊",
    title: "Placement Datasets",
    description:
      "Explore curated Kaggle datasets on campus placements, salary trends, and hiring patterns to understand what top companies look for.",
    href: "/datasets",
    badge: "Kaggle · Open Datasets",
    badgeClass: "badge-cyan",
    glow: "var(--accent-cyan)",
  },
];

const tips = [
  "Practice at least 2 LeetCode problems daily for 90 days before placements.",
  "STAR method (Situation, Task, Action, Result) is your best friend in HR rounds.",
  "System design interviews reward breadth — know CAP theorem, DB sharding, and caching.",
  "85%+ of off-campus rejections happen at the resume screening stage. Keep it concise.",
  "Mock interviews with peers are 10× more effective than solo practice.",
  "Know complexities: sorting algorithms, BFS/DFS, DP patterns cold.",
  "Aptitude: practice speed math, percentages, and seating arrangement daily.",
  "Research a company's tech stack before your interview — use it in your answers.",
];

const todayTip = tips[new Date().getDate() % tips.length];

const stats = [
  { value: "3 AI Models", label: "Integrated" },
  { value: "Free Tier", label: "No Credit Card" },
  { value: "100%", label: "Secure Storage" },
  { value: "Instant", label: "AI Responses" },
];

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        {/* ── Hero ── */}
        <section className="hero-bg" style={{ padding: "80px 24px 64px" }}>
          <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
            <span className="badge badge-violet" style={{ marginBottom: 20, display: "inline-flex" }}>
              🚀 AI-Powered Placement Prep
            </span>
            <h1
              className="gradient-text"
              style={{ fontSize: "clamp(2.4rem, 6vw, 4rem)", fontWeight: 900, lineHeight: 1.1, marginBottom: 20 }}
            >
              Crack Your Campus Placement with AI
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "1.15rem", maxWidth: 580, margin: "0 auto 36px", lineHeight: 1.7 }}>
              Generate flashcards from your notes, practice with an AI interview coach,
              store your documents securely, and explore real placement data — all in one platform.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/chat" className="btn-primary">
                💬 Start Coaching Session
              </Link>
              <Link href="/flashcards" className="btn-secondary">
                🃏 Generate Flashcards
              </Link>
            </div>
          </div>
        </section>

        {/* ── Stats Bar ── */}
        <section style={{ background: "var(--bg-secondary)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "24px" }}>
          <div style={{ maxWidth: 800, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, textAlign: "center" }}>
            {stats.map((s) => (
              <div key={s.label}>
                <div style={{ fontSize: "1.4rem", fontWeight: 800, background: "var(--gradient-hero)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  {s.value}
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Feature Cards ── */}
        <section className="page-container">
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", fontWeight: 800, marginBottom: 12 }}>
              Everything You Need to Get Placed
            </h2>
            <p className="text-muted">Four powerful tools, one platform.</p>
          </div>
          <div className="grid-2">
            {features.map((f) => (
              <Link
                key={f.href}
                href={f.href}
                style={{ textDecoration: "none" }}
              >
                <div
                  className="glass-card"
                  style={{ padding: 28, height: "100%", cursor: "pointer" }}
                >
                  <div style={{ fontSize: "2.2rem", marginBottom: 16 }}>{f.icon}</div>
                  <span className={`badge ${f.badgeClass}`} style={{ marginBottom: 12 }}>
                    {f.badge}
                  </span>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: 10, marginTop: 8 }}>
                    {f.title}
                  </h3>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: 1.7 }}>
                    {f.description}
                  </p>
                  <div style={{ marginTop: 20, color: "var(--accent-violet-light)", fontSize: "0.85rem", fontWeight: 600 }}>
                    Open →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Tip of the Day ── */}
        <section style={{ padding: "0 24px 80px" }}>
          <div
            style={{
              maxWidth: 800,
              margin: "0 auto",
              background: "linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.08))",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-xl)",
              padding: "32px 40px",
              display: "flex",
              gap: 24,
              alignItems: "flex-start",
            }}
          >
            <div style={{ fontSize: "2rem", flexShrink: 0 }}>💡</div>
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--accent-cyan-light)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                Placement Tip of the Day
              </div>
              <p style={{ fontSize: "1rem", color: "var(--text-primary)", lineHeight: 1.7 }}>{todayTip}</p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
