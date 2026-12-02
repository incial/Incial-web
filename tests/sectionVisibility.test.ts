import { describe, expect, it } from "vitest";
import { isSectionVisible, withSectionChanges, withSectionEnabled } from "@/lib/sectionVisibility";

const SECTIONS = [
  { id: "about", label: "About", enabled: true },
  { id: "about-awards", label: "Awards", enabled: false },
];

describe("isSectionVisible", () => {
  it("treats a section missing from the config as visible", () => {
    expect(isSectionVisible({}, "about-awards")).toBe(true);
  });

  it("hides a section that is switched off", () => {
    expect(isSectionVisible({ "about-awards": false }, "about-awards")).toBe(false);
  });

  it("hides a child when its parent is switched off", () => {
    expect(isSectionVisible({ client: false, "client-logos": true }, "client", "client-logos")).toBe(false);
  });
});

describe("withSectionEnabled", () => {
  it("changes only the named section and keeps the rest as saved", () => {
    const next = withSectionEnabled(SECTIONS, "about-awards", "Show awards", true);
    expect(next).toEqual([
      { id: "about", label: "About", enabled: true },
      { id: "about-awards", label: "Awards", enabled: true },
    ]);
  });

  it("adds a section that is not in the list yet", () => {
    const next = withSectionEnabled(SECTIONS, "about-team", "Show", false);
    expect(next).toHaveLength(3);
    expect(next[2]).toEqual({ id: "about-team", label: "Show", enabled: false });
  });

  it("does not mutate the list it was given", () => {
    withSectionEnabled(SECTIONS, "about", "About", false);
    expect(SECTIONS[0].enabled).toBe(true);
  });
});

describe("withSectionChanges", () => {
  it("applies only the changed switches, so a change made elsewhere is kept", () => {
    // another page switched "about" off after this page loaded; this page only changed the awards switch
    const saved = [
      { id: "about", label: "About", enabled: false },
      { id: "about-awards", label: "Awards", enabled: false },
    ];
    const next = withSectionChanges(saved, { "about-awards": true });
    expect(next.find((section) => section.id === "about")?.enabled).toBe(false);
    expect(next.find((section) => section.id === "about-awards")?.enabled).toBe(true);
  });
});
