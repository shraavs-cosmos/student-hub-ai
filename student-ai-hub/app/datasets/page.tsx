import Navbar from "@/components/Navbar";

const datasets = [
  {
    slug: "benroshan/factors-affecting-campus-placement",
    name: "Factors Affecting Campus Placement",
    author: "Ben Roshan",
    rows: "215",
    columns: "15",
    description: "Academic performance, work experience, and specialization vs placement status and salary. Classic binary classification dataset.",
    tags: ["Classification", "Salary Prediction", "MBA"],
    cols: ["gender", "ssc_p", "hsc_p", "degree_p", "workex", "etest_p", "mba_p", "status", "salary"],
  },
  {
    slug: "tejashvi14/engineering-placements-prediction",
    name: "Engineering Placements Prediction",
    author: "Tejashvi",
    rows: "2,966",
    columns: "9",
    description: "Engineering college placement data with CGPA, tier, internship experience, and offer details.",
    tags: ["Engineering", "CGPA", "Internship"],
    cols: ["cgpa", "resume_score", "projects", "workshops", "aptitude_score", "soft_skills", "extracurriculars", "placement_training", "placed"],
  },
  {
    slug: "nikhilroxtomar/placement-prediction",
    name: "Placement Prediction Dataset",
    author: "Nikhil Roxtomar",
    rows: "1,000",
    columns: "8",
    description: "Student attributes including IQ, CGPA, and profile scores mapped to placement outcomes.",
    tags: ["Prediction", "IQ Score", "Binary"],
    cols: ["cgpa", "iq", "profile_score", "internships", "projects", "workshops", "extra_curricular", "placement"],
  },
];

const cliSteps = [
  { cmd: "pip install kaggle", label: "Install Kaggle CLI" },
  { cmd: "mkdir -p ~/.kaggle && echo '{\"username\":\"<USER>\",\"key\":\"<KEY>\"}' > ~/.kaggle/kaggle.json", label: "Configure credentials" },
  { cmd: "kaggle datasets list -s \"campus placement\" --sort-by votes", label: "Search datasets" },
  { cmd: "./scripts/download-dataset.sh benroshan/factors-affecting-campus-placement", label: "Download a dataset" },
  { cmd: "python scripts/preview_dataset.py data/Placement_Data_Full_Class.csv", label: "Preview CSV" },
];

export default function DatasetsPage() {
  return (
    <>
      <Navbar />
      <main className="page-container">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">
            📊 <span className="gradient-text">Placement Datasets</span>
          </h1>
          <p className="page-subtitle">
            Curated Kaggle datasets on campus placements, salary trends, and hiring patterns — to understand what top companies look for.
          </p>
        </div>

        {/* Dataset Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 48 }}>
          {datasets.map((ds) => (
            <div key={ds.slug} className="glass-card" style={{ padding: 28 }}>
              <div className="flex-between" style={{ flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
                <div>
                  <h2 style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: 4 }}>{ds.name}</h2>
                  <div className="text-xs text-muted">by {ds.author}</div>
                </div>
                <a
                  href={`https://www.kaggle.com/datasets/${ds.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{ fontSize: "0.8rem", padding: "8px 14px" }}
                >
                  View on Kaggle →
                </a>
              </div>

              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: 1.7, marginBottom: 16 }}>
                {ds.description}
              </p>

              <div style={{ display: "flex", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>
                <div className="glass-card" style={{ padding: "10px 16px", textAlign: "center" }}>
                  <div style={{ fontWeight: 700, color: "var(--accent-violet-light)" }}>{ds.rows}</div>
                  <div className="text-xs text-muted">Rows</div>
                </div>
                <div className="glass-card" style={{ padding: "10px 16px", textAlign: "center" }}>
                  <div style={{ fontWeight: 700, color: "var(--accent-cyan-light)" }}>{ds.columns}</div>
                  <div className="text-xs text-muted">Columns</div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                {ds.tags.map((t) => <span key={t} className="badge badge-violet">{t}</span>)}
              </div>

              <div>
                <div className="text-xs text-muted" style={{ marginBottom: 8, fontWeight: 600 }}>KEY COLUMNS</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {ds.cols.map((c) => (
                    <code
                      key={c}
                      style={{
                        background: "var(--bg-secondary)",
                        border: "1px solid var(--border)",
                        borderRadius: 6,
                        padding: "3px 8px",
                        fontSize: "0.75rem",
                        color: "var(--accent-cyan-light)",
                        fontFamily: "monospace",
                      }}
                    >
                      {c}
                    </code>
                  ))}
                </div>
              </div>

              {/* Download command */}
              <div style={{ marginTop: 20, background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", padding: "12px 16px" }}>
                <div className="text-xs text-muted" style={{ marginBottom: 6, fontWeight: 600 }}>DOWNLOAD COMMAND</div>
                <code style={{ fontSize: "0.8rem", color: "var(--accent-cyan-light)", fontFamily: "monospace", wordBreak: "break-all" }}>
                  kaggle datasets download -d {ds.slug} -p data/ --unzip
                </code>
              </div>
            </div>
          ))}
        </div>

        {/* CLI Setup Steps */}
        <div style={{ marginBottom: 48 }}>
          <h2 style={{ fontWeight: 700, fontSize: "1.2rem", marginBottom: 20 }}>
            🛠️ Kaggle CLI Setup
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {cliSteps.map((step, i) => (
              <div
                key={i}
                className="glass-card"
                style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 16 }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    flexShrink: 0,
                    borderRadius: "50%",
                    background: "var(--gradient-hero)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                  }}
                >
                  {i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 4 }}>{step.label}</div>
                  <code style={{ fontSize: "0.82rem", color: "var(--accent-cyan-light)", fontFamily: "monospace", wordBreak: "break-all" }}>
                    {step.cmd}
                  </code>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tip */}
        <div
          className="glass-card"
          style={{
            padding: 24,
            borderLeft: "3px solid var(--accent-violet)",
            background: "linear-gradient(135deg, rgba(124,58,237,0.08), transparent)",
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 10 }}>💡 Production Tip</div>
          <p className="text-sm" style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>
            Kaggle datasets can be large — do not download them at runtime in serverless functions.
            Pre-process your CSVs locally, then store the analysis results in Supabase or serve them
            as static JSON files from your <code style={{ color: "var(--accent-cyan-light)" }}>public/</code> directory.
          </p>
        </div>
      </main>
    </>
  );
}
