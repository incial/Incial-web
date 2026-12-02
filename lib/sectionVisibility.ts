import type { SectionConfig } from "@/lib/dataLoader";

/** Admin visibility toggles by section id. A section that is missing from the map is visible. */
export type SectionsMap = Record<string, boolean>;

/** True unless the section, or any of the parent sections listed with it, is switched off. */
export function isSectionVisible(config: SectionsMap, ...ids: string[]): boolean {
  return ids.every((id) => config[id] !== false);
}

/**
 * The sections list with one section switched on or off, on top of `current` (the list as it is saved
 * right now). Every other section keeps its saved value, and a section that is not in the list yet is
 * added, so a toggle never undoes a change made somewhere else.
 */
export function withSectionEnabled(current: SectionConfig[], id: string, label: string, enabled: boolean): SectionConfig[] {
  return current.some((section) => section.id === id)
    ? current.map((section) => (section.id === id ? { ...section, enabled } : section))
    : [...current, { id, label, enabled }];
}

/**
 * Applies only the switches that were changed (`changes`: id -> enabled) on top of the saved list, so
 * saving one page of settings leaves sections changed elsewhere in the meantime alone.
 */
export function withSectionChanges(current: SectionConfig[], changes: Readonly<Record<string, boolean>>): SectionConfig[] {
  return current.map((section) => (section.id in changes ? { ...section, enabled: changes[section.id] } : section));
}
