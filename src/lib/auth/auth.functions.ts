import { createServerFn } from "@tanstack/react-start";
import { isAuthConfigured } from "./config";
import { mapAuthUser } from "./user";
import type { AuthUser } from "./types";

export const getCurrentUser = createServerFn({
  method: "GET",
}).handler(async (): Promise<AuthUser | null> => {
  if (!isAuthConfigured) {
    return null;
  }

  const { getSupabaseServerClient } = await import("../supabase/server");

  const supabase = getSupabaseServerClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return mapAuthUser(user);
});
