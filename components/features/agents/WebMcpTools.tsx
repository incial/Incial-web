"use client";

import { useEffect } from "react";

interface ContactDetails {
  email: string;
  phone: string;
  whatsapp: string;
  location: string;
}

interface PageLink {
  path: string;
  title: string;
  about: string;
}

interface ServiceLink {
  name: string;
  summary: string;
  path: string;
}

interface WebMcpToolsProps {
  contact: ContactDetails;
  pages: readonly PageLink[];
  services: readonly ServiceLink[];
}

/** A tool result as WebMCP expects it: one block of text (here, JSON). */
interface ToolResult {
  content: { type: "text"; text: string }[];
}

interface WebMcpTool {
  name: string;
  description: string;
  inputSchema: { type: "object"; properties: Record<string, unknown>; additionalProperties: false };
  annotations: { readOnlyHint: true };
  execute: () => Promise<ToolResult>;
}

/** The parts of the WebMCP browser API this uses (navigator.modelContext; not in every browser). */
interface ModelContext {
  registerTool: (tool: WebMcpTool) => unknown;
  unregisterTool?: (name: string) => unknown;
}

const NO_INPUT = { type: "object", properties: {}, additionalProperties: false } as const;

function textResult(value: unknown): ToolResult {
  return { content: [{ type: "text", text: JSON.stringify(value, null, 2) }] };
}

function absolute(path: string): string {
  return new URL(path, window.location.origin).toString();
}

/**
 * Offers in-browser AI agents a few read-only tools for this site through WebMCP
 * (navigator.modelContext.registerTool): the contact details, the services and the main pages.
 * Renders nothing; does nothing in browsers without WebMCP. No tool changes anything or sends data.
 */
export default function WebMcpTools({ contact, pages, services }: WebMcpToolsProps) {
  useEffect(() => {
    const modelContext = (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
    if (!modelContext || typeof modelContext.registerTool !== "function") return;

    const tools: WebMcpTool[] = [
      {
        name: "get_contact_details",
        description: "Get Incial's contact details: email, phone, WhatsApp link, location and the contact page address.",
        inputSchema: NO_INPUT,
        annotations: { readOnlyHint: true },
        execute: async () => textResult({ ...contact, contactPage: absolute("/#contact") }),
      },
      {
        name: "list_services",
        description: "List the services Incial offers (branding, technology, marketing, media), each with a summary and its page.",
        inputSchema: NO_INPUT,
        annotations: { readOnlyHint: true },
        execute: async () => textResult(services.map((service) => ({ ...service, url: absolute(service.path) }))),
      },
      {
        name: "list_site_pages",
        description: "List the main pages of incial.in with what each one covers, plus the llms.txt summary and Markdown home page.",
        inputSchema: NO_INPUT,
        annotations: { readOnlyHint: true },
        execute: async () =>
          textResult({
            pages: pages.map((page) => ({ ...page, url: absolute(page.path) })),
            summary: absolute("/llms.txt"),
            markdown: absolute("/index.md"),
          }),
      },
    ];

    const registered: string[] = [];
    for (const tool of tools) {
      try {
        modelContext.registerTool(tool);
        registered.push(tool.name);
      } catch (error) {
        // already registered (e.g. a remount) or rejected by the browser: the page works without it
        console.warn(`WebMCP tool "${tool.name}" was not registered`, error);
      }
    }
    return () => {
      for (const name of registered) {
        try {
          modelContext.unregisterTool?.(name);
        } catch {
          // the browser already dropped it
        }
      }
    };
  }, [contact, pages, services]);

  return null;
}
