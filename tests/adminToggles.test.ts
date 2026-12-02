import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..");

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) out.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(name)) out.push(full);
  }
  return out;
}

const isAdmin = (file: string) => /[\/](\(admin\)|admin)[\/]/.test(file) && !file.includes(`${path.sep}lib${path.sep}`);

/** Every visibility switch id shown in the admin panel: <SectionVisibilityToggle sectionId="..."> and the saved list. */
function adminToggleIds(): string[] {
  const ids = new Set<string>();
  for (const file of [...sourceFiles(path.join(ROOT, "app", "(admin)")), ...sourceFiles(path.join(ROOT, "components", "admin"))]) {
    for (const match of readFileSync(file, "utf8").matchAll(/sectionId="([a-z-]+)"/g)) ids.add(match[1]);
  }
  const saved = JSON.parse(readFileSync(path.join(ROOT, "data", "sections.json"), "utf8")) as { sections: Array<{ id: string }> };
  for (const section of saved.sections) ids.add(section.id);
  return [...ids];
}

/** The public site's code that reads the switches (everything except the admin panel and generated files). */
function publicSource(): string {
  const dirs = ["app", "components", "lib", "hooks"].map((dir) => path.join(ROOT, dir));
  return dirs
    .flatMap((dir) => sourceFiles(dir))
    .filter((file) => !isAdmin(file) && !file.includes(`${path.sep}generated${path.sep}`))
    .filter((file) => !file.endsWith("sectionVisibility.ts"))
    .map((file) => readFileSync(file, "utf8"))
    .filter((text) => text.includes("sectionsConfig") || text.includes("isSectionVisible") || text.includes("sectionId:"))
    .join("\n");
}

// the home hero holds the whole home page together, so it cannot be switched off (see the settings page)
const NEVER_SWITCHED_OFF = new Set(["scrolling"]);

describe("admin visibility switches", () => {
  const source = publicSource();

  it.each(adminToggleIds().filter((id) => !NEVER_SWITCHED_OFF.has(id)))("%s is read by the public site", (id) => {
    expect(source).toContain(`"${id}"`);
  });
});
