"use client";

import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { toast } from "sonner";
import { AdminApiError, apiGetSection, apiSaveSection } from "@/lib/adminApi";
import type {
  LearnTogetherData,
  LearnTogetherEvent,
  LearnTogetherPhoto,
  LearnTogetherTestimonial,
  Stat,
} from "@/lib/dataLoader";
import ImageUpload from "@/components/admin/ImageUpload";
import { STORAGE_FOLDERS } from "@/lib/storageFolders";
import { AddButton, Entry, EntryActions, move, newId } from "@/components/admin/ListControls";
import { ConfirmModal, EmptyState, LoadingState, PageHeader, Panel, SaveButton, TextAreaInput, TextInput, ToggleSwitch } from "@/components/admin/ui";

const EMPTY: LearnTogetherData = {
  stats: [],
  gallery: [],
  events: [],
  testimonials: [],
  community: { title: "", text: "", buttonLabel: "", url: "" },
  session: { title: "", date: "", location: "", text: "", buttonLabel: "", url: "", img: "", enabled: true },
  testimonialLayout: "chat",
};

const TESTIMONIAL_LAYOUTS: Array<{ value: LearnTogetherData["testimonialLayout"]; label: string }> = [
  { value: "chat", label: "Group chat" },
  { value: "marquee", label: "Sliding rows" },
  { value: "spotlight", label: "One at a time" },
];


/** An entry in one of the lists, waiting for its deletion to be confirmed. */
interface PendingDelete {
  list: "stats" | "gallery" | "events" | "testimonials";
  index: number;
  label: string;
}

/** What the confirmation names: the event's title, the person's name, the caption or the number. */
function pendingDeleteName(data: LearnTogetherData, pending: PendingDelete | null): string {
  if (!pending) return "";
  if (pending.list === "events") return data.events[pending.index]?.title || "Untitled event";
  if (pending.list === "testimonials") return data.testimonials[pending.index]?.name || "Untitled testimonial";
  if (pending.list === "gallery") return data.gallery[pending.index]?.caption || "Untitled photo";
  const stat = data.stats[pending.index];
  return stat ? `${stat.value} ${stat.label}`.trim() : "Untitled number";
}


