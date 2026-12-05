import test from "node:test";
import assert from "node:assert/strict";
import { readBrandImage, MAX_BRAND_IMAGE_BYTES } from "../src/lib/brand-images.js";

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=", "base64");
const file = (bytes, type = "image/png") => new Blob([bytes], { type });

test("accepts bounded PNG and returns stable version", async () => {
  const result = await readBrandImage(file(png), "favicon");
  assert.deepEqual(result.bytes, png);
  assert.match(result.version, /^[a-f0-9]{64}$/);
  assert.equal((await readBrandImage(file(png), "logo")).version, result.version);
});
test("empty input preserves existing asset", async () => {
  assert.equal(await readBrandImage(file([]), "logo"), undefined);
  assert.equal(await readBrandImage(null, "logo"), undefined);
});
test("rejects incorrect type, malformed and oversized uploads", async () => {
  for (const value of [file(png, "image/svg+xml"), file(Buffer.from("<svg/>")), file(png.subarray(0, -5)), file(Buffer.alloc(MAX_BRAND_IMAGE_BYTES + 1))]) {
    await assert.rejects(readBrandImage(value, "logo"));
  }
});
test("rejects excessive dimensions and non-square favicon", async () => {
  const changed = Buffer.from(png);
  changed.writeUInt32BE(2049, 16);
  await assert.rejects(readBrandImage(file(changed), "logo"));
  changed.writeUInt32BE(2, 16);
  await assert.rejects(readBrandImage(file(changed), "favicon"));
});
