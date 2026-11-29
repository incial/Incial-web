import type { CSSProperties } from "react";

/**
 * The "+" that marks where two hairlines of a grid cross (as on the about page): blue on light
 * sections, white on dark ones.
 */
export function Crosshair({
  className = "",
  style,
  tone = "light",
}: {
  className?: string;
  style?: CSSProperties;
  tone?: "light" | "dark";
}) {
  const colour = tone === "dark" ? "text-white/80" : "text-[#56A6FF]";
  return (
    <span aria-hidden style={style} className={`pointer-events-none select-none text-lg leading-none ${colour} ${className}`}>
      +
    </span>
  );
}

interface GridFrameProps {
  /** Hairline colour: dark lines on light sections, light lines on dark ones. */
  tone?: "light" | "dark";
  /** Width of the framed column (the vertical lines sit on its edges); keep it wider than the content. */
  widthClass?: string;
  /** How far down from the section's top the upper line runs (any CSS length). */
  top?: string;
  /** How far up from the section's bottom the lower line runs (any CSS length). */
  bottom?: string;
}

/**
 * The about page's editorial grid as a section backdrop: a hairline across the section near its
 * top and bottom, two vertical hairlines framing the content column (set wider than the content, so
 * there is clear space between the lines and what they frame), and a "+" where they cross. It sits
 * behind the section's content (the section must be its own stacking context, e.g. `relative z-*`).
 * Phones keep only the horizontal lines.
 */
export default function GridFrame({
  tone = "light",
  widthClass = "w-[calc(100%-2.5rem)] md:w-[calc(100%-3rem)]",
  top = "clamp(2.5rem,5vw,4rem)",
  bottom = "clamp(2.5rem,5vw,4rem)",
}: GridFrameProps) {
  const line = tone === "dark" ? "bg-white/15" : "bg-black/[0.12]";
  const lowerLine = `calc(100% - ${bottom})`;
  const corner = "absolute hidden -translate-x-1/2 -translate-y-1/2 sm:inline";

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className={`absolute inset-x-0 h-px ${line}`} style={{ top }} />
      <div className={`absolute inset-x-0 h-px ${line}`} style={{ top: lowerLine }} />
      <div className={`relative mx-auto h-full ${widthClass}`}>
        <div className={`absolute inset-y-0 left-0 hidden w-px sm:block ${line}`} />
        <div className={`absolute inset-y-0 right-0 hidden w-px sm:block ${line}`} />
        <Crosshair tone={tone} className={corner} style={{ left: 0, top }} />
        <Crosshair tone={tone} className={corner} style={{ left: "100%", top }} />
        <Crosshair tone={tone} className={corner} style={{ left: 0, top: lowerLine }} />
        <Crosshair tone={tone} className={corner} style={{ left: "100%", top: lowerLine }} />
      </div>
    </div>
  );
}

/** The hairline colour as a CSS value (for the gradients that fade the lines' ends). */
const LINE_COLOUR = { light: "rgba(0,0,0,0.12)", dark: "rgba(255,255,255,0.15)" } as const;

/**
 * The same grid, drawn around a content block instead of across a section: place it inside the
 * block (which must be `relative`). The lines run `padX` / `padY` outside the block's edges, with a
 * "+" at each corner, so the spacing between lines and content stays the same on every screen size.
 * Rather than stopping at a hard edge, every line carries on past the corners and fades out softly
 * (`fade` long), the side lines above and below the block and the top and bottom lines toward the
 * screen's sides. Phones keep only the horizontal lines.
 */
export function GridFrameAround({
  tone = "light",
  padX = "1.5rem",
  padY = "2.25rem",
  fade = "min(16vh, 9rem)",
}: {
  tone?: "light" | "dark";
  padX?: string;
  padY?: string;
  /** How far each line runs past the corners while fading out (any CSS length). */
  fade?: string;
}) {
  const colour = LINE_COLOUR[tone];
  const corner = "absolute hidden -translate-x-1/2 -translate-y-1/2 sm:inline";
  const along = (direction: "to bottom" | "to right") =>
    `linear-gradient(${direction}, transparent, ${colour} ${fade}, ${colour} calc(100% - ${fade}), transparent)`;
  const across: CSSProperties = { left: `calc(-1 * ${fade} * 2)`, right: `calc(-1 * ${fade} * 2)`, backgroundImage: along("to right") };
  const down: CSSProperties = { top: `calc(-1 * ${fade})`, bottom: `calc(-1 * ${fade})`, backgroundImage: along("to bottom") };

  return (
    <div aria-hidden className="pointer-events-none absolute -z-10" style={{ inset: `calc(-1 * ${padY}) calc(-1 * ${padX})` }}>
      <div className="absolute top-0 h-px" style={across} />
      <div className="absolute bottom-0 h-px" style={across} />
      <div className="absolute left-0 hidden w-px sm:block" style={down} />
      <div className="absolute right-0 hidden w-px sm:block" style={down} />
      <Crosshair tone={tone} className={corner} style={{ left: 0, top: 0 }} />
      <Crosshair tone={tone} className={corner} style={{ left: "100%", top: 0 }} />
      <Crosshair tone={tone} className={corner} style={{ left: 0, top: "100%" }} />
      <Crosshair tone={tone} className={corner} style={{ left: "100%", top: "100%" }} />
    </div>
  );
}
