import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";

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
});
