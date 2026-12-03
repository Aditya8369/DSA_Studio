import { useEffect, useState, type ReactNode } from "react";

import { AuthContext } from "./auth-context";
import { isAuthConfigured } from "./config";
import { getSafeRedirect } from "./redirect";
import { mapAuthUser } from "./user";

import type { AuthStatus, AuthUser } from "./types";

import { getSupabaseBrowserClient } from "../supabase/client";

interface AuthProviderProps {
  children: ReactNode;
  initialUser: AuthUser | null;
}

export function AuthProvider({ children, initialUser }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(initialUser);

  const [status, setStatus] = useState<AuthStatus>(
    !isAuthConfigured ? "unavailable" : initialUser ? "authenticated" : "loading",
  );

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthConfigured) {
      return;
    }

    const supabase = getSupabaseBrowserClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ? mapAuthUser(session.user) : null;

      setUser(currentUser);

      setStatus(currentUser ? "authenticated" : "unauthenticated");

      setError(null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function signInWithGitHub(next = "/") {
    setError(null);

    if (!isAuthConfigured) {
      const message = "Authentication is not configured.";

      setError(message);
      throw new Error(message);
    }

    try {
      const supabase = getSupabaseBrowserClient();

      const callback = new URL("/auth/callback", window.location.origin);

      callback.searchParams.set("next", getSafeRedirect(next));

      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: {
          redirectTo: callback.toString(),
        },
      });

      if (authError) {
        throw authError;
      }
    } catch (err) {
      setError("Unable to sign in with GitHub.");
      throw err;
    }
  }

  async function signOut() {
    setError(null);

    try {
      const supabase = getSupabaseBrowserClient();

      const { error: authError } = await supabase.auth.signOut({
        scope: "local",
      });

      if (authError) {
        throw authError;
      }

      setUser(null);
      setStatus("unauthenticated");

      // Reload a public route and discard private in-memory state.
      window.location.replace("/");
    } catch (err) {
      setError("Unable to sign out. Please try again.");
      throw err;
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        error,
        isAuthenticated: status === "authenticated",
        isLoading: status === "loading",
        signInWithGitHub,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
