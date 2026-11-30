# Performance

## Decisions

- **Few dependencies**: runtime dependencies are limited to what the site renders or calls. The client
  map uses `d3-geo` instead of the whole `d3` bundle; the intro globe needs no library at all.
- **Intro off the main thread**: the home intro plays while the page behind it is still loading and
  hydrating, so nothing in it may depend on the main thread being free.
  - The greetings (`GreetingsOverlay`) are one CSS animation per word, staggered with
    `animation-delay`; they start with the first paint and end the sequence on the last word's
    `animation.finished`. The overlay sits above the intro panel (`z-[70]` over `z-[60]`).
  - The words (`FlowingSlot`), the globe's rise (`BackgroundCircle`), the sweep (`HomeIntro`) and the
    hero's entrance (`HomePage`) are CSS transitions of `transform` and `opacity`, which the compositor
    runs. Do not move them back to framer-motion `x`/`y`/`scale` animations, which run on the main thread.
  - The globe (`RotatingEarth`) is drawn in a worker (`globe.worker.ts`) on an `OffscreenCanvas`, which
    also fetches and parses its dots; browsers without that fall back to the same drawing
    (`lib/globe.ts`) on the main thread. Each frame is plain arithmetic per dot plus one fill (30
    redraws a second on phones and touch tablets), only while on screen and the tab is visible. No
    third-party map download, no grid or outline paths: projecting 13,000 dots through `d3-geo` and
    stroking outlines every frame made 50–60 ms long tasks during the intro.
  - The globe has its own thinned dots, a flat `[lng, lat, ...]` list: `globe-dots.json` (about 8,600
    dots, 88 KB, 21 KB compressed) and `globe-dots-lite.json` for phones and touch tablets (about
    3,900 dots, 35 KB, 9 KB compressed). Regenerate them with `node scripts/generate-globe-dots.mjs`
    when `land-dots.json` changes; that full file (192 KB) is only for the client world map.
  - The whole opening (four greetings, the three words, the sweep) takes about 2.8 s after the first
    paint. Keep it that short: every extra word is time before the visitor sees the page.
- **No idle animation on hidden elements**: the 792 hero glass tiles have no animation of their own;
  they only change when the pointer comes near.
- **Images**: every picture goes through `components/ui/SiteImage.tsx` (use it instead of importing
  `next/image` directly). Files on this site, `/media/...` included, and the hosts in
  `lib/imageHosts.ts` are resized for each screen by the Next.js image optimizer and served as WebP
  (cached for a day); a picture linked from any other host is served as it is, so it still shows. To
  optimize a new remote host, add it to `OPTIMIZED_IMAGE_HOSTS` (it also feeds
  `images.remotePatterns`). Keep new local assets under ~500 KB. The 80 MB brochure PDF is **streamed** from
  disk by `/api/download-brochure` (never read into memory) — compress it when possible.
- **Caching**: `/logo/*` is cached for 30 days. `/images/*` and `/clients/*` are deliberately *not*
  long-cached, because files there can be replaced under the same name and would show stale pictures.
- **Fonts**: `next/font` with `display: swap`, two families (Poppins, Noto Sans), four weights each.
- **Server components** for data-driven pages (blogs, case studies) keep client JavaScript small.
- **Atomic content writes** avoid corrupt JSON if the process dies mid-write.

## Targets

| Metric | Target |
| --- | --- |
| LCP | < 2.5 s |
| INP | < 200 ms |
| CLS | < 0.1 |

Measure with Lighthouse on the production build, mobile profile, at 320 / 768 / 1440 px.

## Mobile animation guidelines

The mobile layout (`components/mobile/`) follows these rules; keep them when editing:

- Animate only `transform` and `opacity`. Promote heavy layers with `transform: translateZ(0)`; use
  `will-change` sparingly.
- Throttle scroll handlers with `requestAnimationFrame` and register them as `{ passive: true }`.
- Prefer `IntersectionObserver` to scroll listeners for reveal-on-scroll.
- Memoise leaf components (`memo`) and callbacks (`useCallback`) that sit in long lists or slides.
- Honour `prefers-reduced-motion`.
- Cancel in-flight work on unmount (`AbortController`, `clearTimeout`, `cancelAnimationFrame`).

## Ideas not done yet

- Split the home page so only the active phase's code loads (`next/dynamic`).
- Replace `useDevice` JS switching with CSS breakpoints where the markup is equivalent.
