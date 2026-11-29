# Admin panel

## Access

- URL: `/admin`. Unauthenticated users are redirected to `/admin/login` by `proxy.ts` (Next.js 16 name for middleware).
- Sign-in is Google OAuth. Only addresses listed in `ADMIN_GOOGLE_EMAILS` (comma-separated) are allowed;
  an empty list denies everyone.
- Admin pages set `noindex` and are disallowed in `robots.txt`.

## Content model

The admin is laid out like the website: the sidebar's **Pages** group has one entry per page, and
**Across the site** holds what several pages share. Each admin screen edits one section of the
content store (the database, with `data/<section>.json` as the seed and fallback):

| Website page | Admin screen | Section |
| --- | --- | --- |
| Home: lettering photos, service cards, case story cards | `/admin/home` (Home page → Pictures & services) | `home` |
| Home: client logos, map, testimonials | `/admin/clients` (Home page → Clients & testimonials) | `clients` |
| Home: global presence stats | `/admin/trust` (Home page → Global presence) | `trust` |
| Service pages (`/services/<pillar>`): picture, video, title, summary, case links | `/admin/home#services` | `home` |
| About | `/admin/about` | `about` |
| Products | `/admin/products` | `products` |
| Case studies | `/admin/casestudies` | `casestudies` |
| Blog | `/admin/blogs` | `blogs` |
| Careers: open roles (with apply links), perks | `/admin/careers` | `careers` |
| LearnTogether: current session, events (with a show/hide switch), gallery, testimonials | `/admin/learntogether` | `learntogether` |
| Every page: contact details, careers email, social links | `/admin/site` (Contact & links) | `site` |
| Every page: section on/off switches | `/admin/settings` | `sections` |

`home`, `site` and `careers` start from the built-in content in `lib/siteContent.ts` (which
`data/home.json`, `data/site.json` and `data/careers.json` mirror); an empty field or list shows the
built-in version. They are checked by `lib/siteContentValidation.ts` before saving. Deleting an
entry in a list asks for confirmation and saves straight away.

`scripts/learntogether-demo-event.mjs` adds, hides (`--disable`) or shows (`--enable`) a demo
LearnTogether event directly in the database; it only reports what it would do until `--apply`.

### Images

Each image slot uses `components/admin/ImageUpload.tsx`: upload a file (PNG/JPEG/WebP/GIF/AVIF; the picker
rejects files over 5 MB and the server enforces a hard 10 MB limit) or paste a URL. Uploads land in ImageKit under `/incial-web/<folder>` and the
returned URL is stored in the JSON.

**Case studies** have a *cover* image (list thumbnail), a *hero* image (page banner) and a free-form
*gallery* (`images[]`). If one of cover/hero is empty or still the placeholder (`case1.*`), the other is
used (`lib/imageUtils.ts → pickImage`). The list-page banner uses `heroBanner`, falling back to the
predefined `/images/case1.webp`.

**Blogs** have one main `image`, an optional `heroBanner` for the list page, and an optional gallery
(`images[]`) interleaved into the article text.

## API

`/api/admin/[section]` — `section` must be one of `about, clients, trust, blogs, services, casestudies,
products, sections`.

| Method | Auth | Behaviour |
| --- | --- | --- |
| `GET` | none (content is public) | returns the JSON file, `no-store` |
| `PUT` | admin session **or** `Authorization: Bearer $ADMIN_SECRET` | validates (blogs get full schema validation), writes atomically (temp file + rename), revalidates affected pages and the sitemap. Body limit 2 MB. |

`/api/upload` (`POST`, multipart `file` + optional `folder`) uses the same auth. Folder names are limited to
`[a-z0-9_-]` segments so uploads cannot escape `/incial-web`.

Server actions are public endpoints too — every mutation in `service.actions.ts` re-checks the session.

## Important: where the data lives

Content is stored on the **server's filesystem**. Local `data/*.json` and production `data/*.json` are
independent copies. Edits made in the production admin do not appear on your laptop, and deploying a build
that contains older `data/*.json` files overwrites the production edits. See [deployment.md](deployment.md).
