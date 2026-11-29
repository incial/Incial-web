import { MCP_SERVER_NAME } from "@/lib/mcpServer";
import { absoluteUrl } from "@/lib/seo";

/** The AI Catalog: lists the site's MCP server card so agents can discover it (SEP-2127 discovery). */
export const dynamic = "force-static";

export function GET(): Response {
  const catalog = {
    specVersion: "1.0",
    entries: [
      {
        identifier: `urn:air:incial.in:mcp:${MCP_SERVER_NAME.split("/")[1]}`,
        type: "application/mcp-server-card+json",
        url: absoluteUrl("/mcp/server-card"),
      },
    ],
  };
  return new Response(JSON.stringify(catalog, null, 2), {
    headers: {
      "Content-Type": "application/ai-catalog+json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
