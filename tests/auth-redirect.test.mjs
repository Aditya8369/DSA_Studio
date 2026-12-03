import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTypeScript } from "./load-typescript.mjs";

const { getSafeRedirect } = await loadTypeScript("../src/lib/auth/redirect.ts");

test("allows internal workspace routes", () => {
  assert.equal(getSafeRedirect("/workspace"), "/workspace");
});

test("preserves query parameters", () => {
  assert.equal(getSafeRedirect("/workspace?tab=drafts"), "/workspace?tab=drafts");
});

test("preserves URL fragments", () => {
  assert.equal(getSafeRedirect("/practice#arrays"), "/practice#arrays");
});

test("rejects external URLs", () => {
  assert.equal(getSafeRedirect("https://evil.com"), "/");
});

test("rejects protocol-relative URLs", () => {
  assert.equal(getSafeRedirect("//evil.com"), "/");
});

test("rejects JavaScript URLs", () => {
  assert.equal(getSafeRedirect("javascript:alert(1)"), "/");
});

test("rejects backslash-based redirects", () => {
  assert.equal(getSafeRedirect("/\\evil.com"), "/");
});

test("rejects normalized external redirects", () => {
  assert.equal(getSafeRedirect("/a/..//evil.com"), "/");
});

test("rejects control characters", () => {
  assert.equal(getSafeRedirect("/\nevil.com"), "/");
});

test("prevents login redirect loops", () => {
  assert.equal(getSafeRedirect("/login"), "/");
});

test("prevents OAuth callback redirect loops", () => {
  assert.equal(getSafeRedirect("/auth/callback"), "/");
});

test("handles missing redirect destinations", () => {
  assert.equal(getSafeRedirect(null), "/");
  assert.equal(getSafeRedirect(undefined), "/");
  assert.equal(getSafeRedirect(""), "/");
});
