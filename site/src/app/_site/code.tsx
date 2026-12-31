"use client";
// Site: code on a page is the library's own code-block, which parses and colours it.

import type { ReactNode } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/cn";

export type CodeProps = {
  code: string;
  language?: string;
  /** A name above the code: a file, or what the code is. */
  title?: string;
  /** What the copy button is called. */
  copyLabel?: string;
  className?: string;
  /** Tall code scrolls inside the block from about thirty lines. */
  tall?: boolean;
};

export function Code({ code, language = "tsx", title, copyLabel = "Copy the code", className, tall = false }: CodeProps) {
  return (
    <CodeBlock
      code={code.replace(/\n+$/, "")}
      title={title}
      labels={{ copy: copyLabel }}
      language={language}
      showLanguage={false}
      className={cn("my-4", tall && "[&_pre]:max-h-[34rem] [&_pre]:overflow-y-auto", className)}
    />
  );
}

/** A word of code inside a sentence. */
export function C({ children }: { children: ReactNode }) {
  return <code className="rounded-control bg-muted px-1.5 py-0.5 font-mono text-[0.875em]">{children}</code>;
}
