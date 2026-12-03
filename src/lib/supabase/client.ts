import { createBrowserClient } from "@supabase/ssr";
import { supabaseUrl, supabaseKey, isAuthConfigured } from "../auth/config";

export function getSupabaseBrowserClient() {
  if (!isAuthConfigured) {
    throw new Error("Supabase authentication is not configured.");
  }

  return createBrowserClient(supabaseUrl, supabaseKey);
}
