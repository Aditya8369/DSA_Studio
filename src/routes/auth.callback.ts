import { createFileRoute } from "@tanstack/react-router";

import { isAuthConfigured } from "@/lib/auth/config";
import { getSafeRedirect } from "@/lib/auth/redirect";

export const Route = createFileRoute("/auth/callback")({
  server: {
    handlers: {
      HEAD: () =>
        new Response(null, {
          status: 204,
          headers: {
            "Cache-Control": "private, no-store",
            "Referrer-Policy": "no-referrer",
          },
        }),

      GET: async ({ request }) => {
        const url = new URL(request.url);

        const code = url.searchParams.get("code");

        const next = getSafeRedirect(url.searchParams.get("next"));

        function redirectTo(destination: string) {
          return new Response(null, {
            status: 303,
            headers: {
              Location: destination,
              "Cache-Control": "private, no-store",
              "Referrer-Policy": "no-referrer",
            },
          });
        }

        function redirectToLogin(error: string) {
          const params = new URLSearchParams({
            error,
            next,
          });

          return redirectTo(`/login?${params.toString()}`);
        }

        if (!isAuthConfigured) {
          return redirectToLogin("auth_unavailable");
        }

        const oauthError = url.searchParams.get("error");
        const oauthErrorCode = url.searchParams.get("error_code");

        if (oauthError || oauthErrorCode) {
          return redirectToLogin(
            oauthError === "access_denied" ? "oauth_cancelled" : "authentication_failed",
          );
        }

        if (!code) {
          return redirectToLogin("missing_code");
        }

        try {
          const { getSupabaseServerClient } = await import("@/lib/supabase/server");

          const supabase = getSupabaseServerClient();

          const { error } = await supabase.auth.exchangeCodeForSession(code);

          if (error) {
            return redirectToLogin("authentication_failed");
          }

          const {
            data: { user },
            error: userError,
          } = await supabase.auth.getUser();

          if (userError || !user) {
            const { error: signOutError } = await supabase.auth.signOut({
              scope: "local",
            });

            if (signOutError) {
              console.error("[Auth] Invalid session cleanup failed", {
                code: signOutError.code,
                status: signOutError.status,
              });
            }

            return redirectToLogin("invalid_session");
          }
          const { initializeProfile } = await import("@/lib/auth/profile.server");

          try {
            await initializeProfile(supabase, user);
          } catch {
            // Do not continue into private functionality
            // with an incomplete profile.
            const { error: signOutError } = await supabase.auth.signOut({
              scope: "local",
            });

            if (signOutError) {
              console.error("[Auth] Profile failure cleanup failed", {
                code: signOutError.code,
                status: signOutError.status,
              });
            }

            return redirectToLogin("profile_init_failed");
          }

          return redirectTo(next);
        } catch {
          return redirectToLogin("authentication_failed");
        }
      },
    },
  },
});
