"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminApiError, apiGetSection, apiSaveSection } from "@/lib/adminApi";
import type { HomeContent, HomePillarContent, HomeStory } from "@/lib/dataLoader";
import { SERVICE_PILLARS } from "@/lib/servicePillars";
import { DEFAULT_HOME, mergeHome } from "@/lib/siteContent";
import ImageUpload from "@/components/admin/ImageUpload";
import { STORAGE_FOLDERS } from "@/lib/storageFolders";
import { AddButton, Entry, EntryActions, move, newId } from "@/components/admin/ListControls";
import { ConfirmModal, EmptyState, LoadingState, PageHeader, Panel, SaveButton, TextAreaInput, TextInput } from "@/components/admin/ui";
import { HomePageTabs } from "@/components/admin/PageTabs";

const POSITION_HELP = 'Which part of the picture stays in view when it is cropped: "center", or two percentages such as "50% 40%" (across, down).';

/** An entry waiting for its deletion to be confirmed. */
type PendingDelete =
  | { list: "letteringPhotos"; index: number }
  | { list: "stories"; index: number }
  | { list: "work"; pillar: number; index: number };

/**
 * The pictures, clips and links on the home page that are not edited elsewhere: the photos the
 * "Branding, Technology & Experiences" lettering rotates through, the four service cards (and the
 * case studies their pages link to), and the case story cards in the testimonials section.
 */
