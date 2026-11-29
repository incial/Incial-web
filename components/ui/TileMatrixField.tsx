"use client";

import GlassLottie from "@/components/ui/GlassLottie";
import { useDevice } from "@/hooks";

/**
 * The tile matrix artwork (public/lottie/tiles-matrix.json, 1596 × 1746) lays its tiles on a
 * 150-unit pitch: 10 across and 8 down, with a blank margin all round. Copies are stepped by whole
 * pitches (1500 across, 1200 down), so the tiles carry on at the same spacing across every seam with
 * no gutter, and the field is lifted by the top margin so the first row meets the banner's top edge.
 */
const TILE_STEP_X = 1500 / 1596;
const TILE_STEP_Y = 1200 / 1596;
const TILE_LIFT = 48 / 1596;
const TILE_ASPECT = 1746 / 1596;
/** Rows of copies laid down (three reach the bottom of a banner at every width). */
const TILE_ROWS = 3;

/**
 * The page banners' backdrop: the glass tile matrix at its own size (a third of the screen wide on
 * desktop), repeated edge to edge until it fills the whole banner, every other column mirrored.
 * Very faint (10%) so the words read clearly over it; each tile pulses on its own. Phones lay a
 * single column. Fills its positioned parent.
 */
export default function TileMatrixField() {
  const { isMobile } = useDevice();
  const columns = isMobile ? 1 : 4;
  const width = `calc(var(--tile-w) * ${TILE_STEP_X * (columns - 1) + 1})`;
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden opacity-10 [--tile-w:100vw] md:[--tile-w:38vw] lg:[--tile-w:32vw]">
      <div className="absolute left-1/2 top-0 h-full -translate-x-1/2" style={{ width }}>
        {Array.from({ length: columns * TILE_ROWS }, (_, index) => {
          const column = index % columns;
          const row = Math.floor(index / columns);
          return (
            <div
              key={index}
              className="absolute"
              style={{
                width: "var(--tile-w)",
                height: `calc(var(--tile-w) * ${TILE_ASPECT})`,
                left: `calc(var(--tile-w) * ${TILE_STEP_X * column})`,
                top: `calc(var(--tile-w) * ${TILE_STEP_Y * row - TILE_LIFT})`,
              }}
            >
              <GlassLottie name="tiles-matrix" flip={column % 2 === 1} className="h-full w-full" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
