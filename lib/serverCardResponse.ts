import { serverCard } from "./mcpServer";

/** The server card as an HTTP response, with the CORS and caching the server-card spec asks for. */
export function serverCardResponse(): Response {
  return new Response(JSON.stringify(serverCard(), null, 2), {
    headers: {
      "Content-Type": "application/mcp-server-card+json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
