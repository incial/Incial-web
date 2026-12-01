/**
 * Phones (below 640px): a stack of cards becomes one row you swipe sideways, so a section takes one
 * screen instead of several. The row runs to the screen's edges (cancelling the section's 1.5rem side
 * padding) with that padding kept inside it, snaps card by card, and hides its scrollbar. Each card is
 * most of the screen wide, so the next one peeks in and shows there is more. A row that scrolls
 * sideways also clips anything above and below it, so it keeps 1rem of room inside at the top and
 * bottom (taken back by a negative bottom margin; callers set their top gap 1rem smaller on phones) for the cards' lift on touch,
 * their entrance and their shadow. From 640px up the
 * container is a grid again: add its columns, e.g. `sm:grid-cols-2`.
 */
export const PHONE_ROW =
  "-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto overscroll-x-contain -mb-4 px-6 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mb-0 sm:grid sm:gap-5 sm:overflow-visible sm:px-0 sm:py-0";

/** A card in a phone row: 80% of the screen wide and snapping to the row's start. */
export const PHONE_ROW_ITEM = "w-[80%] shrink-0 snap-start sm:w-auto";

/** After this long the row's cards have finished their entrance, so the row stops re-aligning. */
const SETTLE_MS = 2500;

/**
 * A swipe row's ref (`ref={startAtFirstCard}`): the row opens on its first card. A snapping row can
 * otherwise open part-way along: the browser restores an old scroll position, or the cards change
 * size during their entrance and the snap lands on a later card. It re-aligns after layout and when
 * the row first scrolls into view, and stops as soon as the visitor touches the row, so it never
 * fights a swipe. Does nothing from 640px up, where the row is a grid.
 */
export function startAtFirstCard(row: HTMLDivElement | null): (() => void) | undefined {
  if (!row) return undefined;
  let touched = false;
  const timers: number[] = [];
  const toStart = () => {
    if (!touched && row.scrollLeft !== 0) row.scrollTo({ left: 0, behavior: "auto" });
  };
  const onTouch = () => {
    touched = true;
  };
  const frame = requestAnimationFrame(toStart);
  timers.push(window.setTimeout(toStart, 400), window.setTimeout(toStart, 1200));
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    toStart();
    // and once the cards' entrance has run
    timers.push(window.setTimeout(toStart, 700));
    timers.push(window.setTimeout(() => observer.disconnect(), SETTLE_MS));
  });
  observer.observe(row);
  row.addEventListener("pointerdown", onTouch, { passive: true });
  row.addEventListener("touchstart", onTouch, { passive: true });
  row.addEventListener("wheel", onTouch, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    timers.forEach((timer) => window.clearTimeout(timer));
    observer.disconnect();
    row.removeEventListener("pointerdown", onTouch);
    row.removeEventListener("touchstart", onTouch);
    row.removeEventListener("wheel", onTouch);
  };
}
