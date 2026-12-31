import { C, Code } from "../../_site/code";
import { Doc, docMetadata } from "../../_site/doc";
import { SITE, items } from "../../_site/registry";

export const metadata = docMetadata("/docs/assistants");

const PROMPT = `Use Rivier UI for the interface in this project. Read ${SITE}/.well-known/agent-skills/rivier-ui/SKILL.md first, then look in ${SITE}/llms.txt for a component before you write one yourself.`;
const CURSOR = `{
  "mcpServers": {
    "rivier-ui": { "url": "${SITE}/mcp" }
  }
}`;
const VSCODE = `{
  "servers": {
    "rivier-ui": { "type": "http", "url": "${SITE}/mcp" }
  }
}`;
const CODEX = `[mcp_servers.rivier-ui]
url = "${SITE}/mcp"`;

export default function Page() {
  const button = items().find((entry) => entry.name === "button");
  const header = button ? (/\/\*\*[\s\S]*?\*\//.exec(button.source)?.[0] ?? "") : "";
  return (
    <Doc
      href="/docs/assistants"
      onPage={[
        { id: "ask", title: "Just ask" },
        { id: "mcp", title: "Connect the MCP server" },
        { id: "skill", title: "Add the skill" },
        { id: "text", title: "Every page as text" },
        { id: "registry", title: "The registry" },
        { id: "header", title: "Why it works" },
      ]}
    >
      <p>
        A coding assistant can find a component here, add it to your project with everything it needs, and use it the way it was made to be used. The files become
        yours, as if you had copied them yourself.
      </p>

      <h2 id="ask">Just ask</h2>
      <p>Paste this to any assistant that can read a web page and run a command. Nothing to set up.</p>
      <Code code={PROMPT} language="text" copyLabel="Copy the words to give an assistant" />

      <h2 id="mcp">Connect the MCP server</h2>
      <p>
        The assistant can then search {items().length} components by what you need, read how each is used, and get the command that adds it. The server is public,
        only reads, and keeps nothing about who asks: <C>{SITE}/mcp</C>
      </p>
      <h3>Claude Code</h3>
      <Code code={`claude mcp add --transport http rivier-ui ${SITE}/mcp`} language="sh" />
      <h3>Cursor</h3>
      <Code code={CURSOR} language="json" title=".cursor/mcp.json" />
      <h3>VS Code</h3>
      <Code code={VSCODE} language="json" title=".vscode/mcp.json" />
      <h3>Codex</h3>
      <Code code={CODEX} language="toml" title="~/.codex/config.toml" />

      <h2 id="skill">Add the skill</h2>
      <p>
        A <a href="/.well-known/agent-skills/rivier-ui/SKILL.md">skill</a> teaches an assistant the whole way of working: look first, add, import the theme, use the
        theme's classes, check light, dark, phone and keyboard. It is listed at <a href="/.well-known/agent-skills/index.json">the address assistants look for</a>. To
        keep it in a project:
      </p>
      <Code code={`mkdir -p .claude/skills/rivier-ui\ncurl -o .claude/skills/rivier-ui/SKILL.md ${SITE}/.well-known/agent-skills/rivier-ui/SKILL.md`} language="sh" />

      <h2 id="text">Every page as text</h2>
      <ul>
        <li>
          <a href="/llms.txt">llms.txt</a>: a short index of every component, with where the rest is.
        </li>
        <li>
          <a href="/llms-full.txt">llms-full.txt</a>: every component with when to use it and an example, in one file.
        </li>
        <li>
          Any component's address with <C>.md</C> at the end, such as <a href="/components/button.md">/components/button.md</a>, with its source. The same page is
          given to a program that asks for Markdown.
        </li>
      </ul>

      <h2 id="registry">The registry</h2>
      <p>
        <a href="/r/registry.json">/r/registry.json</a> lists every item in the shadcn registry format, and <C>/r/&lt;name&gt;.json</C> holds one with its source. With
        the registry named in <C>components.json</C>, shadcn's own command can search it: see <a href="/docs/installation">Installation</a>.
      </p>
      <Code code="npx shadcn@latest search @rivier-ui --query calendar" language="sh" />

      <h2 id="header">Why it works</h2>
      <p>
        Every file starts with what the component is, when to use it, what to use instead when it is the wrong choice, and an example that works. All of the above is
        made from these headers, so it cannot fall behind the code. This is the button's:
      </p>
      <Code code={header} title="registry/ui/button.tsx" />
      <p>
        <a href="/docs/conventions">Conventions</a> is how a component here is written, for making a project's own match.
      </p>
    </Doc>
  );
}
