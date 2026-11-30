import type { CSSProperties, ReactNode } from "react";

interface FlowingSlotProps {
  /** The alternatives that take turns in this slot (they must be single-line text). */
  items: ReactNode[];
  activeIndex: number;
  className?: string;
}

/** The outgoing text lifts away in OUT_MS; the incoming one starts as it goes and settles in IN_MS. */
const OUT_MS = 260;
const IN_MS = 480;
/** The incoming text starts this long after the outgoing one, so they barely meet (ms). */
const IN_DELAY_MS = 180;
/** How far the texts travel as they swap. */
const SHIFT = "0.35em";
const EASE_IN = "cubic-bezier(0.55, 0, 0.75, 0.3)";
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

/** The active item rises in as the outgoing one clears; the others lift away or wait below. */
export function slotItemStyle(index: number, activeIndex: number): CSSProperties {
  if (index === activeIndex) {
    return {
      opacity: 1,
      transform: "translate3d(0, 0, 0)",
      transition: `opacity ${IN_MS}ms ${EASE_OUT} ${IN_DELAY_MS}ms, transform ${IN_MS}ms ${EASE_OUT} ${IN_DELAY_MS}ms`,
      willChange: "transform, opacity",
    };
  }
  return {
    opacity: 0,
    transform: `translate3d(0, ${index < activeIndex ? "-" : ""}${SHIFT}, 0)`,
    transition: `opacity ${OUT_MS}ms ${EASE_IN}, transform ${OUT_MS}ms ${EASE_IN}`,
    willChange: "transform, opacity",
  };
}

/**
 * One slot in a centred line of text. Every item sits in the same grid cell, so the slot is as wide
 * as its widest item from the first paint (no measuring) and the line never changes width while the
 * items take turns. Each change is a CSS transition of opacity and transform, which the browser runs
 * on its compositor, so it stays smooth while scripts are busy. The outgoing item clears out before
 * the incoming one fades in: no two texts ever overlap or mix.
 */
export default function FlowingSlot({ items, activeIndex, className = "" }: FlowingSlotProps) {
  return (
    <span className={`inline-grid justify-items-start whitespace-nowrap ${className}`}>
      {items.map((item, index) => (
        <span
          key={index}
          aria-hidden={index !== activeIndex}
          className="inline-block whitespace-nowrap [grid-area:1/1] motion-reduce:!transition-none"
          style={slotItemStyle(index, activeIndex)}
        >
          {item}
        </span>
      ))}
    </span>
  );
}
