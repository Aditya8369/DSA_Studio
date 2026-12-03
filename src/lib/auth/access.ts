import type { AuthUser } from "./types";

export function getAccessDecision(user: AuthUser | null) {
  if (!user) {
    return {
      allowed: false as const,
      redirectTo: "/login" as const,
    };
  }

  return {
    allowed: true as const,
    user,
  };
}
