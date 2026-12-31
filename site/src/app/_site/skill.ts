// Site: the library's agent skill, as it is published and as the setup the MCP server gives.

import { createHash } from "node:crypto";
import { readLibraryFile } from "./registry";

export const skill = (): string => readLibraryFile("skills/rivier-ui/SKILL.md");
export const skillBody = (): string => skill().replace(/^---\n[\s\S]*?\n---\n+/, "");
export const skillDigest = (): string => `sha256:${createHash("sha256").update(skill(), "utf8").digest("hex")}`;
/** Its description, from the front matter. */
export const skillSays = (): string => /^description: (.+)$/m.exec(skill())?.[1] ?? "";
