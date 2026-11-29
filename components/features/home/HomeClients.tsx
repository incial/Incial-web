"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { Crosshair } from "@/components/ui/GridFrame";
import SkeletonBlock from "@/components/ui/SkeletonBlock";
import SkeletonImage from "@/components/ui/SkeletonImage";
import { balancedLogoBox } from "@/lib/logoRules";
import type { Client } from "@/lib/dataLoader";
import { useClientsData } from "@/lib/useClientsData";
import { useSectionsConfig } from "@/lib/useSectionsConfig";

const ROW_COUNT = 2;
const MIN_ITEMS_PER_HALF = 10;
/** Logo scroll speed: kept slow so the rows glide rather than rush. */
const PIXELS_PER_SECOND = 30;
const ITEM_WIDTH_PX = 352;
const SKELETON_COUNT = 8;

const MASK_STYLE: CSSProperties = {
  maskImage: "linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)",
  WebkitMaskImage: "linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)",
};

/** Deals clients into `ROW_COUNT` rows, round-robin, so both rows have a balanced mix. */
function splitIntoTwoRows(clients: ReadonlyArray<Client>): Client[][] {
  const rows: Client[][] = Array.from({ length: ROW_COUNT }, () => []);
  clients.forEach((client, index) => rows[index % ROW_COUNT].push(client));
  return rows.filter((row) => row.length > 0);
}

/** Repeats a row until it is wide enough for a seamless marquee loop. */
function fillRow(row: ReadonlyArray<Client>): Client[] {
  const copies = Math.max(1, Math.ceil(MIN_ITEMS_PER_HALF / row.length));
  return Array.from({ length: copies }, () => row).flat();
}

/**
 * One logo in its fixed slot. Once the picture loads, it is drawn at a size worked out from its
 * shape (lib/logoRules.ts) so every logo carries the same visual weight: a long wordmark and a
 * compact mark read as equals. Until then it simply fits the slot.
 */
function ClientLogo({ client, eager }: { client: Client; eager: boolean }) {
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  return (
    <div className="group relative mx-4 flex h-14 w-36 shrink-0 items-center justify-center sm:mx-8 sm:h-24 sm:w-60 md:mx-10 md:h-28 md:w-68">
      <span className="relative block h-full w-full" style={box ? { width: `${box.width * 100}%`, height: `${box.height * 100}%` } : undefined}>
        <SkeletonImage
          src={client.src}
          alt={client.name}
          fill
          sizes="(max-width: 640px) 12rem, (max-width: 768px) 15rem, 17rem"
          loading={eager ? "eager" : "lazy"}
          onLoad={(event) => {
            const { naturalWidth, naturalHeight } = event.currentTarget;
            if (naturalWidth > 0 && naturalHeight > 0) setBox(balancedLogoBox(naturalWidth / naturalHeight));
          }}
          className="pointer-events-none object-contain object-center opacity-80 [filter:grayscale(1)_contrast(1.1)] [mix-blend-mode:multiply] transition-[filter,opacity,scale] duration-500 group-hover:scale-105 group-hover:opacity-100 group-hover:[filter:grayscale(0)_contrast(1)]"
        />
      </span>
    </div>
  );
}

/** The grid's hairline colour (the same as the grid frames around the sections above and below). */
const GRID_LINE = "rgba(0,0,0,0.12)";
/** How far in from the section's edges the two lines run: half the section's padding, close to the logos. */
const GRID_INSET = "clamp(2.25rem,5.5vw,4.75rem)";
/** How far the lines take to fade in from the screen's sides. */
const GRID_EDGE_FADE = "min(18vw, 14rem)";

const ACROSS: CSSProperties = {
  backgroundImage: `linear-gradient(to right, transparent, ${GRID_LINE} ${GRID_EDGE_FADE}, ${GRID_LINE} calc(100% - ${GRID_EDGE_FADE}), transparent)`,
};
/**
 * How far above the section the side lines start fading in, so their fade overlaps the fading end
 * of the lettering section's side lines and the two read as one line that dims between the "+"s.
 */
const GRID_REACH = "5rem";
const DOWN_IN: CSSProperties = {
  top: `calc(-1 * ${GRID_REACH})`,
  height: `calc(${GRID_INSET} + ${GRID_REACH})`,
  backgroundImage: `linear-gradient(to bottom, transparent, ${GRID_LINE})`,
};
const DOWN_OUT: CSSProperties = { height: GRID_INSET, backgroundImage: `linear-gradient(to top, transparent, ${GRID_LINE})` };

