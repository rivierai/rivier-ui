// Pages as Markdown. Reached as /components/<name>.md, /components.md, /docs/conventions.md and /docs/changelog.md, and by
// asking any of those pages for text/markdown (site/next.config.ts).

import { indexOf, markdownOf } from "../../_site/markdown-of";
import { items, readLibraryFile } from "../../_site/registry";

export const dynamic = "force-static";
export const dynamicParams = false;
const FILES: Record<string, string> = { "docs/conventions": "CONVENTIONS.md", "docs/changelog": "CHANGELOG.md" };

export const generateStaticParams = (): { path: string[] }[] => [["components"], ...items().map((entry) => ["components", entry.name]), ...Object.keys(FILES).map((path) => path.split("/"))].map((path) => ({ path }));

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }): Promise<Response> {
  const path = (await params).path.join("/"), entry = items().find((known) => `components/${known.name}` === path);
  const text = path === "components" ? indexOf(items()) : entry ? markdownOf(entry, true) : FILES[path] ? readLibraryFile(FILES[path]) : null;
  return text === null ? new Response("Not found", { status: 404 }) : new Response(text, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Access-Control-Allow-Origin": "*", Vary: "Accept" } });
}
