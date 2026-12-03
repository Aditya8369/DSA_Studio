import { createFileRoute, redirect, Outlet, useRouter } from "@tanstack/react-router";

import { getCurrentUser } from "@/lib/auth/auth.functions";
import { getSafeRedirect } from "@/lib/auth/redirect";
import { getAccessDecision } from "@/lib/auth/access";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    const user = await getCurrentUser();
    const access = getAccessDecision(user);

    if (!access.allowed) {
      throw redirect({
        to: access.redirectTo,
        search: {
          next: getSafeRedirect(location.href),
        },
      });
    }

    return {
      user: access.user,
    };
  },

  component: Outlet,
  errorComponent: AuthRouteError,
});

function AuthRouteError() {
  const router = useRouter();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h2 className="text-xl font-semibold">Unable to access your workspace</h2>

      <p className="text-sm text-muted-foreground">
        We couldn't load your workspace right now. Please try again.
      </p>

      <button
        type="button"
        onClick={() => void router.invalidate()}
        className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}
