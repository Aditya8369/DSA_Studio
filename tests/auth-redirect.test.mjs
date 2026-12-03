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

test("rejects case-insensitive login aliases", () => {
  assert.equal(getSafeRedirect("/LOGIN"), "/");
  assert.equal(getSafeRedirect("/Login"), "/");
  assert.equal(getSafeRedirect("/LOGIN?next=/workspace"), "/");
});

test("rejects case-insensitive callback aliases", () => {
  assert.equal(getSafeRedirect("/AUTH/CALLBACK"), "/");
  assert.equal(getSafeRedirect("/Auth/Callback"), "/");
  assert.equal(getSafeRedirect("/AUTH/CALLBACK?code=test#section"), "/");
});

test("rejects auth routes with trailing slashes", () => {
  assert.equal(getSafeRedirect("/login/"), "/");
  assert.equal(getSafeRedirect("/LOGIN/"), "/");
  assert.equal(getSafeRedirect("/auth/callback/"), "/");
  assert.equal(getSafeRedirect("/AUTH/CALLBACK/"), "/");
});

test("rejects percent-encoded authentication route aliases", () => {
  assert.equal(getSafeRedirect("/%6Cogin"), "/");
  assert.equal(getSafeRedirect("/auth/%63allback"), "/");
});

test("preserves case, query parameters and fragments for allowed routes", () => {
  const destination = "/Practice?topic=Arrays#BinarySearch";

  assert.equal(getSafeRedirect(destination), destination);
  assert.equal(getSafeRedirect("/topics/login"), "/topics/login");
  assert.equal(getSafeRedirect("/login-help"), "/login-help");
});
