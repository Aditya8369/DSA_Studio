import type { AuthUser, AuthStatus } from "./types";

export function resolveSessionState(user: AuthUser | null): {
  user: AuthUser | null;
  status: AuthStatus;
} {
  return {
    user,
    status: user ? "authenticated" : "unauthenticated",
  };
}
