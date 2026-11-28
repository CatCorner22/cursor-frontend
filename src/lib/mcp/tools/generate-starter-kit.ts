import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { generateStarterKitShape } from "./focus-free-tools-schemas";

export default defineTool({
  name: "generate_starter_kit",
  title: "Get a locked React or Astro starter",
  description:
    "Build a starter locked to your colors: React 19 + TypeScript + Vite + Tailwind v4, or Astro 5 + Tailwind v4 with zero client JavaScript. Returns the file list plus the full text of DESIGN-LOCK.json, CLAUDE.md and the tokens CSS so your coding assistant stays on-design. Deterministic and free; no AI.",
  inputSchema: generateStarterKitShape,
  annotations: {
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: false,
    largeOutputHint: true,
  },
  handler: async (input, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Sign in to Focus first.");
    const { generateStarterKitCore } = await import("@/lib/mcp/tools/focus-free-tools-core");
    const r = generateStarterKitCore(input);
    return {
      content: [
        {
          type: "text",
          text: `${r.stack} starter, ${r.files.length} files${r.validation_errors.length ? ` (${r.validation_errors.length} problems: ${r.validation_errors.join("; ")})` : ""}.\n${r.files.map((f) => `- ${f.path}`).join("\n")}\n\nDESIGN-LOCK.json:\n\`\`\`json\n${r.design_lock_json}\n\`\`\`\n\nCLAUDE.md:\n\`\`\`md\n${r.claude_md}\n\`\`\`\n\n${r.tokens_css_path}:\n\`\`\`css\n${r.tokens_css}\n\`\`\``,
        },
      ],
      structuredContent: r,
    };
  },
});
