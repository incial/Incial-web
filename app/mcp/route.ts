import { NextResponse, type NextRequest } from "next/server";
import { MCP_ERRORS, MCP_PROTOCOL_VERSIONS, handleMcpMessage, mcpFailure } from "@/lib/mcpServer";

/**
 * The site's MCP endpoint (Streamable HTTP, stateless, JSON responses only): read-only tools over the
 * public site content. POST one JSON-RPC message; GET (a server-sent event stream) is not offered.
 * Open to any origin like the pages themselves, since nothing here is private or changes state.
 */
export const dynamic = "force-dynamic";

/** The largest request accepted: every tool takes no input, so real messages are tiny. */
const MAX_BODY_BYTES = 64 * 1024;
/** Per-IP limit (per server instance): 120 messages a minute is plenty for any agent session. */
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX = 120;
const hits = new Map<string, number[]>();

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id",
};

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (now - times[times.length - 1] >= RATE_WINDOW_MS) hits.delete(key);
    }
  }
  return recent.length > RATE_MAX;
}

function json(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: { ...CORS, "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) return json(mcpFailure(null, MCP_ERRORS.INTERNAL_ERROR, "Too many requests. Try again in a minute."), 429);

  const protocolVersion = req.headers.get("mcp-protocol-version");
  if (protocolVersion && !(MCP_PROTOCOL_VERSIONS as readonly string[]).includes(protocolVersion)) {
    return json(mcpFailure(null, MCP_ERRORS.INVALID_REQUEST, `Unsupported MCP-Protocol-Version: ${protocolVersion.slice(0, 20)}`), 400);
  }

  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return json(mcpFailure(null, MCP_ERRORS.INVALID_REQUEST, "Request too large."), 413);
  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) return json(mcpFailure(null, MCP_ERRORS.INVALID_REQUEST, "Request too large."), 413);

  let message: unknown;
  try {
    message = JSON.parse(text);
  } catch {
    return json(mcpFailure(null, MCP_ERRORS.PARSE_ERROR, "Invalid JSON."), 400);
  }

  const response = await handleMcpMessage(message);
  // a notification (no id) is acknowledged with no body
  if (response === null) return new NextResponse(null, { status: 202, headers: CORS });
  return json(response);
}

export function GET(): NextResponse {
  return new NextResponse("This MCP endpoint answers POST requests only (no event stream).", {
    status: 405,
    headers: { ...CORS, Allow: "POST, OPTIONS" },
  });
}

export function OPTIONS(): NextResponse {
  return new NextResponse(null, { status: 204, headers: CORS });
}
