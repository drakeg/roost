import { createHash } from "node:crypto";
export const MAX_BRAND_IMAGE_BYTES = 256 * 1024;

// Only bounded raster PNGs; no SVG, remote URL or user-controlled path.
export async function readBrandImage(file, kind) {
  if (!file || file.size === 0) return undefined;
  if (!["logo", "favicon"].includes(kind) || file.type !== "image/png" ||
      typeof file.arrayBuffer !== "function" || file.size > MAX_BRAND_IMAGE_BYTES) {
    throw new Error("Choose a PNG image up to 256 KB.");
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length > MAX_BRAND_IMAGE_BYTES || bytes.length < 45 ||
      !bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ||
      bytes.readUInt32BE(8) !== 13 || bytes.toString("ascii", 12, 16) !== "IHDR") {
    throw new Error("Invalid PNG header.");
  }
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20);
  const max = kind === "favicon" ? 512 : 2048;
  if (!width || !height || width > max || height > max ||
      (kind === "favicon" && width !== height)) throw new Error("Invalid image dimensions.");
  // Walk bounded chunks; require image data and a terminal IEND.
  let offset = 8, hasData = false, ended = false;
  while (offset + 12 <= bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    const next = offset + 12 + length;
    if (next > bytes.length) throw new Error("Truncated PNG.");
    if (type === "IDAT" && length > 0) hasData = true;
    if (type === "IEND") {
      ended = length === 0 && next === bytes.length;
      break;
    }
    offset = next;
  }
  if (!hasData || !ended) throw new Error("Incomplete PNG.");
  return { bytes, version: createHash("sha256").update(bytes).digest("hex") };
}
