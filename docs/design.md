# Design System — Home Page

The visual language of the home page (`components/features/home/`). New sections and changes to existing ones must use these tokens, patterns and motion rules, so the page keeps reading as one piece. The performance rules in [`performance.md`](performance.md) still apply on top of this.

---

## 1. Principles

- **Quiet, editorial, confident.** Large light-weight type, generous space, one accent colour. Decoration (glass, grids, motion) supports the words; it never competes with them. If an effect is noticeable before the headline, tone it down.
- **Light and dark stages alternate.** The page moves between a light surface and a black stage, joined by soft curves rather than hard lines.
- **Motion clarifies; it never blocks.** Things rise into place once, hover states respond quickly, and nothing hijacks scrolling.

---

## 2. Tokens

### Colour

| Token | Value | Use |
| --- | --- | --- |
| Ink | `#151716` | All text and icons on light surfaces. Use opacity for hierarchy: body copy `/60`, emphasised copy `/85`, labels `/50`, giant index numbers `/[0.08]`. |
| Light surface | `#f3f6fb` | The hero (the blue-grey "paper"). |
| White | `#ffffff` | Cards, and the white sections (services lettering, service pillars, clients, testimonials). |
| Black stage | `#000000` | Statement, Global Presence, Contact. White ink on it. |
| Accent | `#1463ff` | Used sparingly on light surfaces: the logo chip glow. Headings on white stay in plain ink. |
| Accent on dark | `#56A6FF` | The same accent on black: accent words and stats in Global Presence; the keyboard focus ring site-wide. |
| Contact ink | `#0b1640` | Text inside the white contact form card and pills. |

The `.stage-light` class (in `app/globals.css`) switches shared components (header, buttons, logos) to dark ink on the light home page. Mark every section with `data-tone="light"` or `data-tone="dark"`: the header reads it to choose its ink colour.

### Typography

One typeface: **Poppins** (`--font-sans`; mono and serif also map to Poppins).

| Role | Size | Weight / tracking |
| --- | --- | --- |
| Section heading | `clamp(2.6rem, 1.2rem + 5vw, 6rem)`; contact runs larger. In a pinned, one-screen section, cap it by height too: `clamp(2.6rem, min(1rem + 4.2vw, 10dvh), 5.75rem)` | `font-normal`, `leading-[1.04]`, `tracking-[-0.045em]` |
| Card title (open) | `clamp(1.9rem, min(1rem + 2.2vw, 5.5dvh), 3rem)` | `font-normal`, `tracking-[-0.045em]` |
| Lead copy | `clamp(0.95rem, 0.88rem + 0.3vw, 1.1rem)` | regular, `leading-relaxed`, ink `/60`, first phrase ink `/85` |
| Eyebrow label (inside cards) | `11px` | `font-medium uppercase tracking-[0.2em]`, ink `/50` |
| Index number | `clamp(3.25rem, min(5.5vw, 8dvh), 5rem)` | `font-light`, ink `/[0.08]`, written `01.` |

**Two-tone headlines** belong on the black stage only: the first part in white, the payoff in *italic* `#56A6FF` ("From Kerala, *for the world.*"). Headings on white sections stay one colour (ink), with no accent and no label pill above them.

### Shape, depth and spacing

- **Radius:** section-scale curves are elliptical (see §3). Cards use `22px` (smaller ones `rounded-2xl`). A picture at the top of a card runs edge to edge and fades into the card (masked to transparent at its bottom) rather than sitting in a framed box. Pills and buttons are fully round.
- **Card ring:** `ring-1 ring-black/[0.05]`. Keyboard focus shows a `#56a6ff` ring.
- **Card shadow:** resting `0 14px 40px -28px rgba(21,23,22,0.28)`; raised or open `0 30px 70px -34px rgba(21,23,22,0.3)`. Shadows are soft and low; never a hard drop shadow.
- **Section padding:** fluid, from `clamp(5rem, 10vw, 8rem)` at the top. Add extra bottom padding (`clamp(8rem, 14vw, 12rem)`) when the next section overlaps it.
- **Content width:** `max-w-[1280px]` for card layouts; text blocks are capped in characters (`max-w-[14ch]`–`[16ch]` headings, `max-w-[30rem]`–`[34rem]` lead copy).

### Motion

Easings and timings live in `app/globals.css`:

- `--ease-out-soft: cubic-bezier(0.22, 1, 0.36, 1)` — the default; in framer-motion, `[0.22, 1, 0.36, 1]`.
- `--ease-in-out-soft: cubic-bezier(0.65, 0, 0.35, 1)` — sweeps and long moves.
- `--micro-fast: 160ms`, `--micro: 320ms`, `--micro-slow: 520ms` — hover and focus.

