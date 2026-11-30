import { loadBlogsData } from "@/lib/dataLoader";
import BlogsClient from "@/components/features/blogs/BlogsClient";
import { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Blog: Branding, Technology & Marketing",
  description: "Articles from the Incial team on branding, technology and marketing, from AI in search to content that works.",
  alternates: { canonical: "/blogs" },
  ...socialMetadata({
    title: "The Incial Blog",
    url: "/blogs",
    description: "Articles from the Incial team on branding, technology and marketing, from AI in search to content that works.",
  }),
};

export default async function BlogsPage() {
  const blogsData = await loadBlogsData();
  // Banner comes only from the admin panel; no implicit fallback to a post image.

  return (
    <BlogsClient
      popularPosts={blogsData.popularPosts}
      newestPosts={blogsData.newestPosts}
    />
  );
}
