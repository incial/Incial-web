import FlowingSlot, { slotItemStyle } from "./FlowingSlot";

interface RotatingTextProps {
  wordIndex: number;
  words: string[];
}

const FONT_SIZE = "clamp(1.25rem, 5.2vw, 6rem)";
const LINE_CLASS =
  "flex items-center justify-center gap-[0.28em] whitespace-nowrap [grid-area:1/1] motion-reduce:!transition-none";

/**
 * "We build Brand / Business", then "And Beyond." Each line is centred on its own: the first swaps
 * its last word in a fixed-width slot, and the closing line replaces it whole, so "And" sits right
 * next to "Beyond." and that line is centred too, however much shorter it is.
 */
export default function RotatingText({ wordIndex, words }: RotatingTextProps) {
  const lastIndex = words.length - 1;
  const isLast = wordIndex >= lastIndex;
  const lineIndex = isLast ? 1 : 0;

  return (
    <div className="grid w-full place-items-center px-4 text-center font-light text-stage-ink" style={{ fontSize: FONT_SIZE }}>
      <div aria-hidden={isLast} className={LINE_CLASS} style={slotItemStyle(0, lineIndex)}>
        <span>
          We <span className="italic">build</span>
        </span>
        <FlowingSlot activeIndex={Math.min(wordIndex, lastIndex - 1)} items={words.slice(0, lastIndex)} />
      </div>
      <div aria-hidden={!isLast} className={LINE_CLASS} style={slotItemStyle(1, lineIndex)}>
        <span className="italic">And</span>
        <span>{words[lastIndex]}</span>
      </div>
    </div>
  );
}
