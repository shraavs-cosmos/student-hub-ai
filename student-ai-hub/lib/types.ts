// lib/types.ts — Shared TypeScript types for student-ai-hub

export interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface Flashcard {
  id: number;
  question: string;
  answer: string;
}

export interface NoteFile {
  name: string;
  id: string;
  updated_at: string;
  created_at: string;
  last_accessed_at: string;
  metadata: Record<string, unknown>;
}

export interface Credential {
  id: string;
  email: string;
  created_at: string;
}

export interface UploadResult {
  path: string;
  signedUrl: string;
}
