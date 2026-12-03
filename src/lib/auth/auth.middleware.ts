import { createMiddleware } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";

import { isAuthConfigured } from "./config";

export const authMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  setResponseHeader("Cache-Control", "private, no-store");

  if (!isAuthConfigured) {
    throw new Error("Authentication is unavailable.");
  }

  const { getSupabaseServerClient } = await import("../supabase/server");

  const supabase = getSupabaseServerClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Authentication required.");
  }

  return next({
    context: {
      user,
      supabase,
    },
  });
});
