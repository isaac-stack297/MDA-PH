import test from "node:test";
import assert from "node:assert/strict";
import Module from "node:module";
// "server-only" throws outside Next; neutralise it for tests.
const orig = (Module as any)._load;
(Module as any)._load = function (req: string, ...a: any[]) { return req === "server-only" ? {} : orig.call(this, req, ...a); };
process.env.R2_PUBLIC_BASE_URL = "https://media.example.org/";

test("sanitizer", async () => {
  const { sanitizeArticle } = await import("../../src/lib/cms/sanitize");
  const bad = '<p onclick="x()">Hi<script>alert(1)</script></p><a href="javascript:alert(1)">x</a><img src="https://evil.com/a.png"><img src="https://media.example.org/a.webp" alt="ok" onerror="x"><iframe src="https://evil"></iframe><video src="https://media.example.org/v.mp4"></video><video src="https://evil.com/v.mp4"></video>';
  const out = sanitizeArticle(bad);
  assert.ok(!/script|onclick|onerror|javascript:|iframe|evil/i.test(out), out);
  assert.ok(out.includes("https://media.example.org/a.webp"));
  assert.ok(out.includes("https://media.example.org/v.mp4"));
  const link = sanitizeArticle('<a href="https://x.org">x</a>');
  assert.ok(link.includes('rel="noopener noreferrer nofollow"') && link.includes('target="_blank"'));
  assert.ok(sanitizeArticle('<h2>T</h2><ul><li>a</li></ul>').includes("<h2>T</h2>"));
});
test("media url allowlist", async () => {
  const { isAllowedMediaUrl } = await import("../../src/lib/cms/sanitize");
  assert.equal(isAllowedMediaUrl("https://media.example.org/x.png"), true);
  assert.equal(isAllowedMediaUrl("https://media.example.org.evil.com/x.png"), false);
  assert.equal(isAllowedMediaUrl("//evil.com/x.png"), false);
  assert.equal(isAllowedMediaUrl("data:image/png;base64,AAA"), false);
  assert.equal(isAllowedMediaUrl(null), false);
});
