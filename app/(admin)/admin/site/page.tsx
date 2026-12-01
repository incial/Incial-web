"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminApiError, apiGetSection, apiSaveSection } from "@/lib/adminApi";
import type { SiteContent, SocialPlatform } from "@/lib/dataLoader";
import { DEFAULT_SITE, SOCIAL_PLATFORMS, mergeSite } from "@/lib/siteContent";
import { AddButton, Entry, EntryActions, move } from "@/components/admin/ListControls";
import { ConfirmModal, EmptyState, LoadingState, PageHeader, Panel, SaveButton, TextInput } from "@/components/admin/ui";

/**
 * Contact details and links used across the site: the email, phone, WhatsApp and location in the
 * home page's contact section and the footer, the careers email and LinkedIn page, and the social
 * icons in the header and menu.
 */
export default function SiteAdminPage() {
  const [data, setData] = useState<SiteContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);

  useEffect(() => {
    apiGetSection<SiteContent>("site")
      .then((value) => setData(mergeSite(value)))
      .catch(() => setData(DEFAULT_SITE));
  }, []);

  if (!data) return <LoadingState />;
  const current = data;

  function change(patch: Partial<SiteContent>) {
    setData((value) => (value ? { ...value, ...patch } : value));
  }

  function changeContact(patch: Partial<SiteContent["contact"]>) {
    change({ contact: { ...current.contact, ...patch } });
  }

  function changeSocial(index: number, patch: Partial<SiteContent["social"][number]>) {
    change({ social: current.social.map((link, i) => (i === index ? { ...link, ...patch } : link)) });
  }

  async function save(next: SiteContent = current, message = "Contact & links saved.") {
    setSaving(true);
    try {
      await apiSaveSection("site", next);
      toast.success(message);
    } catch (error) {
      const detail = error instanceof AdminApiError ? error.details?.[0] : undefined;
      toast.error(detail ? `${detail.path}: ${detail.message}` : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete() {
    if (pendingDelete === null) return;
    const next = { ...current, social: current.social.filter((_, i) => i !== pendingDelete) };
    setData(next);
    setPendingDelete(null);
    void save(next, "Link deleted.");
  }

  return (
    <div>
      <PageHeader
        title="Contact & links"
        description="The contact details, careers email and social links shown across the website. Changes appear on every page after saving."
        primary={<SaveButton saving={saving} onPress={() => void save()} />}
      />

      <div className="flex flex-col gap-6">
        <Panel title="Contact" description="Shown in the contact section, the footer, the Services pages and the Privacy page. The call button dials the phone number's digits.">
          <div className="grid gap-3 @2xl:grid-cols-2">
            <TextInput label="Email" type="email" value={current.contact.email} onChange={(value) => changeContact({ email: value })} placeholder="hello@incial.in" />
            <TextInput label="Phone" value={current.contact.phone} onChange={(value) => changeContact({ phone: value })} placeholder="+91 90745 49901" />
            <TextInput
              label="WhatsApp link"
              value={current.contact.whatsapp}
              onChange={(value) => changeContact({ whatsapp: value })}
              placeholder="https://wa.me/919074549901"
              description="wa.me/ followed by the number with its country code and no spaces."
            />
            <TextInput label="Location" value={current.contact.location} onChange={(value) => changeContact({ location: value })} placeholder="Kanjirappally, Kerala, India" />
          </div>
        </Panel>

        <Panel title="Emails by page" description="Leave one empty to show the contact email there.">
          <div className="grid gap-3 @2xl:grid-cols-2">
            <TextInput
              label="Products email"
              type="email"
              value={current.productsEmail}
              onChange={(value) => change({ productsEmail: value })}
              placeholder={current.contact.email}
              description="Shown at the end of the Products page."
            />
            <TextInput
              label="Privacy & terms email"
              type="email"
              value={current.legalEmail}
              onChange={(value) => change({ legalEmail: value })}
              placeholder={current.contact.email}
              description="Where the Privacy and Terms pages send questions."
            />
          </div>
        </Panel>

        <Panel title="Careers" description="Where applications go on the careers page, and the company page it links to.">
          <div className="grid gap-3 @2xl:grid-cols-2">
            <TextInput label="Careers email" type="email" value={current.careersEmail} onChange={(value) => change({ careersEmail: value })} placeholder="careers@incial.in" />
            <TextInput label="LinkedIn page" value={current.careersLinkedIn} onChange={(value) => change({ careersLinkedIn: value })} placeholder="https://linkedin.com/company/incial" />
          </div>
        </Panel>

        <Panel
          title={`Social links (${current.social.length})`}
          description="The icons in the header and menu, in this order. Each needs an https:// link."
          actions={
            <AddButton
              label="Add link"
              onPress={() => change({ social: [...current.social, { platform: firstUnused(current), url: "" }] })}
            />
          }
        >
          {current.social.length === 0 ? (
            <EmptyState>No links: the default ones are shown until you add some.</EmptyState>
          ) : (
            <div className="flex flex-col gap-3">
              {current.social.map((link, index) => (
                <Entry key={`${link.platform}-${index}`}>
                  <div className="grid gap-3 @2xl:grid-cols-[12rem_1fr]">
                    <label className="flex flex-col gap-1 text-sm">
                      <span className="font-medium">Network</span>
                      <select
                        value={link.platform}
                        onChange={(event) => changeSocial(index, { platform: event.target.value as SocialPlatform })}
                        className="h-10 rounded-xl border border-separator bg-surface px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {SOCIAL_PLATFORMS.map((platform) => (
                          <option key={platform} value={platform}>
                            {platform}
                          </option>
                        ))}
                      </select>
                    </label>
                    <TextInput label="Link" value={link.url} onChange={(value) => changeSocial(index, { url: value })} placeholder="https://..." />
                  </div>
                  <EntryActions
                    index={index}
                    count={current.social.length}
                    onMove={(by) => change({ social: move(current.social, index, by) })}
                    onRemove={() => setPendingDelete(index)}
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
        title="Delete this link?"
        message={`The ${pendingDelete !== null ? current.social[pendingDelete]?.platform : ""} link is removed from the site and saved straight away.`}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

/** The first network not linked yet, for a new row (LinkedIn when all are used). */
function firstUnused(data: SiteContent): SocialPlatform {
  return SOCIAL_PLATFORMS.find((platform) => !data.social.some((link) => link.platform === platform)) ?? "LinkedIn";
}
