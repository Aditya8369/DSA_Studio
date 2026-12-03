import { createServerClient } from "@supabase/ssr";

import { getCookies, setCookie, setResponseHeader } from "@tanstack/react-start/server";

import { supabaseUrl, supabaseKey, isAuthConfigured } from "../auth/config";

export function getSupabaseServerClient() {
  if (!isAuthConfigured) {
    throw new Error("Supabase authentication is not configured.");
  }

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return Object.entries(getCookies()).map(([name, value]) => ({
          name,
          value,
        }));
      },

      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value, options }) => {
          setCookie(name, value, options);
        });

        Object.entries(headers ?? {}).forEach(([name, value]) => {
          setResponseHeader(name, value);
        });
      },
    },
  });
}
