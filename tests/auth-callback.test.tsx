import { describe, expect, it, vi } from "vitest";
import { Route } from "../src/routes/auth.callback";

const mocks = vi.hoisted(() => ({
  getSupabaseServerClient: vi.fn(),
  exchangeCodeForSession: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({
    options,
  }),
}));

vi.mock("@/lib/auth/config", () => ({
  isAuthConfigured: true,
}));

vi.mock("@/lib/supabase/server", () => ({
  getSupabaseServerClient: mocks.getSupabaseServerClient,
}));

type CallbackHandler = (context: { request: Request }) => Response | Promise<Response>;

const handlers = (
  Route.options as unknown as {
    server: {
      handlers: Record<string, CallbackHandler>;
    };
  }
).server.handlers;

describe("OAuth callback HTTP methods", () => {
  it("does not exchange an OAuth code on HEAD requests", async () => {
    const request = new Request(
      "http://localhost:8080/auth/callback?code=test-code&next=%2Fworkspace",
      { method: "HEAD" },
    );

    const response = await handlers.HEAD({ request });

    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(response.headers.has("Set-Cookie")).toBe(false);

    expect(mocks.getSupabaseServerClient).not.toHaveBeenCalled();
    expect(mocks.exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it("preserves OAuth code exchange for GET requests", async () => {
    mocks.exchangeCodeForSession.mockResolvedValue({
      error: new Error("Mock exchange failure"),
    });

    mocks.getSupabaseServerClient.mockReturnValue({
      auth: {
        exchangeCodeForSession: mocks.exchangeCodeForSession,
      },
    });

    const request = new Request("http://localhost:8080/auth/callback?code=test-code", {
      method: "GET",
    });

    const response = await handlers.GET({ request });

    expect(mocks.exchangeCodeForSession).toHaveBeenCalledWith("test-code");

    expect(response.status).toBe(303);
    expect(response.headers.get("Location")).toContain("authentication_failed");
  });
});
