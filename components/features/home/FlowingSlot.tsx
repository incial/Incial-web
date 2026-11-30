import type { CSSProperties, ReactNode } from "react";

interface FlowingSlotProps {
  /** The alternatives that take turns in this slot (they must be single-line text). */
  items: ReactNode[];
  activeIndex: number;
  className?: string;
}

const OUT_MS = 100;
const IN_MS = 200;
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

/** The active item rises in once the outgoing one has cleared; the others lift away or wait below. */
function itemStyle(index: number, activeIndex: number): CSSProperties {
  if (index === activeIndex) {
    return {
      opacity: 1,
      transform: "translate3d(0, 0, 0)",
      transition: `opacity ${IN_MS}ms ${EASE_OUT} ${OUT_MS}ms, transform ${IN_MS}ms ${EASE_OUT} ${OUT_MS}ms`,
    };
  }
  return {
    opacity: 0,
    transform: `translate3d(0, ${index < activeIndex ? -10 : 10}px, 0)`,
    transition: `opacity ${OUT_MS}ms ease-in, transform ${OUT_MS}ms ease-in`,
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
          style={itemStyle(index, activeIndex)}
        >
          {item}
        </span>
      ))}
    </span>
  );
}
