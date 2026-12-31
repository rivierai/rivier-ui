// RFC 9727: where a program finds the library's registry, MCP server and skill.

import { SITE } from "../../_site/registry";

export const dynamic = "force-static";
export function GET(): Response {
  const linkset = [{ anchor: `${SITE}/`, item: [{ href: `${SITE}/r/registry.json`, type: "application/json", title: "Every component, in the shadcn registry format" }, { href: `${SITE}/mcp`, type: "application/json", title: "MCP server" }], "service-doc": [{ href: `${SITE}/docs/assistants`, type: "text/html" }, { href: `${SITE}/llms.txt`, type: "text/plain" }], "agent-skills": [{ href: `${SITE}/.well-known/agent-skills/index.json`, type: "application/json" }] }];
  return new Response(JSON.stringify({ linkset }, null, 2), { headers: { "Content-Type": 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"', "Access-Control-Allow-Origin": "*" } });
}
