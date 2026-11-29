import { serverCardResponse } from "@/lib/serverCardResponse";

/** The MCP server card (SEP-2127) for the site's read-only MCP endpoint at /mcp. */
export const dynamic = "force-static";

export function GET(): Response {
  return serverCardResponse();
}
