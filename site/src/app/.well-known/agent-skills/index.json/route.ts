// Agent Skills discovery (draft 0.2.0): what an assistant can install from this site.

import { skillDigest, skillSays } from "../../../_site/skill";

export const dynamic = "force-static";
export function GET(): Response {
  const index = { $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json", skills: [{ name: "rivier-ui", type: "skill-md", description: skillSays(), url: "/.well-known/agent-skills/rivier-ui/SKILL.md", digest: skillDigest() }] };
  return new Response(`${JSON.stringify(index, null, 2)}\n`, { headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" } });
}
