/**
 * Builds the intro globe's land dots from public/data/land-dots.json (which the client world map
 * still uses at full detail). The globe is small and spinning, so it needs far fewer dots: each
 * dot is snapped to a coarser grid, duplicates are dropped, and the result is written as one flat
 * list of numbers [lng, lat, lng, lat, ...] rounded to 0.1 degree.
 *
 *   public/data/globe-dots.json       desktop (1.6 degree grid)
 *   public/data/globe-dots-lite.json  phones and touch tablets (2.5 degree grid)
 *
 * Run: node scripts/generate-globe-dots.mjs
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const DATA_DIR = fileURLToPath(new URL("../public/data/", import.meta.url));
const OUTPUTS = [
  { file: "globe-dots.json", grid: 1.6 },
  { file: "globe-dots-lite.json", grid: 2.5 },
];

const round1 = (value) => Math.round(value * 10) / 10;

const source = JSON.parse(await readFile(`${DATA_DIR}land-dots.json`, "utf8"));
if (!Array.isArray(source)) throw new Error("land-dots.json is not a list");

for (const { file, grid } of OUTPUTS) {
  const cells = new Set();
  const flat = [];
  for (const [lng, lat] of source) {
    const x = Math.round(lng / grid);
    const y = Math.round(lat / grid);
    const key = `${x},${y}`;
    if (cells.has(key)) continue;
    cells.add(key);
    flat.push(round1(x * grid), round1(y * grid));
  }
  const text = JSON.stringify(flat);
  await writeFile(`${DATA_DIR}${file}`, text);
  console.log(`${file}: ${flat.length / 2} dots, ${text.length} bytes`);
}