---

## 3. Section rhythm and seams

Current order: Intro (black) → Hero (light surface) → Statement (black) → Services lettering (white) → Clients (white) → **Service pillars (white)** → Testimonials (white) → Global Presence (black) → Contact (black).

How neighbouring sections meet:

- **Curved bottom edge** (hero, testimonials): as the section's end scrolls up, its bottom rounds into a wide ellipse (`border-bottom-*-radius: 50% var(--curve)`, up to `min(14dvh, 16vw)`) over the black section beneath it, which starts underneath with a matching negative margin.
- **Rounded-top overlap** (clients): the next section rises over the previous one with `rounded-t-[clamp(1.75rem,4vw,3rem)]` and a matching `-mt`.
- **Liquid seam wave** (`LiquidSeamWave`): a soft wave between black and white (Statement → Services lettering).
- **Same colour** (services lettering → clients → service pillars): white sections simply continue; the clients section's rounded top rises over the end of the lettering section. The lettering section holds on screen for half a screen of scrolling (sticky inside a `150dvh` box), its letters start revealing a third of a screen before it arrives, and a fast wheel flick that would overshoot it glides onto it instead (0.55s), going down or back up, so it is never skipped. The clients section's rounded top rises over the end of the pillars section.

Never butt two different colours together with a straight hard edge.

---

## 4. Shared patterns

| Pattern | Where | Rules |
| --- | --- | --- |
| `LiquidButton` | Calls to action | `ink` on light surfaces, `outline` for the second action. Wrap the main calls to action in `Magnetic`. |
| Icon chip | Inside cards | `32px` square, `rounded-[0.6rem]`, `16px` icon, lucide icon at `strokeWidth={1.8}`. Resting: ink `/[0.05]` background with ink icon. Active: solid ink with white icon. |
| Glass objects | `GlassTorus` (a ring of glass discs), `GlassTwist` (the same discs on a path instead of a circle: `shape="loop"` is a figure-eight, `shape="wave"` an open S-curve, and `ribbonPath` an open line sketched as fractions of its box, with gentle sway, half-roll with the slope and smooth gliding between path samples) | Few and large, at about 50–60% opacity with softened colour, at the edges and never behind body copy. The home page uses none (the hero torus was removed); the Products page has two flowing rings at its edges (`FlowingGlass`), held in place while their discs flow. The services lettering section is plain white with generous space below it (`pb-[clamp(19rem,42dvh,34rem)]`). The 3D objects pause off screen. |
| Grid frame | Services lettering section and service pillars section | The about page's editorial grid (`components/ui/GridFrame.tsx`): hairlines (`black/12` on light, `white/15` on dark) with a `+` where they cross (blue `#56A6FF` on light, white on dark). `GridFrameAround` hugs a content box at a medium, constant gap (24px at the sides, 36px above and below), and every line fades out softly past its corners. Both sections use the same content box (side padding `md:px-16 lg:px-20`, 1280px cap), so their vertical lines sit at exactly the same positions and the grid reads as one continuous grid from the lettering down into the cards. Phones keep only the horizontal lines. |
| Page banner | `ShaderHero` (About, Case Studies, Products, Blogs, Careers, each blog post); the case study detail panel keeps the near-black shader backdrop | One look for every banner: a near-black surface (`#0a0a0b`) lit by soft white light rays from the top centre that lean slightly toward the cursor (`LightRays`, ported from React Bits), a faint square line grid at 3% opacity that fades toward the edges (`BannerGrid`), breadcrumbs, a large static heading (no hover effect), a tagline, and the curved bottom edge. No background photo. A banner gets the grid by default; pass `decoration={null}` for none. Learn Together keeps its own green hero. |
| Card video | `CardVideo` | Muted, looping, inline. Loads near the screen, pauses off it, fades in over its still. The still alone for reduced motion. Clips ≤ 500 KB in `public/videos/`; larger media goes to S3. |
| Entrance | Headings, copy, cards | Rise 24px and fade in, once, on entering the screen (`whileInView`, `once: true`), with a 0.08s stagger between siblings. |
| Hover | Cards, links, pills | Cards lift (`-translate-y-1`) and may tilt toward the mouse (`useTilt`, ≤ 4°). Arrows slide `translate-x-1`. Pill icons tilt `-12°` and grow to 110%. Mouse only: touch never triggers hover effects. |

---

## 5. Service pillars section (`HomeServicePillars`)

