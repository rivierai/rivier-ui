// Site: a component, the whole library and the setup as Markdown and plain text, for assistants. One set of words for the
// pages, the .md addresses, the copy button and the MCP server.

import { CATEGORIES, SITE, importPath, type Item } from "./registry";

export const installOf = (name: string): string => `npx shadcn@latest add ${SITE}/r/${name}.json`;

export const markdownOf = (entry: Item, withSource = false): string =>
  [
    `# ${entry.name} (Rivier UI)`,
    "",
    entry.description,
    "",
    `When to use it: ${entry.when}`,
    "",
    "Add it, with everything it needs:",
    "",
    "```sh",
    installOf(entry.name),
    "```",
    "",
    `Import it from \`${importPath(entry)}\`:`,
    "",
    "```tsx",
    entry.example,
    "```",
    "",
    ...(entry.dependencies.length > 0 ? [`Packages: ${entry.dependencies.join(", ")}`, ""] : []),
    ...(entry.registryDependencies.length > 0 ? [`Brings with it: ${entry.registryDependencies.map((name) => `[${name}](${SITE}/components/${name}.md)`).join(", ")}`, ""] : []),
    `Demonstration: ${SITE}/components/${entry.name}`,
    "",
    ...(withSource ? [`## Source: src/${entry.target}`, "", "````tsx", entry.source.trimEnd(), "````", ""] : []),
  ].join("\n");

export const indexOf = (all: readonly Item[]): string =>
  [
    "# Rivier UI: every component",
    "",
    ...CATEGORIES.flatMap((category) => [`## ${category.title}`, "", category.description, "", ...all.filter((entry) => entry.category === category.id).map((entry) => `- [${entry.name}](${SITE}/components/${entry.name}.md): ${entry.description}`), ""]),
  ].join("\n");
