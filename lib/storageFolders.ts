/**
 * Where uploads are stored: one private bucket, organised by website page under its `incial-web/`
 * root (lib/s3.ts), so every file sits next to the page that uses it:
 *
 *   incial-web/
 *     pages/home/          lettering, services/{images,videos}, stories/{images,videos}
 *     pages/about/         page images, team/
 *     pages/products/      images/, videos/
 *     pages/case-studies/
 *     pages/blog/
 *     pages/careers/
 *     pages/learn-together/ session/, events/, gallery/, people/
 *     shared/              client-logos/ (used on several pages), uploads/ (anything else)
 *
 * Every admin upload field takes its folder from here, so the layout is defined in one place. Files
 * uploaded before this layout keep their addresses (stored files are never moved or overwritten in
 * place: pages link to them); the media library lists those under "Older" folders.
 * Client-safe: plain strings only.
 */
export const STORAGE_FOLDERS = {
  home: {
    lettering: "pages/home/lettering",
    serviceImages: "pages/home/services/images",
    serviceVideos: "pages/home/services/videos",
    storyImages: "pages/home/stories/images",
    storyVideos: "pages/home/stories/videos",
  },
  about: {
    images: "pages/about",
    team: "pages/about/team",
  },
  products: {
    images: "pages/products/images",
    videos: "pages/products/videos",
  },
  caseStudies: "pages/case-studies",
  blog: "pages/blog",
  careers: "pages/careers",
  learnTogether: {
    session: "pages/learn-together/session",
    events: "pages/learn-together/events",
    gallery: "pages/learn-together/gallery",
    people: "pages/learn-together/people",
  },
  shared: {
    clientLogos: "shared/client-logos",
    uploads: "shared/uploads",
  },
} as const;

/** The media library's folders with friendly names, in the order it offers them. */
export const MEDIA_FOLDERS: ReadonlyArray<{ id: string; label: string }> = [
  { id: STORAGE_FOLDERS.home.lettering, label: "Home · Lettering photos" },
  { id: STORAGE_FOLDERS.home.serviceImages, label: "Home · Service pictures" },
  { id: STORAGE_FOLDERS.home.serviceVideos, label: "Home · Service videos" },
  { id: STORAGE_FOLDERS.home.storyImages, label: "Home · Case story pictures" },
  { id: STORAGE_FOLDERS.home.storyVideos, label: "Home · Case story videos" },
  { id: STORAGE_FOLDERS.about.images, label: "About · Page images" },
  { id: STORAGE_FOLDERS.about.team, label: "About · Team photos" },
  { id: STORAGE_FOLDERS.products.images, label: "Products · Images" },
  { id: STORAGE_FOLDERS.products.videos, label: "Products · Videos" },
  { id: STORAGE_FOLDERS.caseStudies, label: "Case studies" },
  { id: STORAGE_FOLDERS.blog, label: "Blog" },
  { id: STORAGE_FOLDERS.careers, label: "Careers" },
  { id: STORAGE_FOLDERS.learnTogether.session, label: "LearnTogether · Current session" },
  { id: STORAGE_FOLDERS.learnTogether.events, label: "LearnTogether · Events" },
  { id: STORAGE_FOLDERS.learnTogether.gallery, label: "LearnTogether · Gallery" },
  { id: STORAGE_FOLDERS.learnTogether.people, label: "LearnTogether · People" },
  { id: STORAGE_FOLDERS.shared.clientLogos, label: "Shared · Client logos" },
  { id: STORAGE_FOLDERS.shared.uploads, label: "Shared · Other uploads" },
  // folders from before this layout: their files stay where they are
  { id: "images/about", label: "Older · About" },
  { id: "images/about/team", label: "Older · About team" },
  { id: "clients", label: "Older · Client logos" },
  { id: "images/products", label: "Older · Products" },
  { id: "videos/products", label: "Older · Product videos" },
  { id: "images/case-studies", label: "Older · Case studies" },
  { id: "images/blogs", label: "Older · Blog posts" },
  { id: "images/learntogether", label: "Older · LearnTogether" },
  { id: "images", label: "Older · Images" },
  { id: "uploads", label: "Older · Uploads" },
];
