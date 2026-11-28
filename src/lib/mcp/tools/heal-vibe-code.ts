import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { healVibeCodeShape } from "./focus-free-tools-schemas";

export default defineTool({
  name: "heal_vibe_code",
  title: "Repair AI-written UI code",
  description:
    "Repair JSX, TSX, or Tailwind markup written by AI tools: clickable divs become real buttons, buttons get a safe type, weak contrast, missing focus rings, tiny tap targets and unguarded motion are fixed. Returns the repaired code, what changed, what still needs a person, and a matching light/dark tokens CSS file. Deterministic and free; no AI.",
  inputSchema: healVibeCodeShape,
  annotations: {
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: false,
    largeOutputHint: true,
  },
  handler: async ({ code, filename }, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Sign in to Focus first.");
    const { healVibeCodeCore } = await import("@/lib/mcp/tools/focus-free-tools-core");
    const r = healVibeCodeCore({ code, filename });
    const reviewLines = r.review.map((item) => `- Line ${item.line}: ${item.problem}`).join("\n");
    return {
      content: [
        {
          type: "text",
          text: `Score ${r.score_before} → ${r.score_after}. ${r.fixes.length} repairs, ${r.review.length} items need a person.\n\nRepairs:\n${r.fixes.map((f) => `- ${f}`).join("\n") || "- None needed"}\n\nNeeds a person:\n${reviewLines || "- Nothing"}\n\nRepaired code:\n\`\`\`tsx\n${r.healed_code}\n\`\`\`\n\n${r.tokens_css_filename}:\n\`\`\`css\n${r.tokens_css}\`\`\``,
        },
      ],
      structuredContent: r,
    };
  },
});
