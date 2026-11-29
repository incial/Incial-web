import { buildHomeMarkdown } from "@/lib/agentContent";

/**
 * The home page as Markdown. Served here and, through a rewrite in next.config.ts, at / itself for
 * requests that ask for Markdown (Accept: text/markdown).
 */
export const revalidate = 3600;

export async function GET(): Promise<Response> {
  return new Response(await buildHomeMarkdown(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" },
  });
}
