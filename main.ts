import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// One Egg, One Legendary Breakfast — entry writer.
// Copies the shipped breakfast plate photo byte-identically to /output/entry.png.
const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "assets", "plate.png");
const out = join("/output", "entry.png");

mkdirSync("/output", { recursive: true });
const bytes = readFileSync(src);
if (bytes.length === 0 || bytes.length > 1048576) {
  throw new Error(`plate.png must be non-empty and at most 1048576 bytes, got ${bytes.length}`);
}
// Self-check: the asset must be a whole PNG no larger than 1024x1024.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!bytes.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error("plate.png is not a PNG file");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`plate.png is ${width}x${height}, over the 1024x1024 cap`);
}
copyFileSync(src, out);
// Verify the written output is byte-identical to the shipped asset.
const written = readFileSync(out);
if (!written.equals(bytes)) {
  throw new Error("output differs from the shipped asset");
}
console.log(`wrote ${out} (${bytes.length} bytes, ${width}x${height})`);
