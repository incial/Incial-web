"use client";

import { useEffect, useState } from "react";
import { Label, Spinner, Switch } from "@heroui/react";
import { apiGetSection, apiSaveSection } from "@/lib/adminApi";
import type { SectionsConfig } from "@/lib/dataLoader";
import { toast } from "sonner";
import { withSectionEnabled } from "@/lib/sectionVisibility";

interface SectionVisibilityToggleProps {
  sectionId: string;
  label?: string;
}

/** A switch that shows or hides one section of the public website. */
export default function SectionVisibilityToggle({ sectionId, label = "Visible on website" }: SectionVisibilityToggleProps) {
  const [data, setData] = useState<SectionsConfig | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiGetSection<SectionsConfig>("sections")
      .then(setData)
      .catch(() => {});
  }, []);

  const isEnabled = data?.sections.find((section) => section.id === sectionId)?.enabled ?? true;

  async function handleChange(next: boolean) {
    if (!data) return;
    setSaving(true);
    try {
      // this switch changes only its own section, on top of the list as saved right now: the page holds
      // several switches, and a copy loaded earlier would undo what the others changed since
      const latest = await apiGetSection<SectionsConfig>("sections");
      const sections = withSectionEnabled(latest.sections, sectionId, label, next);

      await apiSaveSection("sections", { sections });
      setData({ sections });
      toast.success(next ? `${label}: shown.` : `${label}: hidden.`);
    } catch {
      toast.error("Failed to update visibility.");
    } finally {
      setSaving(false);
    }
  }

  if (!data) return <Spinner size="sm" />;

  return (
    // Switch.Content is the clickable part in HeroUI 3, so the track sits inside it with the label
    <Switch isSelected={isEnabled} isDisabled={saving} onChange={handleChange}>
      <Switch.Content className="flex cursor-pointer items-center gap-3">
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Label className="cursor-pointer">{label}</Label>
      </Switch.Content>
    </Switch>
  );
}
