// Site: the library as an MCP server, read-only and without sessions. It speaks the 2026-07-28 revision, where every
// request stands alone, and the earlier ones that open with "initialize". No I/O here: a message goes in, an answer comes out.

import type { Item } from "./registry";
import { find } from "./find";

export const MODERN = "2026-07-28";
export const LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26"] as const;
const META = "io.modelcontextprotocol/";
const DAY = 86_400_000;

export type Library = {
  items: readonly Item[];
  categories: readonly { id: string; title: string }[];
  version: string;
  markdown: (entry: Item, withSource: boolean) => string;
  install: (name: string) => string;
  setup: () => string;
  conventions: () => string;
};
type Json = Record<string, unknown>;
export type Answer = { status: number; body?: Json };

const INSTRUCTIONS =
  "Rivier UI is a library of React components that are copied into a project and become its own. Before writing an interface component by hand, call search_components with what is needed, then get_component for how to use it. Add it with the shadcn command given. Call get_setup once in a project that does not have the library yet.";
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

const tools = (library: Library): Json[] => [
  {
    name: "search_components",
    title: "Search components",
    description: "Finds Rivier UI components by what is needed, in plain words. Without a query it lists them all. Each result has its name, what it is, when to use it and the command that adds it.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What is needed, such as \"pick a date range\" or \"chat message with actions\"." },
        category: { type: "string", enum: library.categories.map((category) => category.id), description: "Only this group." },
        limit: { type: "integer", minimum: 1, maximum: 250, description: "How many at most. 10 for a query, all without one." },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_component",
    title: "Get a component",
    description: "One component in full: when to use it, the command that adds it, how to import it and a working example. With source, its whole code as well.",
    inputSchema: {
      type: "object",
      properties: { name: { type: "string", description: "Its name, such as \"date-picker\"." }, source: { type: "boolean", description: "Also its source code. Default false: the command fetches it." } },
      required: ["name"],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  { name: "get_setup", title: "Set up a project", description: "The steps that put Rivier UI in a project for the first time: what it needs, the registry, the theme, light and dark.", inputSchema: { type: "object", properties: {}, additionalProperties: false }, annotations: READ_ONLY },
  { name: "get_conventions", title: "Conventions", description: "How a Rivier UI component is written, for making the project's own components match: tokens, accessibility, right to left, words.", inputSchema: { type: "object", properties: {}, additionalProperties: false }, annotations: READ_ONLY },
];

const say = (text: string, structuredContent?: Json): Json => ({ content: [{ type: "text", text }], ...(structuredContent ? { structuredContent } : {}), isError: false });
const wrong = (text: string): Json => ({ content: [{ type: "text", text }], isError: true });

/** A tool's result, or null when there is no such tool. */
function call(library: Library, name: string, given: Json): Json | null {
  if (name === "search_components") {
    const query = typeof given["query"] === "string" ? given["query"].slice(0, 300) : "";
    const category = typeof given["category"] === "string" ? given["category"] : undefined;
    if (category && !library.categories.some((known) => known.id === category)) return wrong(`There is no group "${category}". The groups are: ${library.categories.map((known) => known.id).join(", ")}.`);
    const limit = Math.min(250, Math.max(1, Number.isInteger(given["limit"]) ? (given["limit"] as number) : query ? 10 : 250));
    const found = find(library.items, query, category), shown = found.slice(0, limit);
    if (shown.length === 0) return say(`Nothing in Rivier UI matches "${query}". Try other words, or call search_components without a query for the whole list.`, { total: 0, components: [] });
    const rows = shown.map((entry) => ({ name: entry.name, category: entry.category, description: entry.description, when: entry.when, install: library.install(entry.name) }));
    const text = query ? rows.map((row) => `${row.name} (${row.category}): ${row.description}\n  Use it: ${row.when}\n  Add it: ${row.install}`).join("\n\n") : rows.map((row) => `${row.name} (${row.category}): ${row.description}`).join("\n");
    return say(`${found.length > shown.length ? `${shown.length} of ${found.length} shown.\n\n` : ""}${text}`, { total: found.length, components: rows });
  }
  if (name === "get_component") {
    const wanted = String(given["name"] ?? "").trim().toLowerCase().replace(/^@rivier-ui\//, "").replace(/\s+/g, "-");
    const entry = library.items.find((known) => known.name === wanted);
    if (entry) return say(library.markdown(entry, given["source"] === true));
    const near = find(library.items, wanted).slice(0, 5).map((known) => known.name);
    return wrong(`There is no component "${wanted}".${near.length > 0 ? ` Near it: ${near.join(", ")}.` : " Call search_components to find one."}`);
  }
  if (name === "get_setup") return say(library.setup());
  if (name === "get_conventions") return say(library.conventions());
  return null;
}

/** Answers one message. `version` is the MCP-Protocol-Version header, when there is one. */
export function answer(library: Library, message: unknown, headers: { version?: string | null; method?: string | null; name?: string | null } = {}): Answer {
  const fail = (status: number, id: unknown, code: number, text: string, data?: Json): Answer => ({ status, body: { jsonrpc: "2.0", id: id ?? null, error: { code, message: text, ...(data ? { data } : {}) } } });
  if (typeof message !== "object" || message === null || Array.isArray(message)) return fail(400, null, -32600, "Send one JSON-RPC message.");
  const { jsonrpc, id, method, params } = message as { jsonrpc?: unknown; id?: unknown; method?: unknown; params?: unknown };
  if (jsonrpc !== "2.0" || typeof method !== "string") return fail(400, id, -32600, "Not a JSON-RPC 2.0 request.");
  if (id === undefined) return { status: 202 };
  const p = (typeof params === "object" && params !== null ? params : {}) as Json, meta = (typeof p["_meta"] === "object" && p["_meta"] !== null ? p["_meta"] : {}) as Json;
  const said = meta[`${META}protocolVersion`], modern = said !== undefined || method === "server/discover";
  if (modern) {
    if (typeof said !== "string") return fail(400, id, -32602, `_meta needs ${META}protocolVersion.`);
    if (said !== MODERN) return fail(400, id, -32022, `Unsupported protocol version: ${said}`, { supported: [MODERN], requested: said });
    if (meta[`${META}clientCapabilities`] === undefined) return fail(400, id, -32602, `_meta needs ${META}clientCapabilities.`);
    if (headers.version !== said) return fail(400, id, -32020, "MCP-Protocol-Version must be sent, and match _meta.");
    if (headers.method !== method) return fail(400, id, -32020, "Mcp-Method must be sent, and match the method.");
    if (method === "tools/call" && headers.name !== p["name"]) return fail(400, id, -32020, "Mcp-Name must be sent, and match the tool.");
  }
  const server = { name: "rivier-ui", title: "Rivier UI", version: library.version };
  const done = (result: Json): Answer => ({ status: 200, body: { jsonrpc: "2.0", id, result: modern ? { resultType: "complete", ...result } : result } });
  switch (method) {
    case "server/discover":
      return done({ supportedVersions: [MODERN], capabilities: { tools: {} }, _meta: { [`${META}serverInfo`]: server }, instructions: INSTRUCTIONS, ttlMs: DAY, cacheScope: "public" });
    case "initialize": {
      const asked = String(p["protocolVersion"] ?? "");
      return done({ protocolVersion: (LEGACY as readonly string[]).includes(asked) ? asked : LEGACY[0], capabilities: { tools: {} }, serverInfo: server, instructions: INSTRUCTIONS });
    }
    case "ping":
      return done({});
    case "tools/list":
      return done({ tools: tools(library), ...(modern ? { ttlMs: DAY, cacheScope: "public" } : {}) });
    case "tools/call": {
      const name = String(p["name"] ?? ""), given = p["arguments"];
      const result = call(library, name, (typeof given === "object" && given !== null && !Array.isArray(given) ? given : {}) as Json);
      return result ? done(result) : fail(200, id, -32602, `Unknown tool: ${name}`);
    }
    default:
      return fail(modern ? 404 : 200, id, -32601, `Method not found: ${method}`);
  }
}
