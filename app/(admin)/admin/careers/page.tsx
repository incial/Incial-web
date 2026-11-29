"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { AdminApiError, apiGetSection, apiSaveSection } from "@/lib/adminApi";
import type { CareerRole, CareersContent } from "@/lib/dataLoader";
import { DEFAULT_CAREERS, mergeCareers } from "@/lib/siteContent";
import { AddButton, Entry, EntryActions, move, newId } from "@/components/admin/ListControls";
import { ConfirmModal, EmptyState, LoadingState, PageHeader, Panel, SaveButton, TextInput, ToggleSwitch } from "@/components/admin/ui";

type PendingDelete = { list: "roles" | "perks"; index: number };

/** The careers page: its open roles (each with an apply link) and the "Life at Incial" perks. */
export default function CareersAdminPage() {
  const [data, setData] = useState<CareersContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  useEffect(() => {
    apiGetSection<CareersContent>("careers")
      .then((value) => setData(mergeCareers(value)))
      .catch(() => setData(DEFAULT_CAREERS));
  }, []);

  if (!data) return <LoadingState />;
  const current = data;

  function change(patch: Partial<CareersContent>) {
    setData((value) => (value ? { ...value, ...patch } : value));
  }

  function changeRole(index: number, patch: Partial<CareerRole>) {
    change({ roles: current.roles.map((role, i) => (i === index ? { ...role, ...patch } : role)) });
  }

  async function save(next: CareersContent = current, message = "Careers saved.") {
    setSaving(true);
    try {
      await apiSaveSection("careers", next);
      toast.success(message);
    } catch (error) {
      const detail = error instanceof AdminApiError ? error.details?.[0] : undefined;
      toast.error(detail ? `${detail.path}: ${detail.message}` : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    const { list, index } = pendingDelete;
    const next = { ...current, [list]: current[list].filter((_, i) => i !== index) } as CareersContent;
    setData(next);
    setPendingDelete(null);
    void save(next, list === "roles" ? "Role deleted." : "Perk deleted.");
  }

  const pendingName = pendingDelete
    ? pendingDelete.list === "roles"
      ? current.roles[pendingDelete.index]?.title || "Untitled role"
      : current.perks[pendingDelete.index] || "This perk"
    : "";

  return (
    <div>
      <PageHeader
        title="Careers page"
        description="Open roles and the perks under “Life at Incial”. The careers email and LinkedIn page are set in Contact & links."
        primary={<SaveButton saving={saving} onPress={() => void save()} />}
      />

      <div className="flex flex-col gap-6">
        <Panel
          title={`Open roles (${current.roles.length})`}
          description="With no roles shown, the page invites open applications instead. Apply opens the role's link, or emails the careers address when it has none."
          actions={
            <AddButton
              label="Add role"
              onPress={() =>
                change({ roles: [{ id: newId(), title: "", department: "", location: "", type: "Full-time", applyUrl: "", enabled: true }, ...current.roles] })
              }
            />
          }
        >
          {current.roles.length === 0 ? (
            <EmptyState>No open roles.</EmptyState>
          ) : (
            <div className="flex flex-col gap-4">
              {current.roles.map((role, index) => (
                <Entry key={role.id}>
                  <div className="grid gap-3 @2xl:grid-cols-2">
                    <TextInput label="Role title" value={role.title} onChange={(value) => changeRole(index, { title: value })} placeholder="Frontend Developer" />
                    <TextInput label="Team" value={role.department} onChange={(value) => changeRole(index, { department: value })} placeholder="Technology" />
                    <TextInput label="Location" value={role.location} onChange={(value) => changeRole(index, { location: value })} placeholder="Kanjirappally / Remote" />
                    <TextInput label="Type" value={role.type} onChange={(value) => changeRole(index, { type: value })} placeholder="Full-time" />
                  </div>
                  <TextInput
                    label="Apply link (optional)"
                    value={role.applyUrl}
                    onChange={(value) => changeRole(index, { applyUrl: value })}
                    placeholder="https://forms.gle/..."
                    description="A form or job post. Leave empty to have applicants email the careers address."
                  />
                  <ToggleSwitch
                    label="Show on the page"
                    description="Switch off to hide this role without deleting it."
                    isSelected={role.enabled !== false}
                    onChange={(value) => changeRole(index, { enabled: value })}
                  />
                  <EntryActions
                    index={index}
                    count={current.roles.length}
                    onMove={(by) => change({ roles: move(current.roles, index, by) })}
                    onRemove={() => setPendingDelete({ list: "roles", index })}
                  />
                </Entry>
              ))}
            </div>
          )}
        </Panel>

        <Panel
          title={`Perks (${current.perks.length})`}
          description="The cards under “Life at Incial”, one line each."
          actions={<AddButton label="Add perk" onPress={() => change({ perks: [...current.perks, ""] })} />}
        >
          <div className="flex flex-col gap-3">
            {current.perks.map((perk, index) => (
              <Entry key={`perk-${index}`}>
                <TextInput label={`Perk ${index + 1}`} value={perk} onChange={(value) => change({ perks: current.perks.map((item, i) => (i === index ? value : item)) })} />
                <EntryActions
                  index={index}
                  count={current.perks.length}
                  onMove={(by) => change({ perks: move(current.perks, index, by) })}
                  onRemove={() => setPendingDelete({ list: "perks", index })}
                />
              </Entry>
            ))}
          </div>
        </Panel>

        <p className="text-sm text-muted">
          The careers email and LinkedIn link are edited in{" "}
          <Link href="/admin/site" className="font-medium underline underline-offset-4">
            Contact &amp; links
          </Link>
          .
        </p>
      </div>

      <ConfirmModal
        isOpen={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={pendingDelete?.list === "roles" ? "Delete this role?" : "Delete this perk?"}
        message={`"${pendingName}" is removed from the careers page and saved straight away. This cannot be undone.`}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