/**
 * A hairline above and below the logos that fades out toward the screen's sides, with the content
 * column's vertical lines (the same column as the grid frames of the sections around it) meeting
 * them at a "+": fading in from above the section (overlapping the lettering section's fading
 * lines) and fading out below the lower line. Phones have none of these lines.
 */
function ClientsGrid() {
  const corner = "absolute hidden -translate-x-1/2 -translate-y-1/2 sm:inline";
  const side = "absolute hidden w-px sm:block";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* phones go without them: the sections above and below already draw their own lines there */}
      <div className="absolute inset-x-0 hidden h-px sm:block" style={{ ...ACROSS, top: GRID_INSET }} />
      <div className="absolute inset-x-0 hidden h-px sm:block" style={{ ...ACROSS, bottom: GRID_INSET }} />
      <div className="absolute inset-0 px-5 md:px-16 lg:px-20">
        <div className="relative mx-auto h-full max-w-[1280px]">
          {(["-1.5rem", "calc(100% + 1.5rem)"] as const).map((x) => (
            <div key={x}>
              <div className={`${side} -translate-x-1/2`} style={{ ...DOWN_IN, left: x }} />
              <div className={`${side} bottom-0 -translate-x-1/2`} style={{ ...DOWN_OUT, left: x }} />
              <Crosshair className={corner} style={{ left: x, top: GRID_INSET }} />
              <Crosshair className={corner} style={{ left: x, top: `calc(100% - ${GRID_INSET})` }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * White rounded-top Clients section rising over the black services showcase above it, featuring a
 * centered heading and two full-width continuously scrolling rows of logos faded at both edges.
 */
export default function HomeClients() {
  const data = useClientsData();
  const sectionsConfig = useSectionsConfig();

  const rows = useMemo(
    () => (data?.clients ? splitIntoTwoRows(data.clients) : []),
    [data],
  );

  if (sectionsConfig["client-logos"] === false) return null;

  const heading = (data?.headerText || "Some of Our Awesome Clients").replace(/:$/, "");

  return (
    <section
      id="clients"
      data-tone="light"
      aria-label="Our Clients"
      className="relative z-20 -mt-[clamp(1.75rem,4vw,3rem)] overflow-x-clip rounded-t-[clamp(1.75rem,4vw,3rem)] bg-white pb-10 pt-12 text-[#151716] sm:pb-[clamp(4.5rem,11vw,9.5rem)] sm:pt-[clamp(4.5rem,11vw,9.5rem)]"
    >
      <ClientsGrid />

      <h2 className="mb-8 px-6 text-center text-[clamp(1.35rem,1rem+1.5vw,2.25rem)] font-medium leading-[1.15] tracking-[-0.03em] text-[#151716]/85 sm:mb-20 md:mb-24 lg:mb-28">
        {heading}
      </h2>

      {!data ? (
        <div aria-hidden className="flex w-full flex-col gap-6 sm:gap-14" style={MASK_STYLE}>
          {[0, 1].map((row) => (
            <div key={row} className="flex items-center overflow-hidden">
              {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <div
                  key={index}
                  className="mx-4 h-14 w-36 shrink-0 overflow-hidden rounded bg-black/5 sm:mx-8 sm:h-24 sm:w-60 md:mx-10 md:h-28 md:w-68"
                >
                  <SkeletonBlock />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex w-full flex-col gap-6 overflow-hidden sm:gap-14" style={MASK_STYLE}>
          {rows.map((row, rowIndex) => {
            const items = fillRow(row);
            const duration = (items.length * ITEM_WIDTH_PX) / PIXELS_PER_SECOND;
            return (
              <div key={rowIndex} className="overflow-hidden">
                <div
                  className="client-marquee-track items-center hover:[animation-play-state:paused]"
                  data-direction={rowIndex % 2 === 0 ? "left" : "right"}
                  style={
                    {
                      "--marquee-duration": `${duration}s`,
                      animationDelay: `${-rowIndex * 11}s`,
                    } as CSSProperties
                  }
                >
                  {[0, 1].map((copy) =>
                    items.map((client, index) => (
                      <ClientLogo
                        key={`${copy}-${client.id}-${index}`}
                        client={client}
                        eager={copy === 0 && index < 6}
                      />
                    )),
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
