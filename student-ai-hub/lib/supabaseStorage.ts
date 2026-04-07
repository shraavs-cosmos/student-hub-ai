// lib/supabaseStorage.ts — helpers for the 'notes' storage bucket
import { supabase } from "./supabaseClient";

const BUCKET = "notes";

/**
 * Upload any file to the 'notes' bucket under userId/<timestamp>_<filename>
 * Returns the stored file path.
 */
export async function uploadNote(file: File, userId: string): Promise<string> {
  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${userId}/${Date.now()}_${safeFileName}`;

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (error) throw new Error(error.message);
  return data.path;
}

/**
 * Generate a temporary signed URL (valid for 1 hour) for a stored note.
 */
export async function getNoteSignedURL(filePath: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(filePath, 3600); // 3600 seconds = 1 hour

  if (error) throw new Error(error.message);
  return data.signedUrl;
}

/**
 * List all notes uploaded by a specific user.
 */
export async function listUserNotes(userId: string) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .list(userId, { sortBy: { column: "created_at", order: "desc" } });

  if (error) throw new Error(error.message);
  return data ?? [];
}

/**
 * Delete a note from storage.
 */
export async function deleteNote(filePath: string): Promise<void> {
  const { error } = await supabase.storage.from(BUCKET).remove([filePath]);
  if (error) throw new Error(error.message);
}
