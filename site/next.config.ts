import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const here = dirname(fileURLToPath(import.meta.url));

const config: NextConfig = {
  // Packages are installed once, in the library's folder above this one.
  // A tree staged for release (scripts/stage-site.ts) has them beside this file instead.
  turbopack: { root: existsSync(resolve(here, "package-lock.json")) ? here : resolve(here, "..") },
  // Types are checked by the library's own "npm run typecheck" (TypeScript 7), which covers the registry
  // these components are copied from.
  typescript: { ignoreBuildErrors: true },
  // A page as Markdown: at its address with .md, or at its own address when Markdown is what is asked for.
  async rewrites() {
    const asked = [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }];
    const pages = ["/components", "/components/:name([a-z0-9-]+)", "/docs/conventions", "/docs/changelog"];
    return { beforeFiles: pages.flatMap((page) => [{ source: `${page}.md`, destination: `/markdown${page.replace(/\(.*\)$/, "")}` }, { source: page, has: asked, destination: `/markdown${page.replace(/\(.*\)$/, "")}` }]), afterFiles: [], fallback: [] };
  },
  // Every answer says where a program finds the rest (RFC 8288).
  async headers() {
    const link = ['</llms.txt>; rel="describedby"; type="text/plain"', '</.well-known/api-catalog>; rel="api-catalog"', '</.well-known/agent-skills/index.json>; rel="agent-skills"; type="application/json"'].join(", ");
    return [{ source: "/:path*", headers: [{ key: "Link", value: link }] }];
  },
};

export default config;
