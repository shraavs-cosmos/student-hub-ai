"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Navbar from "@/components/Navbar";
import { uploadNote, getNoteSignedURL, listUserNotes, deleteNote } from "@/lib/supabaseStorage";

const DEMO_USER_ID = "demo-user";

interface StoredFile {
  name: string;
  id: string;
  updated_at: string;
  metadata?: { size?: number; mimetype?: string };
}

function fileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (["pdf"].includes(ext ?? "")) return "📄";
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext ?? "")) return "🖼️";
  if (["doc", "docx"].includes(ext ?? "")) return "📝";
  if (["xls", "xlsx", "csv"].includes(ext ?? "")) return "📊";
  if (["ppt", "pptx"].includes(ext ?? "")) return "📋";
  if (["zip", "rar", "7z"].includes(ext ?? "")) return "🗜️";
  if (["mp4", "mov", "avi"].includes(ext ?? "")) return "🎬";
  if (["mp3", "wav"].includes(ext ?? "")) return "🎵";
  return "📁";
}

function formatBytes(bytes?: number) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export default function UploadPage() {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loadingFiles, setLoadingFiles] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function showToast(msg: string, type: "success" | "error" | "info") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 5000);
  }

  const loadFiles = useCallback(async () => {
    setLoadingFiles(true);
    try {
      const data = await listUserNotes(DEMO_USER_ID);
      setFiles(data as StoredFile[]);
    } catch {
      // bucket may not exist yet — show empty state
      setFiles([]);
    } finally {
      setLoadingFiles(false);
    }
  }, []);

  useEffect(() => { loadFiles(); }, [loadFiles]);

  async function handleUpload(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    const total = fileList.length;

    for (let i = 0; i < total; i++) {
      const file = fileList[i];
      setProgress(`Uploading ${i + 1} / ${total}: ${file.name}`);
      try {
        await uploadNote(file, DEMO_USER_ID);
        showToast(`✅ Uploaded: ${file.name}`, "success");
      } catch (err: unknown) {
        showToast(`❌ Failed: ${file.name} — ${err instanceof Error ? err.message : "Unknown error"}`, "error");
      }
    }

    setProgress("");
    setUploading(false);
    await loadFiles();
  }

  async function handleOpenFile(fileName: string) {
    try {
      // find full path from files list
      const url = await getNoteSignedURL(`${DEMO_USER_ID}/${fileName}`);
      window.open(url, "_blank");
    } catch {
      // try with just name
      showToast("Could not generate signed URL", "error");
    }
  }

  async function handleDelete(fileName: string) {
    if (!confirm(`Delete "${fileName}"?`)) return;
    try {
      await deleteNote(`${DEMO_USER_ID}/${fileName}`);
      showToast("File deleted", "info");
      await loadFiles();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    handleUpload(e.dataTransfer.files);
  }

  return (
    <>
      <Navbar />
      <main className="page-container">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">
            📁 <span className="gradient-text">Upload Notes</span>
          </h1>
          <p className="page-subtitle">
            Drag and drop any file — PDFs, images, docs, slides. Stored securely in Supabase{" "}
            <span className="badge badge-cyan" style={{ verticalAlign: "middle" }}>notes</span> bucket.
          </p>
        </div>

        {/* Drop Zone */}
        <div
          id="drop-zone"
          className={`drop-zone ${dragOver ? "drag-over" : ""}`}
          onDragEnter={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => !uploading && inputRef.current?.click()}
          style={{ marginBottom: 32 }}
        >
          <div style={{ fontSize: "3rem", marginBottom: 16 }}>{uploading ? "⏳" : "☁️"}</div>
          {uploading ? (
            <>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Uploading…</div>
              <p className="text-muted text-sm">{progress}</p>
              <div className="spinner" style={{ margin: "16px auto 0", borderTopColor: "var(--accent-cyan)" }} />
            </>
          ) : (
            <>
              <div style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 8 }}>
                {dragOver ? "Drop files here!" : "Drag & drop files here"}
              </div>
              <p className="text-muted text-sm">or click to browse — any file type, up to 50 MB per file</p>
              <button id="browse-btn" className="btn-primary" style={{ marginTop: 20 }} onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}>
                📂 Browse Files
              </button>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            multiple
            style={{ display: "none" }}
            onChange={(e) => handleUpload(e.target.files)}
          />
        </div>

        {/* File List */}
        <div>
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <h2 style={{ fontWeight: 700, fontSize: "1.1rem" }}>
              Your Uploaded Files{" "}
              {!loadingFiles && (
                <span className="badge badge-violet" style={{ marginLeft: 8 }}>{files.length}</span>
              )}
            </h2>
            <button id="refresh-btn" onClick={loadFiles} className="btn-secondary" style={{ padding: "8px 14px", fontSize: "0.8rem" }}>
              🔄 Refresh
            </button>
          </div>

          {loadingFiles ? (
            <div className="flex-center" style={{ padding: 60 }}>
              <span className="spinner" style={{ borderTopColor: "var(--accent-violet)", width: 32, height: 32, borderWidth: 3 }} />
            </div>
          ) : files.length === 0 ? (
            <div className="glass-card" style={{ padding: 48, textAlign: "center" }}>
              <div style={{ fontSize: "3rem", marginBottom: 12 }}>📭</div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>No files yet</div>
              <p className="text-muted text-sm">Upload your first note above to get started.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {files.map((f) => (
                <div
                  key={f.id}
                  className="glass-card"
                  style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 16 }}
                >
                  <div style={{ fontSize: "1.6rem", flexShrink: 0 }}>{fileIcon(f.name)}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: "0.9rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {f.name}
                    </div>
                    <div className="text-xs text-muted" style={{ marginTop: 2 }}>
                      {formatDate(f.updated_at)}
                      {f.metadata?.size ? ` · ${formatBytes(f.metadata.size)}` : ""}
                      {f.metadata?.mimetype ? ` · ${f.metadata.mimetype}` : ""}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <button
                      id={`open-${f.id}`}
                      onClick={() => handleOpenFile(f.name)}
                      className="btn-secondary"
                      style={{ fontSize: "0.78rem", padding: "6px 12px" }}
                    >
                      🔗 Open
                    </button>
                    <button
                      id={`delete-${f.id}`}
                      onClick={() => handleDelete(f.name)}
                      className="btn-secondary"
                      style={{ fontSize: "0.78rem", padding: "6px 12px", borderColor: "rgba(239,68,68,0.3)", color: "#fca5a5" }}
                    >
                      🗑
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info box */}
        <div className="glass-card" style={{ padding: 20, marginTop: 32, display: "flex", gap: 16, alignItems: "flex-start" }}>
          <span style={{ fontSize: "1.2rem" }}>🔒</span>
          <p className="text-sm text-muted" style={{ lineHeight: 1.7 }}>
            Files are stored in the private <strong style={{ color: "var(--text-primary)" }}>notes</strong> Supabase bucket.
            Access is via signed URLs valid for 1 hour. Make sure to create the bucket in your Supabase dashboard and add an INSERT policy for the anon key.
          </p>
        </div>
      </main>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.msg}
        </div>
      )}
    </>
  );
}
