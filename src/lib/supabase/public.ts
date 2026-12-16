import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/cms/config";

/** Anonymous client for public pages. No cookies, so its results can be cached and shared. */
export function createPublicClient() {
  const { url, anon } = supabaseEnv();
  return createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
