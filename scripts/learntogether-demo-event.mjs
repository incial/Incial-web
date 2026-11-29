// Usage: node scripts/learntogether-demo-event.mjs [--apply] [--disable | --enable]
//
// Adds a demo event to the LearnTogether content in the database (the "learntogether" row of the
// ContentDocument table that /learn-together and /admin/learntogether read), or switches it on or
// off. The demo has a fixed id, so running this again updates it instead of adding a second one.
//
//   (no flags)   report what would change; nothing is written
//   --apply      write it: the demo event is added (or refreshed) and shown
//   --disable    with --apply, keep the demo event but hide it from the page
//   --enable     with --apply, show it again
//
// Before writing, the current LearnTogether document is copied to data/.backups/<timestamp>/.
// The database address is read from DATABASE_URL (.env.local, then .env) and is never printed.
// The same switch is in the admin: each event in /admin/learntogether has "Show on the page".
import fs from "fs";
import path from "path";
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

const KEY = "learntogether";
const DEMO_ID = "demo-event-web-sprint";

/** The demo event: a workshop with a photo already on the site (public/images). */
const DEMO_EVENT = {
  id: DEMO_ID,
  title: "Weekend Web Build Sprint (demo)",
  date: "July 2026",
  location: "Incial Studio, Kanjirappally",
  summary:
    "Demo event: four weekends where learners planned, designed and shipped a real website together, from first wireframe to a live launch.",
  img: "/images/services/service-agency.jpg",
  enabled: true,
};

const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const DISABLE = args.includes("--disable");
const ENABLE = args.includes("--enable");
if (DISABLE && ENABLE) {
  console.error("Use --disable or --enable, not both.");
  process.exit(1);
}

const root = process.cwd();
if (!fs.existsSync(path.join(root, "data"))) {
  console.error("Run this from the project folder (data/ was not found).");
  process.exit(1);
}
config({ path: path.join(root, ".env.local"), quiet: true });
config({ path: path.join(root, ".env"), quiet: true });
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (.env.local or .env), so there is no database to write to.");
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);

const rows = await sql`SELECT "data" FROM "ContentDocument" WHERE "key" = ${KEY}`;
if (rows.length === 0) {
  console.error(`The database has no "${KEY}" content yet. Open /learn-together once on the live site (it copies the file in) or save it from the admin, then run this again.`);
  process.exit(1);
}
const current = rows[0].data;
const events = Array.isArray(current.events) ? current.events : [];
const existing = events.find((event) => event && event.id === DEMO_ID);

let next;
let summary;
if (DISABLE || ENABLE) {
  if (!existing) {
    console.error("There is no demo event to switch yet: run with --apply first to add it.");
    process.exit(1);
  }
  next = events.map((event) => (event.id === DEMO_ID ? { ...event, enabled: ENABLE } : event));
  summary = `${ENABLE ? "Show" : "Hide"} the demo event "${existing.title}".`;
} else {
  // a fresh copy first in the list (the newest event leads), replacing any earlier demo
  next = [DEMO_EVENT, ...events.filter((event) => event && event.id !== DEMO_ID)];
  summary = existing ? `Refresh the demo event "${DEMO_EVENT.title}" (and show it).` : `Add the demo event "${DEMO_EVENT.title}" at the top of ${events.length} event(s).`;
}

console.log(summary);
if (!APPLY) {
  console.log("Dry run: nothing was written. Run again with --apply to write it.");
  process.exit(0);
}

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupDir = path.join(root, "data", ".backups", stamp);
fs.mkdirSync(backupDir, { recursive: true });
fs.writeFileSync(path.join(backupDir, `${KEY}.json`), JSON.stringify(current, null, 2));

const updated = { ...current, events: next };
await sql`UPDATE "ContentDocument" SET "data" = ${JSON.stringify(updated)}::jsonb, "updatedAt" = CURRENT_TIMESTAMP WHERE "key" = ${KEY}`;
console.log(`Done. The previous content was saved to data/.backups/${stamp}/${KEY}.json.`);
console.log("The live page picks it up within a minute (the public content is cached for up to 60 seconds).");
