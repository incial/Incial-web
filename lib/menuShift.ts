/** Phones, where the menu covers the screen as a drawer and the page behind it stays put. */
const PHONE_QUERY = "(max-width: 767.98px)";

/**
 * How far a page slides down while the menu is open: `shift` on larger screens (the page drops to
 * show the menu bar above it), nothing on phones, where the menu slides in from the left over the
 * page instead. Read when the menu opens or closes, so it needs no subscription; closed it is
 * always 0, which is also what the server renders.
 */
export function menuShift<T extends number | string>(open: boolean, shift: T): T | 0 {
  if (!open) return 0;
  if (typeof window !== "undefined" && window.matchMedia(PHONE_QUERY).matches) return 0;
  return shift;
}