export default function AdminLearnTogetherPage() {
  const [data, setData] = useState<LearnTogetherData | null>(null);
  const [saving, setSaving] = useState(false);
  // the entry waiting for "Delete?" to be confirmed
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  useEffect(() => {
    apiGetSection<LearnTogetherData>("learntogether")
      .then((value) =>
        setData({
          ...EMPTY,
          ...value,
          community: { ...EMPTY.community, ...value.community },
          session: { ...EMPTY.session, ...value.session },
        }),
      )
      .catch(() => setData(EMPTY));
  }, []);

  if (!data) return <LoadingState />;
  const current = data;

  function change(patch: Partial<LearnTogetherData>) {
    setData((value) => (value ? { ...value, ...patch } : value));
  }

  function updateAt<K extends "stats" | "gallery" | "events" | "testimonials">(key: K, index: number, patch: Partial<LearnTogetherData[K][number]>) {
    setData((value) => {
      if (!value) return value;
      const items = [...value[key]] as Array<LearnTogetherData[K][number]>;
      items[index] = { ...items[index], ...patch };
      return { ...value, [key]: items };
    });
  }

  /** Removes the confirmed entry and saves at once, so it leaves the page without a separate Save. */
  function confirmDelete() {
    if (!pendingDelete) return;
    const { list, index, label } = pendingDelete;
    const next = { ...current, [list]: current[list].filter((_, i) => i !== index) } as LearnTogetherData;
    setData(next);
    setPendingDelete(null);
    void save(next, `${label} deleted.`);
  }

  async function save(next: LearnTogetherData = current, message = "LearnTogether saved.") {
    setSaving(true);
    try {
      await apiSaveSection("learntogether", next);
      toast.success(message);
    } catch (error) {
      const detail = error instanceof AdminApiError ? error.details?.[0] : undefined;
      toast.error(detail ? `${detail.path}: ${detail.message}` : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="LearnTogether"
        description="The session open for registration, gallery photos, past events, testimonials, numbers and the Join Community link on /learn-together. Empty sections stay hidden."
        primary={<SaveButton saving={saving} onPress={() => void save()} />}
      />

      <div className="flex flex-col gap-6">
        <Panel
          title={`Numbers (${current.stats.length})`}
          description={'Shown above the past events, for example "12+ Events completed" or "300+ Learners".'}
          actions={<AddButton label="Add number" onPress={() => change({ stats: [...current.stats, { id: newId(), value: "", label: "" }] })} />}
        >
          {current.stats.length === 0 ? (
            <EmptyState>No numbers yet.</EmptyState>
          ) : (
            <div className="grid gap-3 @2xl:grid-cols-2 @5xl:grid-cols-4">
              {current.stats.map((stat: Stat, index) => (
                <Entry key={stat.id}>
                  <TextInput label="Value" value={stat.value} onChange={(value) => updateAt("stats", index, { value })} placeholder="12+" />
                  <TextInput label="Label" value={stat.label} onChange={(value) => updateAt("stats", index, { label: value })} placeholder="Events completed" />
                  <EntryActions index={index} count={current.stats.length} onMove={(by) => change({ stats: move(current.stats, index, by) })} onRemove={() => setPendingDelete({ list: "stats", index, label: "Number" })} />
                </Entry>
              ))}
            </div>
          )}
        </Panel>

        <Panel
          title={`Gallery (${current.gallery.length})`}
          description="Photos from workshops and events, shown as Polaroids. A short caption is written under each one."
          actions={<AddButton label="Add photo" onPress={() => change({ gallery: [...current.gallery, { id: newId(), img: "", caption: "" }] })} />}
        >
          {current.gallery.length === 0 ? (
            <EmptyState>No photos yet.</EmptyState>
          ) : (
            <div className="grid gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
              {current.gallery.map((photo: LearnTogetherPhoto, index) => (
                <Entry key={photo.id}>
                  <ImageUpload label="Photo" value={photo.img} onChange={(value) => updateAt("gallery", index, { img: value })} folder={STORAGE_FOLDERS.learnTogether.gallery} />
                  <TextInput label="Caption" value={photo.caption} onChange={(value) => updateAt("gallery", index, { caption: value })} placeholder="Design sprint, Kochi" />
                  <EntryActions index={index} count={current.gallery.length} onMove={(by) => change({ gallery: move(current.gallery, index, by) })} onRemove={() => setPendingDelete({ list: "gallery", index, label: "Photo" })} />
                </Entry>
              ))}
            </div>
          )}
        </Panel>

        <Panel
          title={`Past events (${current.events.length})`}
          description="Workshops, meetups and sessions that already happened, newest first."
          actions={
            <AddButton
              label="Add event"
              onPress={() => change({ events: [{ id: newId(), title: "", date: "", location: "", summary: "", img: "", enabled: true }, ...current.events] })}
            />
          }
        >
          {current.events.length === 0 ? (
            <EmptyState>No events yet.</EmptyState>
          ) : (
            <div className="grid gap-3 @3xl:grid-cols-2">
              {current.events.map((event: LearnTogetherEvent, index) => (
                <Entry key={event.id}>
                  <TextInput label="Title" value={event.title} onChange={(value) => updateAt("events", index, { title: value })} placeholder="Brand Identity Workshop" />
                  <div className="grid gap-3 @md:grid-cols-2">
                    <TextInput label="Date" value={event.date} onChange={(value) => updateAt("events", index, { date: value })} placeholder="March 2026" />
                    <TextInput label="Place" value={event.location} onChange={(value) => updateAt("events", index, { location: value })} placeholder="Incial Studio, Kochi" />
                  </div>
                  <TextAreaInput label="Summary" rows={3} value={event.summary} onChange={(value) => updateAt("events", index, { summary: value })} placeholder="What happened and what people made." />
                  <ImageUpload label="Photo" value={event.img} onChange={(value) => updateAt("events", index, { img: value })} folder={STORAGE_FOLDERS.learnTogether.events} />
                  <ToggleSwitch
                    label="Show on the page"
                    description="Switch off to hide this event from /learn-together without deleting it."
                    isSelected={event.enabled !== false}
                    onChange={(value) => updateAt("events", index, { enabled: value })}
                  />
                  <EntryActions index={index} count={current.events.length} onMove={(by) => change({ events: move(current.events, index, by) })} onRemove={() => setPendingDelete({ list: "events", index, label: "Event" })} />
                </Entry>
              ))}
            </div>
          )}
        </Panel>

        <Panel
          title={`Testimonials (${current.testimonials.length})`}
          description="What learners and mentors said, in their own words. Choose how they are shown on the page."
          actions={
            <AddButton label="Add testimonial" onPress={() => change({ testimonials: [...current.testimonials, { id: newId(), quote: "", name: "", role: "", img: "" }] })} />
          }
        >
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Testimonial layout">
            <span className="mr-1 text-sm text-muted">Layout</span>
            {TESTIMONIAL_LAYOUTS.map((layout) => (
              <Button
                key={layout.value}
                size="sm"
                variant={current.testimonialLayout === layout.value ? "primary" : "secondary"}
                aria-pressed={current.testimonialLayout === layout.value}
                onPress={() => change({ testimonialLayout: layout.value })}
              >
                {layout.label}
              </Button>
            ))}
          </div>
          {current.testimonials.length === 0 ? (
            <EmptyState>No testimonials yet.</EmptyState>
          ) : (
            <div className="grid gap-3 @3xl:grid-cols-2">
              {current.testimonials.map((item: LearnTogetherTestimonial, index) => (
                <Entry key={item.id}>
                  <TextAreaInput label="Quote" rows={4} value={item.quote} onChange={(value) => updateAt("testimonials", index, { quote: value })} />
                  <div className="grid gap-3 @md:grid-cols-2">
                    <TextInput label="Name" value={item.name} onChange={(value) => updateAt("testimonials", index, { name: value })} />
                    <TextInput label="Role" value={item.role} onChange={(value) => updateAt("testimonials", index, { role: value })} placeholder="Design learner, 2026" />
                  </div>
                  <ImageUpload label="Photo (optional)" value={item.img} onChange={(value) => updateAt("testimonials", index, { img: value })} folder={STORAGE_FOLDERS.learnTogether.people} />
                  <EntryActions index={index} count={current.testimonials.length} onMove={(by) => change({ testimonials: move(current.testimonials, index, by) })} onRemove={() => setPendingDelete({ list: "testimonials", index, label: "Testimonial" })} />
                </Entry>
              ))}
            </div>
          )}
        </Panel>

        <Panel
          title="Current session"
          description="The session or event open for sign-ups, shown near the top of the page. It appears when it is switched on and has a title and a registration link."
          actions={
            <ToggleSwitch
              label={current.session.enabled !== false ? "Shown" : "Hidden"}
              isSelected={current.session.enabled !== false}
              onChange={(value) => {
                const next = { ...current, session: { ...current.session, enabled: value } };
                setData(next);
                void save(next, value ? "Current session shown." : "Current session hidden.");
              }}
            />
          }
        >
          <div className="grid gap-3 @2xl:grid-cols-2">
            <TextInput label="Title" value={current.session.title} onChange={(value) => change({ session: { ...current.session, title: value } })} placeholder="Weekend Web Build Sprint" />
            <TextInput label="Button label" value={current.session.buttonLabel} onChange={(value) => change({ session: { ...current.session, buttonLabel: value } })} placeholder="Register now" />
            <TextInput label="When" value={current.session.date} onChange={(value) => change({ session: { ...current.session, date: value } })} placeholder="Saturdays, from 12 July" />
            <TextInput label="Where" value={current.session.location} onChange={(value) => change({ session: { ...current.session, location: value } })} placeholder="Incial studio, Kochi / Online" />
          </div>
          <TextAreaInput label="Text" rows={2} value={current.session.text} onChange={(value) => change({ session: { ...current.session, text: value } })} />
          <TextInput
            label="Registration link"
            value={current.session.url}
            onChange={(value) => change({ session: { ...current.session, url: value } })}
            placeholder="https://forms.gle/... or /register"
            description="Where the button takes people to register: a page on this site (/...) or an https:// link, such as a Google Form. Outside links open in a new tab."
          />
          <ImageUpload label="Picture (optional)" value={current.session.img} onChange={(value) => change({ session: { ...current.session, img: value } })} folder={STORAGE_FOLDERS.learnTogether.session} />
        </Panel>

        <Panel title="Join Community" description="The invitation band near the end of the page. Without a link the button is hidden.">
          <div className="grid gap-3 @2xl:grid-cols-2">
            <TextInput label="Title" value={current.community.title} onChange={(value) => change({ community: { ...current.community, title: value } })} />
            <TextInput label="Button label" value={current.community.buttonLabel} onChange={(value) => change({ community: { ...current.community, buttonLabel: value } })} placeholder="Join the community" />
          </div>
          <TextAreaInput label="Text" rows={2} value={current.community.text} onChange={(value) => change({ community: { ...current.community, text: value } })} />
          <TextInput
            label="Link"
            value={current.community.url}
            onChange={(value) => change({ community: { ...current.community, url: value } })}
            placeholder="https://chat.whatsapp.com/... or /#contact"
            description="A page on this site (/...) or an https:// link, such as a WhatsApp or Discord invite."
          />
        </Panel>
      </div>
      <ConfirmModal
        isOpen={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={`Delete this ${pendingDelete?.label.toLowerCase() ?? "entry"}?`}
        message={`"${pendingDeleteName(current, pendingDelete)}" is removed from /learn-together and saved straight away. This cannot be undone.`}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
