"use client";
/**
 * @name syntax
 * @category lib
 * @description Parses code with the grammars editors use (Shiki, TextMate) and gives each line as coloured pieces. The colours are the theme's `--syntax-…` variables, so they follow light, dark and a page of another colour. A grammar is fetched the first time its language is shown.
 * @when Colouring code outside `code-block`, which already uses it. For a language it does not know, and while a grammar is on its way, the text stays plain and in place.
 * @example
 * const lines = useSyntax(source, "ts");
 * return <pre>{lines ? lines.map((line, i) => <span key={i}>{line.map((p, j) => <span key={j} style={{ color: p.color }}>{p.text}</span>)}{"\n"}</span>) : source}</pre>;
 */
import { useEffect, useState } from "react";
import type { HighlighterCore, LanguageInput } from "shiki/core";

/** A piece of a line: its text, its colour (a theme variable, or none for plain text), and whether it is a keyword. */
export type SyntaxPiece = { text: string; color?: string; strong?: boolean };
export type SyntaxLine = SyntaxPiece[];

const GRAMMARS = {
  astro: () => import("@shikijs/langs/astro"),
  bash: () => import("@shikijs/langs/bash"),
  c: () => import("@shikijs/langs/c"),
  cpp: () => import("@shikijs/langs/cpp"),
  csharp: () => import("@shikijs/langs/csharp"),
  css: () => import("@shikijs/langs/css"),
  dart: () => import("@shikijs/langs/dart"),
  diff: () => import("@shikijs/langs/diff"),
  dockerfile: () => import("@shikijs/langs/docker"),
  dotenv: () => import("@shikijs/langs/dotenv"),
  go: () => import("@shikijs/langs/go"),
  graphql: () => import("@shikijs/langs/graphql"),
  hcl: () => import("@shikijs/langs/hcl"),
  html: () => import("@shikijs/langs/html"),
  http: () => import("@shikijs/langs/http"),
  ini: () => import("@shikijs/langs/ini"),
  java: () => import("@shikijs/langs/java"),
  javascript: () => import("@shikijs/langs/javascript"),
  json: () => import("@shikijs/langs/json"),
  jsonc: () => import("@shikijs/langs/jsonc"),
  jsx: () => import("@shikijs/langs/jsx"),
  kotlin: () => import("@shikijs/langs/kotlin"),
  latex: () => import("@shikijs/langs/latex"),
  lua: () => import("@shikijs/langs/lua"),
  make: () => import("@shikijs/langs/make"),
  markdown: () => import("@shikijs/langs/markdown"),
  mdx: () => import("@shikijs/langs/mdx"),
  nginx: () => import("@shikijs/langs/nginx"),
  php: () => import("@shikijs/langs/php"),
  powershell: () => import("@shikijs/langs/powershell"),
  proto: () => import("@shikijs/langs/proto"),
  python: () => import("@shikijs/langs/python"),
  r: () => import("@shikijs/langs/r"),
  ruby: () => import("@shikijs/langs/ruby"),
  rust: () => import("@shikijs/langs/rust"),
  scss: () => import("@shikijs/langs/scss"),
  shellsession: () => import("@shikijs/langs/shellsession"),
  solidity: () => import("@shikijs/langs/solidity"),
  sql: () => import("@shikijs/langs/sql"),
  svelte: () => import("@shikijs/langs/svelte"),
  swift: () => import("@shikijs/langs/swift"),
  toml: () => import("@shikijs/langs/toml"),
  tsx: () => import("@shikijs/langs/tsx"),
  typescript: () => import("@shikijs/langs/typescript"),
  vue: () => import("@shikijs/langs/vue"),
  xml: () => import("@shikijs/langs/xml"),
  yaml: () => import("@shikijs/langs/yaml"),
} satisfies Record<string, () => Promise<unknown>>;
export type SyntaxLanguage = keyof typeof GRAMMARS;