export default function HomeAdminPage() {
  const [data, setData] = useState<HomeContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  useEffect(() => {
    apiGetSection<HomeContent>("home")
      .then((value) => setData(mergeHome(value)))
      .catch(() => setData(DEFAULT_HOME));
  }, []);

  if (!data) return <LoadingState />;
  const current = data;

  function change(patch: Partial<HomeContent>) {
    setData((value) => (value ? { ...value, ...patch } : value));
  }

  function changePillar(index: number, patch: Partial<HomePillarContent>) {
    change({ pillars: current.pillars.map((pillar, i) => (i === index ? { ...pillar, ...patch } : pillar)) });
  }

  function changeStory(index: number, patch: Partial<HomeStory>) {
    change({ stories: current.stories.map((story, i) => (i === index ? { ...story, ...patch } : story)) });
  }

  async function save(next: HomeContent = current, message = "Home page saved.") {
    setSaving(true);
    try {
      await apiSaveSection("home", next);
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
    let next: HomeContent;
    if (pendingDelete.list === "work") {
      const { pillar, index } = pendingDelete;
      next = { ...current, pillars: current.pillars.map((item, i) => (i === pillar ? { ...item, work: item.work.filter((_, w) => w !== index) } : item)) };
    } else {
      const { list, index } = pendingDelete;
      next = { ...current, [list]: current[list].filter((_, i) => i !== index) } as HomeContent;
    }
    setData(next);
    setPendingDelete(null);
    void save(next, "Deleted.");
  }

  return (
    <div>
      <PageHeader
        nav={<HomePageTabs />}
        title="Home page"
        description="Pictures, videos and links on the home page: the lettering photos, the four service cards and the case story cards. Empty fields show the built-in content."
        primary={<SaveButton saving={saving} onPress={() => void save()} />}
      />

      <div className="flex flex-col gap-6">
        <Panel
          title={`“Branding, Technology & Experiences That Scale.” photos (${current.letteringPhotos.length})`}
          description="The photos set into that heading on the home page. Its four frames each show one of these and swap to another every second or two, so add at least four. Upload, replace or remove them here, then save."
          actions={<AddButton label="Add photo" onPress={() => change({ letteringPhotos: [...current.letteringPhotos, { id: newId(), src: "", position: "center" }] })} />}
        >
          {current.letteringPhotos.length === 0 ? (
            <EmptyState>No photos: the built-in ones are shown.</EmptyState>
          ) : (
            <div className="grid gap-3 @3xl:grid-cols-2">
              {current.letteringPhotos.map((photo, index) => (
                <Entry key={photo.id}>
                  <ImageUpload
                    label="Photo"
                    value={photo.src}
                    onChange={(value) => change({ letteringPhotos: current.letteringPhotos.map((item, i) => (i === index ? { ...item, src: value } : item)) })}
                    folder={STORAGE_FOLDERS.home.lettering}
                  />
                  <TextInput
                    label="Crop"
                    value={photo.position}
                    onChange={(value) => change({ letteringPhotos: current.letteringPhotos.map((item, i) => (i === index ? { ...item, position: value } : item)) })}
                    description={POSITION_HELP}
                  />
                  <EntryActions
                    index={index}
                    count={current.letteringPhotos.length}
                    onMove={(by) => change({ letteringPhotos: move(current.letteringPhotos, index, by) })}
                    onRemove={() => setPendingDelete({ list: "letteringPhotos", index })}
                  />
                </Entry>
              ))}
            </div>
          )}
        </Panel>

        {/* the "Services" link in the sidebar lands here */}
        <div id="services" className="scroll-mt-6">
        <Panel title="Service cards" description="The four cards under “Four crafts, one roof.” and the top of each service page (/services/technology and the others). Their names and page addresses stay fixed.">
          <div className="flex flex-col gap-4">
            {current.pillars.map((pillar, pillarIndex) => {
              const label = SERVICE_PILLARS.find((item) => item.slug === pillar.slug)?.label ?? pillar.slug;
              return (
                <Entry key={pillar.slug}>
                  <p className="text-sm font-semibold">
                    {label} <span className="font-normal text-muted">· /services/{pillar.slug}</span>
                  </p>
                  <div className="grid gap-3 @2xl:grid-cols-2">
                    <TextInput label="Card title" value={pillar.title} onChange={(value) => changePillar(pillarIndex, { title: value })} placeholder="We build." />
                    <TextInput label="Picture description (for screen readers)" value={pillar.imageAlt} onChange={(value) => changePillar(pillarIndex, { imageAlt: value })} />
                  </div>
                  <TextAreaInput label="Summary" rows={2} value={pillar.summary} onChange={(value) => changePillar(pillarIndex, { summary: value })} />
                  <div className="grid gap-3 @3xl:grid-cols-2">
                    <ImageUpload label="Picture (also the video's still)" value={pillar.imageSrc} onChange={(value) => changePillar(pillarIndex, { imageSrc: value })} folder={STORAGE_FOLDERS.home.serviceImages} />
                    <ImageUpload label="Looping video (optional, keep it short)" kind="video" value={pillar.videoSrc} onChange={(value) => changePillar(pillarIndex, { videoSrc: value })} folder={STORAGE_FOLDERS.home.serviceVideos} />
                  </div>
                  <TextInput label="Crop" value={pillar.position} onChange={(value) => changePillar(pillarIndex, { position: value })} description={POSITION_HELP} />

                  <div className="flex items-center justify-between pt-2">
                    <p className="text-sm font-medium">Case studies on the {label} page ({pillar.work.length})</p>
                    <AddButton label="Add case study" onPress={() => changePillar(pillarIndex, { work: [...pillar.work, { slug: "", client: "", scope: "" }] })} />
                  </div>
                  {pillar.work.map((link, index) => (
                    <div key={`${pillar.slug}-work-${index}`} className="flex flex-col gap-3 rounded-xl bg-surface-secondary p-3">
                      <div className="grid gap-3 @2xl:grid-cols-3">
                        <TextInput
                          label="Case study address"
                          value={link.slug}
                          onChange={(value) => changePillar(pillarIndex, { work: pillar.work.map((item, i) => (i === index ? { ...item, slug: value } : item)) })}
                          placeholder="homescapes"
                          description="The part after /case-studies/."
                        />
                        <TextInput
                          label="Client"
                          value={link.client}
                          onChange={(value) => changePillar(pillarIndex, { work: pillar.work.map((item, i) => (i === index ? { ...item, client: value } : item)) })}
                        />
                        <TextInput
                          label="What we did"
                          value={link.scope}
                          onChange={(value) => changePillar(pillarIndex, { work: pillar.work.map((item, i) => (i === index ? { ...item, scope: value } : item)) })}
                        />
                      </div>
                      <EntryActions
                        index={index}
                        count={pillar.work.length}
                        onMove={(by) => changePillar(pillarIndex, { work: move(pillar.work, index, by) })}
                        onRemove={() => setPendingDelete({ list: "work", pillar: pillarIndex, index })}
                      />
                    </div>
                  ))}
                </Entry>
              );
            })}
          </div>
        </Panel>
        </div>

        <Panel
          title={`Case story cards (${current.stories.length})`}
          description="The tall cards in the testimonials section, each linking to a case study. A video plays over the picture when it is set."
          actions={
            <AddButton
              label="Add card"
              onPress={() =>
                change({
                  stories: [
                    ...current.stories,
                    { id: newId(), slug: "", client: "", scope: "", badge: "Case study", metric: "", imageSrc: "", videoSrc: "", logoSrc: "", position: "center" },
                  ],
                })
              }
            />
          }
        >
          {current.stories.length === 0 ? (
            <EmptyState>No cards: the built-in ones are shown.</EmptyState>
          ) : (
            <div className="flex flex-col gap-4">
              {current.stories.map((story, index) => (
                <Entry key={story.id}>
                  <div className="grid gap-3 @2xl:grid-cols-2">
                    <TextInput label="Client" value={story.client} onChange={(value) => changeStory(index, { client: value })} />
                    <TextInput label="Case study address" value={story.slug} onChange={(value) => changeStory(index, { slug: value })} placeholder="homescapes" description="The part after /case-studies/." />
                    <TextInput label="What we did" value={story.scope} onChange={(value) => changeStory(index, { scope: value })} placeholder="E-commerce & Identity" />
                    <TextInput label="Label on the card" value={story.badge} onChange={(value) => changeStory(index, { badge: value })} placeholder="Case study" />
                    <TextInput label="Result line" value={story.metric} onChange={(value) => changeStory(index, { metric: value })} placeholder="4.6M+ views · 18k followers" />
                    <TextInput label="Crop" value={story.position} onChange={(value) => changeStory(index, { position: value })} description={POSITION_HELP} />
                  </div>
                  <div className="grid gap-3 @3xl:grid-cols-3">
                    <ImageUpload label="Picture" value={story.imageSrc} onChange={(value) => changeStory(index, { imageSrc: value })} folder={STORAGE_FOLDERS.home.storyImages} />
                    <ImageUpload label="Video (optional)" kind="video" value={story.videoSrc} onChange={(value) => changeStory(index, { videoSrc: value })} folder={STORAGE_FOLDERS.home.storyVideos} />
                    <ImageUpload label="Client logo" value={story.logoSrc} onChange={(value) => changeStory(index, { logoSrc: value })} folder={STORAGE_FOLDERS.shared.clientLogos} />
                  </div>
                  <EntryActions
                    index={index}
                    count={current.stories.length}
                    onMove={(by) => change({ stories: move(current.stories, index, by) })}
                    onRemove={() => setPendingDelete({ list: "stories", index })}
                  />
                </Entry>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <ConfirmModal
        isOpen={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this entry?"
        message="It is removed from the home page and saved straight away. This cannot be undone."
        onConfirm={confirmDelete}
      />
    </div>
  );
}
