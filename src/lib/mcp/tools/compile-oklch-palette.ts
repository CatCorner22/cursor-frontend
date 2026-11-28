import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { compileOklchPaletteShape } from "./focus-free-tools-schemas";

export default defineTool({
  name: "compile_oklch_palette",
  title: "Build an accessible color palette",
  description:
    "Turn text, background and accent colors into a repaired, readable palette plus its matching light or dark twin, 12-step neutral and accent scales, WCAG and APCA contrast numbers, and a receipt of every color change. Deterministic and free; no AI.",
  inputSchema: compileOklchPaletteShape,
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (input, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Sign in to Focus first.");
    const { compileOklchPaletteCore } = await import("@/lib/mcp/tools/focus-free-tools-core");
    const r = compileOklchPaletteCore(input);
    const line = (label: string, m: typeof r.light) =>
      `${label}: ${m.contrast.map((c) => `${c.pair} ${c.wcag}:1 (Lc ${c.apca_lc})`).join("; ")}`;
    return {
      content: [
        {
          type: "text",
          text: `${r.all_pass ? "Every text pair reads at 4.5:1 or better." : "Some pairs still fall below 4.5:1."} ${r.receipt.length} colors changed.\n${r.receipt.map((s) => `- ${s.field}: ${s.before} → ${s.after}. ${s.reason}`).join("\n")}\n\n${line("Light", r.light)}\n${line("Dark", r.dark)}\n\n\`\`\`css\n${r.tokens_css}\`\`\``,
        },
      ],
      structuredContent: r,
    };
  },
});
