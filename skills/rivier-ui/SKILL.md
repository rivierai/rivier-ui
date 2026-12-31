---
name: rivier-ui
description: Build React interfaces with Rivier UI, a library of 200 components you copy into a project and own (controls, layout, data grids, charts, dates, conversation, media, motion, 3D), themed from one place. Use when adding or changing any part of a React or Next.js interface in a project that has Rivier UI or whose person asks for it, before writing a component by hand.
license: Apache-2.0
compatibility: React 19, Tailwind CSS 4 and an "@/" import alias. Needs network access to ui.rivier.ai to fetch components.
---

# Rivier UI

Look for a component before writing one. Copy it in, then use it as its example shows. The files become the project's own.

## 1. Find it

- With the MCP server (https://ui.rivier.ai/mcp): `search_components`, then `get_component`.
- Without it: read https://ui.rivier.ai/llms.txt, a short index, then https://ui.rivier.ai/components/<name>.md for one component.

Read "When to use it". It also says what to use instead when the component is the wrong choice.

## 2. Add it

```sh
npx shadcn@latest add https://ui.rivier.ai/r/<name>.json
```

It copies the component, everything it imports and the theme, and installs the packages. The project needs a `components.json`; if there is none, run `npx shadcn@latest init` first. Several can be added at once.

To write `@rivier-ui/<name>` instead of the address, name the registry once in `components.json`:

```json
{ "registries": { "@rivier-ui": "https://ui.rivier.ai/r/{name}.json" } }
```

## 3. Import the theme, once

The first component brings `styles/rivier-ui.css`. In the global stylesheet, after Tailwind:

```css
@import "tailwindcss";
@import "../styles/rivier-ui.css";
```

Use the path from that stylesheet to the file. Without this import components have no colours. If the project already had shadcn's own colour variables in the stylesheet, remove those: the theme defines them.

## 4. Use it

- Import from `@/components/<group>/<name>`; the group is on the component's page (`ui`, `layout`, `motion`, `three`, `viz`).
- Colours, roundness and motion come from the theme. Use its classes (`bg-card`, `text-muted-foreground`, `rounded-surface`, `rounded-control`) and never a fixed colour.
- Set the look on any element: `data-theme="light|dark"`, `data-radius="none|sm|md|lg|full"`, `data-accent="aqua|teal|blue|…"`.
- Every word a component shows is a prop with an English default. Pass translations through it.
- Use logical classes (`ps-`, `ms-`, `text-start`), so right-to-left pages work.
- Give every control a name a screen reader can say.

## 5. Check it

Run the project's type check and build. Then look at the page in light and dark, at phone width, and with the keyboard only.

How the library's own components are written: https://ui.rivier.ai/docs/conventions.md
