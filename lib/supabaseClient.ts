import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// We are putting the keys directly here to bypass the environment variable bug
const URL = "https://tbtjtwncpamvtekxizrj.supabase.co";
const KEY = "sb_publishable_vVHBkIEHhoMQWnxPBvko5w_Sdb7v2Ji";

export function createSupabaseClient(): SupabaseClient {
  return createClient(URL, KEY);
}

export function isSupabaseConfigured(): boolean {
  // Since we hardcoded them above, this is now always true!
  return true;
}
