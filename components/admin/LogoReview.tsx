"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { inspectLogo, type LogoInspection } from "@/lib/logoInspect";
import { LOGO_REFERENCE_ASPECT } from "@/lib/logoRules";

/** The check of one client logo (lib/logoInspect.ts): undefined while it runs, null if it failed to load. */
export function useLogoInspection(src: string): LogoInspection | null | undefined {
  const [result, setResult] = useState<{ src: string; inspection: LogoInspection | null } | null>(null);
  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    void inspectLogo(src).then((inspection) => {
      if (!cancelled) setResult({ src, inspection });
    });
    return () => {
      cancelled = true;
    };
  }, [src]);
  if (!src) return null;
  return result && result.src === src ? result.inspection : undefined;
}

/** A small badge on a client's tile when its logo needs a new version (or is shown as text on the site). */
export function LogoFlag({ src }: { src: string }) {
  const inspection = useLogoInspection(src);
  if (inspection === undefined) return null;
  const replaced = inspection === null || !inspection.usable;
  if (!replaced && inspection.issues.length === 0) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
        replaced ? "bg-red-500/10 text-red-700" : "bg-amber-500/15 text-amber-800"
      }`}
    >
      <AlertTriangle size={11} aria-hidden />
      {replaced ? "Review: needs a new logo" : "Needs a better version"}
    </span>
  );
}

/** The full review of a logo in the edit drawer: what is wrong with it and how the site shows it. */
export function LogoReview({ src }: { src: string }) {
  const inspection = useLogoInspection(src);
  if (!src || inspection === undefined) return null;
  if (inspection === null) {
    return (
      <p role="status" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-800">
        This logo could not be loaded, so the site shows the client&rsquo;s name instead. Upload it again.
      </p>
    );
  }
  if (inspection.issues.length === 0) return null;
  return (
    <div role="status" className={`rounded-xl p-3 text-sm ${inspection.usable ? "bg-amber-500/10 text-amber-900" : "bg-red-500/10 text-red-800"}`}>
      <p className="font-medium">
        {inspection.usable
          ? "This logo is shown, but needs a better version:"
          : "Please review this logo. It is not the logo wall's shape, so the site shows the client's name instead until a new logo is uploaded:"}
      </p>
      <ul className="mt-1.5 list-disc space-y-1 pl-5">
        {inspection.issues.map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A notice above the client list naming every logo that is not the wall's shape, so they can be
 * reviewed and replaced. Shows nothing while the logos are checked or when all of them match.
 */
export function LogoReviewSummary({ clients }: { clients: readonly { name: string; src: string }[] }) {
  const [flagged, setFlagged] = useState<string[] | null>(null);
  const key = clients.map((client) => `${client.name}|${client.src}`).join("\n");
  useEffect(() => {
    let cancelled = false;
    void Promise.all(
      clients.map(async (client) => {
        if (!client.src) return client.name || "Untitled";
        const inspection = await inspectLogo(client.src);
        return inspection?.usable ? null : client.name || "Untitled";
      }),
    ).then((names) => {
      if (!cancelled) setFlagged(names.filter((name): name is string => name !== null));
    });
    return () => {
      cancelled = true;
    };
    // the list is compared by its names and logos, not by identity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (!flagged || flagged.length === 0) return null;
  return (
    <div role="status" className="mb-4 flex gap-2.5 rounded-xl bg-red-500/10 p-3 text-sm text-red-800">
      <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
      <p>
        <span className="font-medium">
          {flagged.length} logo{flagged.length === 1 ? "" : "s"} need{flagged.length === 1 ? "s" : ""} review:
        </span>{" "}
        {flagged.join(", ")}. The site shows these clients by name until a horizontal logo about {LOGO_REFERENCE_ASPECT}:1 (like MIRACO&rsquo;s)
        is uploaded. Click a logo to see what is wrong and upload a new one.
      </p>
    </div>
  );
}