Replaces the earlier black, scroll-pinned pillar showcase. Content comes from `SERVICE_PILLARS` in `lib/servicePillars.ts`, shared with the services pages (§6).

**Layout (white by default; a `DARK_SURFACE` testing flag in the component draws it black with white text, with the cards staying white)**

- **One screen on desktop:** the heading row and the card row together fit a single viewport (checked at 1024×768 and 1700×935), and they are what stays pinned. After the pinned runway comes a `clamp(4.5rem, 9vw, 7rem)` spacer, so the clients section's rounded top (which overlaps the end of this section) never covers the last card or its shadow.
- **Heading row:** two columns (`1.4fr / 1fr`), top-aligned.
  - Left: "Four crafts, one roof." in plain ink (`max-w-[14ch]`).
  - Right: the lead line (`max-w-[34rem]`, its opening phrase in ink `/85`), then a small, static `ink` `LiquidButton` ("Start a project →" to the contact form, `/#contact`). The button does not follow the pointer.
  - **The lead line follows the open card:** each pillar has its own (`lead` in the data). All four sit in the same grid cell and cross-fade (opacity plus a 6px rise, `700ms`, ease-out-soft), so nothing shifts. Phones show the general line.
  - No label pill and no accent colour.
- **Card row:** four cards in a row, vertically centred, `20px` apart, up to `1280px` wide. The open card is about 1.8× as wide and 1.5× as tall as a closed one.
  - **Closed card** (`flex: 1`, `min(39dvh, 26rem)` tall): the giant faint index number top-left, a small round arrow chip top-right (fills ink and turns up-right on hover), the brand mark as a faint watermark cropped into the bottom-right corner (`brightness-0`, 4.5% opacity, rising to 7% and growing slightly on hover), then the icon chip and the pillar name at the bottom-left.
  - **Open card** (`flex: 1.8`, `min(57dvh, 38rem)` tall, so it reaches above and below the others, and no arrow chip): the pillar's looping video fills the top three-quarters, inset `8px` inside a white frame with `16px` inner corners (as in the reference), and fades into white (`mask-image: linear-gradient(#000 35%, transparent 85%)` over that area). On the white below sit the solid icon chip, the large title ("We create."), the one-sentence summary, and a dark pill button: "Explore media production →".
- **Phones (≤ 768px):** no pinning. The heading row stacks, and all four cards are shown open and stacked (4:3 video, text overlapping its faded bottom).

**Behaviour (desktop)**

- **Scroll drives the cards, not hover.** A runway `100dvh + 4 × 55dvh` tall keeps the heading row and cards pinned (`position: sticky`). Each quarter of the runway opens the next card: it widens across the row and shows its details while the others close up. Scrolling is never locked or hijacked.
- **Every card is a link** to its pillar's page (`/services/<slug>`). The title's link stretches over the whole card with `::after`.
- Opening resizes the cards with framer-motion's layout animation (transform-based, `0.7s`, ease-out-soft). The open card's video fades in, and its details rise in `0.2s` later. Reduced motion: instant, no animation, and the video's still instead of the clip.

---

## 6. Service pillar pages (`/services/[pillar]`)

The services area uses the home page's light style. The old black services scroller and its mobile slides are gone.

- **Shared frame (`ServicesShell`, used by every pillar page):** header and menu (dark ink over light sections, white over dark, via `useHeaderOnDark`), then the white page. Its bottom rounds over the black close as it scrolls up (`useCurvedEdge`, the same curve as the home hero), and the close starts underneath it with `-mt-[min(14dvh,16vw)]`.
- **The close:** "Get your quote today." on black, large (`clamp(3.4rem, 1.4rem + 8vw, 9.5rem)`, semibold, at least `min(70dvh, 44rem)` tall). Below it, one line ("We reply within 24 hours…"), a white `solid` "Contact us →" button (to `/#contact`), outline email and WhatsApp pills with icons, and then the footer.
- **No separate services page:** the services live on the home page (the "Four crafts, one roof." section, `#what-we-do`). `/services` redirects there, and each pillar page's "← All services" link and the site menu point to it.
- **`/services/[pillar]` (`PillarPage`):**
  - an "← All services" link, the pillar's icon, number and name, the headline on the left and the intro on the right, then its video wide across the page (`21:9`);
  - "What we offer" as numbered cards;
  - "How we work" (four steps) and "Tools we work with";
  - "See it in our work" (links to the related case studies) and "Explore our other services";
  - then the close.
  Built statically for the four slugs; any other slug is a 404.
- **Videos:** one muted loop per pillar in `public/videos/services/`, each under 500 KB, 768×528, about 7 seconds (free Pexels clips, compressed with ffmpeg).
