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
