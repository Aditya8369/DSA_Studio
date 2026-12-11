import assert from "node:assert/strict";
import test from "node:test";
import { loadTypeScript } from "./load-typescript.mjs";

const { secureResponse } = await loadTypeScript("../src/lib/response-security.ts");

test("sets document safeguards while preserving existing policy and streamed content", async () => {
  const response = secureResponse(
    new Request("https://studio.example/visualizations"),
    new Response("<h1>Lab</h1>", {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy": "img-src 'self'",
      },
    }),
  );
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(response.headers.get("X-Frame-Options"), "DENY");
  assert.equal(response.headers.get("Strict-Transport-Security"), "max-age=31536000");
  assert.match(response.headers.get("Content-Security-Policy"), /img-src 'self'/);
  assert.match(response.headers.get("Content-Security-Policy"), /frame-ancestors 'none'/);
  assert.equal(await response.text(), "<h1>Lab</h1>");
});

test("retains OAuth redirects, separate cookies, and no-store headers", () => {
  const response = secureResponse(
    new Request("http://localhost/auth/callback"),
    new Response(null, {
      status: 303,
      headers: [
        ["Location", "/workspace"],
        ["Cache-Control", "private, no-store"],
        ["Referrer-Policy", "no-referrer"],
        ["Set-Cookie", "session.0=one; Path=/; HttpOnly"],
        ["Set-Cookie", "session.1=two; Path=/; HttpOnly"],
      ],
    }),
  );
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("Location"), "/workspace");
  assert.equal(response.headers.get("Cache-Control"), "private, no-store");
  assert.equal(response.headers.get("Referrer-Policy"), "no-referrer");
  assert.equal(response.headers.get("Strict-Transport-Security"), null);
  assert.equal(response.headers.get("Content-Security-Policy"), null);
  assert.equal(response.headers.getSetCookie().length, 2);
});
