import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";

import { getCurrentUser } from "@/lib/auth/auth.functions";
import { getSafeRedirect } from "@/lib/auth/redirect";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    const user = await getCurrentUser();

    if (!user) {
      throw redirect({
        to: "/login",
        search: {
          next: getSafeRedirect(location.href),
        },
      });
    }

    return { user };
  },

  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return <Outlet />;
}
