// Pre-builds every photo at every width the site can request, as WebP, into public/_img,
// plus a tiny blurred preview of each (src/content/photo-placeholders.json) that shows
// instantly while the real photo loads. Runs before `next build` and `next dev`.
// Skips files that are already up to date.
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { allWidths } from "../src/lib/image-sizes.mjs";

const SRC = path.resolve("public/photos");
const OUT = path.resolve("public/_img");
const PLACEHOLDERS = path.resolve("src/content/photo-placeholders.json");
const SETTINGS = { quality: 64, effort: 5, smartSubsample: true, widths: allWidths };

// Changing the settings rebuilds everything.
const stampFile = path.join(OUT, ".settings.json");
const stamp = JSON.stringify(SETTINGS);
if ((await readFile(stampFile, "utf8").catch(() => "")) !== stamp) await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const mtime = (f) => stat(f).then((s) => s.mtimeMs, () => 0);
const files = (await readdir(SRC)).filter((f) => f.endsWith(".jpg")).sort();
const started = Date.now();
let made = 0;
const placeholders = {};

for (const file of files) {
  const name = file.replace(/\.jpg$/, "");
  const input = path.join(SRC, file);
  const inTime = await mtime(input);
  await Promise.all(
    allWidths.map(async (w) => {
      const out = path.join(OUT, `${name}-${w}.webp`);
      if ((await mtime(out)) > inTime) return;
      await sharp(input)
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: SETTINGS.quality, effort: SETTINGS.effort, smartSubsample: SETTINGS.smartSubsample })
        .toFile(out);
      made++;
    }),
  );
  const tiny = await sharp(input).rotate().resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
  placeholders[`/photos/${file}`] = `data:image/webp;base64,${tiny.toString("base64")}`;
}

await writeFile(stampFile, stamp);
const json = JSON.stringify(placeholders, null, 2) + "\n";
if ((await readFile(PLACEHOLDERS, "utf8").catch(() => "")) !== json) await writeFile(PLACEHOLDERS, json);
console.log(`images: ${made} built, ${files.length * allWidths.length - made} up to date (${Date.now() - started} ms)`);
