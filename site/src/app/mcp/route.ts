// The library's MCP server: https://ui.rivier.ai/mcp. Public and read-only; it keeps nothing about who asks.

import { answer, type Library } from "../_site/mcp";
import { installOf, markdownOf } from "../_site/markdown-of";
import { CATEGORIES, items, readLibraryFile } from "../_site/registry";
import { skillBody } from "../_site/skill";

const LONGEST = 64_000;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id", "Cache-Control": "no-store" };

let library: Library | undefined;
const shelf = (): Library => (library ??= { items: items(), categories: CATEGORIES, version: (JSON.parse(readLibraryFile("package.json")) as { version?: string }).version ?? "0", markdown: markdownOf, install: installOf, setup: skillBody, conventions: () => readLibraryFile("CONVENTIONS.md") });

export async function POST(request: Request): Promise<Response> {
  const text = await request.text();
  if (text.length > LONGEST) return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "The message is too long." } }, { status: 413, headers: CORS });
  let message: unknown;
  try {
    message = JSON.parse(text);
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Not JSON." } }, { status: 400, headers: CORS });
  }
  const { status, body } = answer(shelf(), message, { version: request.headers.get("mcp-protocol-version"), method: request.headers.get("mcp-method"), name: request.headers.get("mcp-name") });
  return body ? Response.json(body, { status, headers: CORS }) : new Response(null, { status, headers: CORS });
}
export const OPTIONS = (): Response => new Response(null, { status: 204, headers: CORS });
/** There is no stream to open and no session to end. */
const none = (): Response => new Response("Send MCP messages with POST.", { status: 405, headers: { ...CORS, Allow: "POST, OPTIONS" } });
export const GET = none;
export const DELETE = none;