/** What people write after the three backticks, by the grammar it means. */
const ALSO: Record<string, SyntaxLanguage> = {
  "c#": "csharp", "c++": "cpp", cjs: "javascript", console: "shellsession", cs: "csharp", docker: "dockerfile", env: "dotenv", gql: "graphql", h: "c", hpp: "cpp", htm: "html", js: "javascript", json5: "jsonc",
  kt: "kotlin", makefile: "make", md: "markdown", mjs: "javascript", mts: "typescript", patch: "diff", protobuf: "proto", ps1: "powershell", py: "python", rb: "ruby", rs: "rust", sass: "scss",
  sh: "bash", shell: "bash", sol: "solidity", svg: "xml", terraform: "hcl", tex: "latex", tf: "hcl", ts: "typescript", yml: "yaml", zsh: "bash",
};
/** The grammar for a language's name, or null when there is none and the text stays plain. */
export function syntaxLanguage(name: string | undefined): SyntaxLanguage | null {
  const key = (name ?? "").trim().toLowerCase();
  if (Object.hasOwn(GRAMMARS, key)) return key as SyntaxLanguage;
  return Object.hasOwn(ALSO, key) ? (ALSO[key] ?? null) : null;
}

/** Longer code than this stays plain: colouring it would hold up the page. */
const LONGEST = 200_000;
const KEPT = 200;

let making: Promise<HighlighterCore> | null = null;
const loading = new Map<SyntaxLanguage, Promise<void>>();
const known = new Map<string, SyntaxLine[]>();
const keyOf = (code: string, language: SyntaxLanguage): string => `${language}\n${code}`;

async function make(): Promise<HighlighterCore> {
  const [{ createCssVariablesTheme, createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([import("shiki/core"), import("shiki/engine/javascript")]);
  return createHighlighterCore({
    themes: [createCssVariablesTheme({ name: "rivier", variablePrefix: "--syntax-", fontStyle: false })],
    langs: [],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  });
}

/** Code as coloured lines, or null when its language is not known or it is too long. */
export async function parseSyntax(code: string, language: string | undefined): Promise<SyntaxLine[] | null> {
  const grammar = syntaxLanguage(language);
  if (!grammar || code.length > LONGEST) return null;
  const key = keyOf(code, grammar);
  const had = known.get(key);
  if (had) return had;
  making ??= make().catch((error: unknown) => {
    making = null;
    throw error;
  });
  const highlighter = await making;
  let ready = loading.get(grammar);
  if (!ready) {
    ready = highlighter.loadLanguage(GRAMMARS[grammar] as LanguageInput).catch((error: unknown) => {
      loading.delete(grammar);
      throw error;
    });
    loading.set(grammar, ready);
  }
  await ready;
  const lines = highlighter.codeToTokensBase(code, { lang: grammar, theme: "rivier" }).map((line) =>
    line.map((token): SyntaxPiece => {
      const color = token.color && token.color !== "var(--syntax-foreground)" ? token.color : undefined;
      return { text: token.content, ...(color ? { color } : {}), ...(color?.includes("keyword") ? { strong: true } : {}) };
    }),
  );
  if (known.size >= KEPT) known.delete(known.keys().next().value ?? "");
  known.set(key, lines);
  return lines;
}

/**
 * Code as coloured lines, for a component. Null until they are ready. While code is still arriving, the lines of the last
 * parse are given: show one only where its text is still the line's own.
 */
export function useSyntax(code: string, language: string | undefined): SyntaxLine[] | null {
  const grammar = syntaxLanguage(language);
  const [done, setDone] = useState<{ grammar: SyntaxLanguage; lines: SyntaxLine[] } | null>(null);
  useEffect(() => {
    if (!grammar) return;
    let current = true;
    parseSyntax(code, grammar).then(
      (lines) => {
        if (current && lines) setDone({ grammar, lines });
      },
      () => {
        // The grammar could not be fetched. The code is there to read; it is only without colour.
      },
    );
    return () => {
      current = false;
    };
  }, [code, grammar]);
  return grammar ? (known.get(keyOf(code, grammar)) ?? (done?.grammar === grammar ? done.lines : null)) : null;
}
