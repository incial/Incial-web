/** The grid's line colour on the dark banners: white at 3% opacity, so it reads as texture, not pattern. */
const LINE = "rgba(255,255,255,0.03)";
/** One square cell of the grid (scales a little with the screen). */
const CELL = "clamp(3rem, 2rem + 3vw, 5.5rem)";

/**
 * The page banners' backdrop: a faint square line grid over the shader, centred on the banner and
 * fading out toward its edges so it never stops at a hard line. Purely decorative; fills its
 * positioned parent.
 */
export default function BannerGrid() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 [mask-image:radial-gradient(ellipse_75%_70%_at_50%_45%,#000_35%,transparent_100%)]"
      style={{
        backgroundImage: `linear-gradient(to right, ${LINE} 1px, transparent 1px), linear-gradient(to bottom, ${LINE} 1px, transparent 1px)`,
        backgroundSize: `${CELL} ${CELL}`,
        backgroundPosition: "center center",
      }}
    />
  );
}
