// lib/supabaseAdmin.ts — server-only client (uses SERVICE_ROLE key)
// ⚠️ Never import this file in client components or pages.
import { createClient } from "@supabase/supabase-js";

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder_service_key" // bypasses RLS — server only
);
