import { buildLlmsTxt } from "@/lib/agentContent";

/** /llms.txt: a plain-text summary of the site and its key pages for AI agents (llmstxt.org). */
export const revalidate = 3600;

export async function GET(): Promise<Response> {
  return new Response(await buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
