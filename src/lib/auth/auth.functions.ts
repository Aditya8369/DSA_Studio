import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";

import { isAuthConfigured } from "./config";
import { mapAuthUser } from "./user";
import { authMiddleware } from "./auth.middleware";

import type { AuthUser } from "./types";

export const getCurrentUser = createServerFn({
  method: "GET",
}).handler(async (): Promise<AuthUser | null> => {
  setResponseHeader("Cache-Control", "private, no-store");

  if (!isAuthConfigured) {
    return null;
  }

  try {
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
  } catch {
    return null;
  }
});

export const getPrivateUser = createServerFn({
  method: "GET",
})
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AuthUser> => {
    return mapAuthUser(context.user);
  });
