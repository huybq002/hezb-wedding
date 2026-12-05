import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/** Cookie-free anon client for public reads. Returns null when env is missing so callers can use fixtures. */
export function getPublicClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
