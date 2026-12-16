import test from "node:test";
import assert from "node:assert/strict";
import { checkUpload, MB } from "../../src/lib/cms/media-rules";
import { slugify, SLUG_RE } from "../../src/lib/cms/slug";

test("slugify", () => {
  assert.equal(slugify("Hello, World! & Friends"), "hello-world-and-friends");
  assert.equal(slugify("  --  "), "untitled");
  assert.equal(slugify("Café Ñandú"), "cafe-nandu");
  assert.ok(SLUG_RE.test(slugify("A".repeat(300))));
  assert.ok(slugify("A".repeat(300)).length <= 80);
});
test("upload rules", () => {
  assert.equal(checkUpload("image/png", 1000).ok, true);
  assert.equal(checkUpload("image/svg+xml", 1000).ok, false); // svg can carry scripts
  assert.equal(checkUpload("text/html", 1000).ok, false);
  assert.equal(checkUpload("image/jpeg", 11 * MB).ok, false);
  assert.equal(checkUpload("video/mp4", 200 * MB).ok, true);
  assert.equal(checkUpload("video/mp4", 301 * MB).ok, false);
  assert.equal(checkUpload("image/png", 0).ok, false);
});
