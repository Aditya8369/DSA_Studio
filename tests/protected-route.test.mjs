import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTypeScript } from "./load-typescript.mjs";

const { getAccessDecision } = await loadTypeScript("../src/lib/auth/access.ts");

const { getSafeRedirect } = await loadTypeScript("../src/lib/auth/redirect.ts");

const user = {
  id: "test-user",
  email: null,
  name: "Test User",
  avatarUrl: null,
  username: "testuser",
};

test("guest cannot access private workspace", () => {
  const result = getAccessDecision(null);

  assert.equal(result.allowed, false);
  assert.equal(result.redirectTo, "/login");
});

test("authenticated user can access workspace", () => {
  const result = getAccessDecision(user);

  assert.equal(result.allowed, true);
  assert.deepEqual(result.user, user);
});

test("lost session removes private access", () => {
  assert.equal(getAccessDecision(user).allowed, true);
  assert.equal(getAccessDecision(null).allowed, false);
});

test("preserves intended destination after login", () => {
  assert.equal(getSafeRedirect("/workspace?tab=drafts"), "/workspace?tab=drafts");
});

test("rejects malicious intended destination", () => {
  assert.equal(getSafeRedirect("https://evil.com"), "/");
});
