"use client";

import { useRef, type CSSProperties } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";

/** The statement shown below the hero. */
const STATEMENT =
  "At Incial, we believe every business deserves a brand people remember, technology that simply works, and growth you can see - and we're here to build it.";
/** How much the page scrolls while the words light up, in viewport heights (plus one screen pinned). */
const SCROLL_DVH = 140;

interface WordToken {
  text: string;
  start: number;
}

function tokenize(): { words: WordToken[]; total: number } {
  const words: WordToken[] = [];
  let position = 0;
  for (const word of STATEMENT.split(" ")) {
    words.push({ text: word, start: position });
    position += word.length + 1;
  }
  return { words, total: position };
}
const { words: WORDS, total: TOTAL } = tokenize();

/**
 * How bright each letter is, worked out by CSS from the sentence's `--lit` (how many letters along
 * the light has reached, a fraction while it moves) and the letter's own `--i`: dim at 0.32, then
 * brightening over about six letters as the light passes, so it glides instead of switching.
 */
const LETTER_STYLE = "clamp(0.32, calc(0.32 + (var(--lit) - var(--i)) * 0.12), 1)";

/** One word, kept on one line; each letter carries its place in the sentence. Rendered once. */
function Word({ token }: { token: WordToken }) {
  return (
    <span className="inline-block whitespace-nowrap">
      {Array.from(token.text).map((letter, offset) => (
        <span key={offset} style={{ ["--i" as string]: token.start + offset, opacity: LETTER_STYLE } as CSSProperties}>
          {letter}
        </span>
      ))}
    </span>
  );
}

/**
 * The black statement after the hero: one large sentence pinned in the middle of the screen.
 * It starts dim grey; as the page scrolls it lights up in white letter by letter, left to right,
 * then the page moves on. The scroll only updates one CSS variable on the sentence (no React
 * re-render of its letters, no per-letter transitions), so it stays smooth on phones.
 */
export default function HomeStatement() {
  const ref = useRef<HTMLElement>(null);
  const sentenceRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 30%", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const lit = Math.min(1, Math.max(0, progress / 0.9)) * TOTAL;
    sentenceRef.current?.style.setProperty("--lit", lit.toFixed(2));
  });

  return (
    <section ref={ref} data-tone="dark" aria-label="About Incial" className="relative bg-black text-white" style={{ height: `${100 + SCROLL_DVH}svh` }}>
      <div className="sticky top-0 flex h-svh items-center justify-center px-6">
        <p className="sr-only">{STATEMENT}</p>
        <div className="w-full">
          <div
            ref={sentenceRef}
            aria-hidden
            style={{ ["--lit" as string]: 0 } as CSSProperties}
            className="mx-auto w-fit max-w-[24ch] text-[clamp(2rem,1rem+3.4vw,4.5rem)] font-normal leading-[1.18] tracking-[-0.03em]"
          >
            {WORDS.map((word) => (
              <span key={word.start}>
                <Word token={word} />{" "}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
