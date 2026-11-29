import { KEY_PAGES, SITE_DESCRIPTION, SITE_NAME, loadAgentData, type AgentData } from "./agentContent";
import { SITE_URL, absoluteUrl } from "./seo";
import { SERVICE_PILLARS } from "./servicePillars";

/**
 * The site's MCP server (Model Context Protocol, Streamable HTTP, stateless): a few read-only tools that
 * answer from the same public content the pages show. Nothing here writes, sends or reveals anything
 * that is not already on the website. Served at /mcp; described by the server card.
 */

export const MCP_SERVER_NAME = "in.incial/website";
export const MCP_SERVER_VERSION = "1.0.0";
/** The protocol versions this server speaks, newest first (all use the same tools surface). */
export const MCP_PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"] as const;
export const MCP_ENDPOINT_PATH = "/mcp";

const INSTRUCTIONS =
  "Read-only facts about Incial, a creative digital agency: its services, software products, case studies, main pages and contact details. To start a project, send the person to the contact page.";

interface ToolDefinition {
  name: string;
  title: string;
  description: string;
  run: (data: AgentData) => unknown;
}

const TOOLS: readonly ToolDefinition[] = [
  {
    name: "get_contact_details",
    title: "Contact details",
    description: "Incial's email, phone, WhatsApp link, location, careers email and contact page.",
    run: ({ site }) => ({
      ...site.contact,
      careersEmail: site.careersEmail,
      contactPage: absoluteUrl("/contact"),
      socialProfiles: site.social.map((link) => ({ platform: link.platform, url: link.url })),
    }),
  },
  {
    name: "list_services",
    title: "Services",
    description: "The services Incial offers (technology, branding, marketing, media), each with a summary, what it includes and its page.",
    run: () =>
      SERVICE_PILLARS.map((pillar) => ({
        name: pillar.label,
        summary: pillar.summary,
        includes: pillar.offerings.map((offering) => offering.name),
        url: absoluteUrl(`/services/${pillar.slug}`),
      })),
  },
  {
    name: "list_products",
    title: "Products",
    description: "The software products Incial builds and runs, with a one-line description and where to try each.",
    run: ({ products }) => products,
  },
  {
    name: "list_case_studies",
    title: "Case studies",
    description: "Incial's published client case studies, with the kind of work and a link to each.",
    run: ({ cases }) => cases.map((study) => ({ ...study, url: absoluteUrl(`/case-studies/${study.slug}`) })),
  },
  {
    name: "list_site_pages",
    title: "Site pages",
    description: "The main pages of incial.in with what each covers, plus the llms.txt summary and the Markdown home page.",
    run: () => ({
      pages: KEY_PAGES.map((page) => ({ ...page, url: absoluteUrl(page.path) })),
      summary: absoluteUrl("/llms.txt"),
      markdown: absoluteUrl("/index.md"),
    }),
  },
];

/** The server card (SEP-2127): who this server is and where to connect. Holds no secrets. */
export function serverCard(): Record<string, unknown> {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    name: MCP_SERVER_NAME,
    title: SITE_NAME,
    description: "Read-only facts about Incial: services, products, case studies, pages and contact.",
    version: MCP_SERVER_VERSION,
    websiteUrl: SITE_URL,
    icons: [{ src: absoluteUrl("/logo/Logoo-white.svg"), mimeType: "image/svg+xml", sizes: ["any"], theme: "dark" }],
    remotes: [
      {
        type: "streamable-http",
        url: absoluteUrl(MCP_ENDPOINT_PATH),
        supportedProtocolVersions: [...MCP_PROTOCOL_VERSIONS],
      },
    ],
  };
}

// ── JSON-RPC ────────────────────────────────────────────────────────────────

type JsonRpcId = string | number;

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: JsonRpcId | null;
  method: string;
  params?: Record<string, unknown>;
}

export type JsonRpcResponse =
  | { jsonrpc: "2.0"; id: JsonRpcId | null; result: unknown }
  | { jsonrpc: "2.0"; id: JsonRpcId | null; error: { code: number; message: string } };

const PARSE_ERROR = -32700;
const INVALID_REQUEST = -32600;
const METHOD_NOT_FOUND = -32601;
const INVALID_PARAMS = -32602;
const INTERNAL_ERROR = -32603;

function failure(id: JsonRpcId | null, code: number, message: string): JsonRpcResponse {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

function isRequest(value: unknown): value is JsonRpcRequest {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const candidate = value as Record<string, unknown>;
  const idOk = candidate.id === undefined || candidate.id === null || typeof candidate.id === "string" || typeof candidate.id === "number";
  const paramsOk = candidate.params === undefined || (typeof candidate.params === "object" && candidate.params !== null && !Array.isArray(candidate.params));
  return candidate.jsonrpc === "2.0" && typeof candidate.method === "string" && idOk && paramsOk;
}

function negotiateVersion(requested: unknown): string {
  return typeof requested === "string" && (MCP_PROTOCOL_VERSIONS as readonly string[]).includes(requested)
    ? requested
    : MCP_PROTOCOL_VERSIONS[0];
}

async function callTool(id: JsonRpcId, params: Record<string, unknown>): Promise<JsonRpcResponse> {
  const tool = TOOLS.find((candidate) => candidate.name === params.name);
  if (!tool) return failure(id, INVALID_PARAMS, `Unknown tool: ${String(params.name).slice(0, 60)}`);
  try {
    const value = tool.run(await loadAgentData());
    return {
      jsonrpc: "2.0",
      id,
      result: { content: [{ type: "text", text: JSON.stringify(value, null, 2) }], structuredContent: { result: value }, isError: false },
    };
  } catch (error) {
    console.error(`MCP tool "${tool.name}" failed`, error);
    return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: "The site's content could not be read. Try again shortly." }], isError: true } };
  }
}

/**
 * Answers one parsed JSON-RPC message. Notifications (no id) get null: the endpoint replies 202 with
 * no body. Every tool takes no input, so callers cannot steer what is read.
 */
export async function handleMcpMessage(message: unknown): Promise<JsonRpcResponse | null> {
  if (!isRequest(message)) return failure(null, INVALID_REQUEST, "Expected a single JSON-RPC 2.0 request.");
  const { id, method, params = {} } = message;
  if (id === undefined || id === null) return null; // notification, e.g. notifications/initialized

  switch (method) {
    case "initialize":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: negotiateVersion(params.protocolVersion),
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: MCP_SERVER_NAME, title: SITE_NAME, version: MCP_SERVER_VERSION, websiteUrl: SITE_URL },
          instructions: `${SITE_DESCRIPTION} ${INSTRUCTIONS}`,
        },
      };
    case "ping":
      return { jsonrpc: "2.0", id, result: {} };
    case "tools/list":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          tools: TOOLS.map((tool) => ({
            name: tool.name,
            title: tool.title,
            description: tool.description,
            inputSchema: { type: "object", properties: {}, additionalProperties: false },
            annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
          })),
        },
      };
    case "tools/call":
      return callTool(id, params);
    default:
      return failure(id, METHOD_NOT_FOUND, `Method not supported: ${method.slice(0, 60)}`);
  }
}

export const MCP_ERRORS = { PARSE_ERROR, INVALID_REQUEST, INTERNAL_ERROR } as const;
export { failure as mcpFailure };
