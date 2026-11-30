import { loadBlogBySlug, loadBlogsData, type BlogPost } from "@/lib/dataLoader";
import { absoluteUrl, jsonLdString, metaDescription, socialMetadata } from "@/lib/seo";
import BlogPostClient from "@/components/features/blogs/BlogPostClient";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await loadBlogBySlug(slug);
  if (!post) return { title: "Blog", robots: { index: false } };
  const description = postDescription(post);
  const url = `/blogs/${post.slug}`;
  const social = socialMetadata({
    title: post.title,
    url,
    description,
    type: "article",
    image: post.image ? { url: post.image, alt: post.title } : undefined,
  });
  return {
    title: post.title,
    description,
    alternates: { canonical: url },
    ...social,
    openGraph: { ...social.openGraph, authors: [post.author] },
  };
}

/** Openings shorter than this get the next paragraph too, so the description is worth reading. */
const MIN_DESCRIPTION_LENGTH = 120;

/** The search description: the article's opening paragraphs, or its byline when it has no text yet. */
function postDescription(post: BlogPost): string {
  const paragraphs = (post.content ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    // headings ("# Title", or "\# Title" when the editor escaped them) are not part of the summary
    .filter((paragraph) => paragraph && !/^\\?#/.test(paragraph));
  let opening = "";
  for (const paragraph of paragraphs) {
    opening = opening ? `${opening} ${paragraph}` : paragraph;
    if (opening.length >= MIN_DESCRIPTION_LENGTH) break;
  }
  return opening ? metaDescription(opening) : `Read "${post.title}" by ${post.author}, a ${post.mins} min read from Incial.`;
}

/** The post's date ("December 09, 2025") as an ISO date, or undefined when it cannot be read. */
function isoDate(value: string): string | undefined {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  // the parsed date is local midnight, so read it back in local time (toISOString would shift the day)
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** schema.org BlogPosting for the article, published by the business in the site-wide graph. */
function postJsonLd(post: BlogPost): string {
  const path = `/blogs/${post.slug}`;
  const published = isoDate(post.date);
  return jsonLdString({
    "@type": "BlogPosting",
    "@id": absoluteUrl(`${path}#article`),
    headline: post.title,
    description: postDescription(post),
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    ...(post.image ? { image: absoluteUrl(post.image) } : {}),
    ...(published ? { datePublished: published } : {}),
    author: { "@type": "Person", name: post.author },
    publisher: { "@id": absoluteUrl("/#organization") },
    timeRequired: `PT${post.mins}M`,
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await loadBlogBySlug(slug);

  if (!post) notFound();

  // Build related posts: same category, exclude current
  const data = await loadBlogsData();
  const pool =
    post.category === "popular" ? data.popularPosts : data.newestPosts;
  const relatedPosts = pool.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: postJsonLd(post) }} />
      <BlogPostClient post={post} relatedPosts={relatedPosts} />
    </>
  );
}
