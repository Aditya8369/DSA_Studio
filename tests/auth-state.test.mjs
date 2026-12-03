import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTypeScript } from "./load-typescript.mjs";

const { resolveSessionState } = await loadTypeScript("../src/lib/auth/session-state.ts");

const mockUser = {
  id: "test-user-id",
  email: "test@example.com",
  name: "Test User",
  avatarUrl: null,
  username: "testuser",
};

test("valid user produces authenticated state", () => {
  const result = resolveSessionState(mockUser);

  assert.equal(result.status, "authenticated");
  assert.deepEqual(result.user, mockUser);
});

test("missing session produces guest state", () => {
  const result = resolveSessionState(null);

  assert.equal(result.status, "unauthenticated");
  assert.equal(result.user, null);
});

test("sign-out removes authenticated user state", () => {
  const signedIn = resolveSessionState(mockUser);
  const signedOut = resolveSessionState(null);

  assert.equal(signedIn.status, "authenticated");
  assert.equal(signedOut.status, "unauthenticated");
  assert.equal(signedOut.user, null);
});

test("updated user information is preserved", () => {
  const updatedUser = {
    ...mockUser,
    name: "Updated User",
  };

  const result = resolveSessionState(updatedUser);

  assert.equal(result.user.name, "Updated User");
  assert.equal(result.status, "authenticated");
});
