import { describe, expect, it } from "vitest";
import { contrast } from "@/lib/design";
import {
  compileOklchPaletteCore,
  generateStarterKitCore,
  healVibeCodeCore,
  STARTER_KITS,
} from "@/lib/mcp/tools/focus-free-tools-core";
import {
  compileOklchPaletteInput,
  generateStarterKitInput,
  healVibeCodeInput,
  MAX_HEAL_CODE_LENGTH,
  STARTER_FRAMEWORKS,
} from "@/lib/mcp/tools/focus-free-tools-schemas";
import { auditAndRescueVibeCode, SAMPLE_VIBE_SLOP_SNIPPET } from "@/lib/vibe-code-rescue";
import { applyJsxCodemods } from "@/lib/vibe-jsx-codemods";

const fixes = (r: ReturnType<typeof applyJsxCodemods>) => r.changes.filter((c) => c.kind === "fix");
const reviews = (r: ReturnType<typeof applyJsxCodemods>) =>
  r.changes.filter((c) => c.kind === "review");

describe("applyJsxCodemods (Babel AST)", () => {
  it("turns a clickable div into a native button and drops tabIndex={0}", () => {
    const src = `export const A = () => (
  <div className="row" tabIndex={0} onClick={() => open()}>
    Open
  </div>
);`;
    const r = applyJsxCodemods(src);
    expect(r.parsed).toBe(true);
    expect(r.code).toBe(`export const A = () => (
  <button type="button" className="row" onClick={() => open()}>
    Open
  </button>
);`);
    expect(fixes(r)).toHaveLength(1);
    expect(fixes(r)[0]).toMatchObject({
      ruleId: "jsx-clickable-div-to-button",
      line: 2,
      column: 3,
      element: "<div>",
    });
    expect(fixes(r)[0]?.description).toMatch(/Tab, Enter, and Space/);
  });

  it("removes tabIndex when it is the first attribute and the string form", () => {
    const r = applyJsxCodemods(`<div tabIndex="0" onClick={go}>x</div>`);
    expect(r.code).toBe(`<button type="button" onClick={go}>x</button>`);
  });

  it("converts a self-closing clickable span", () => {
    const r = applyJsxCodemods(`const x = <span onClick={toggle} />;`);
    expect(r.code).toBe(`const x = <button type="button" onClick={toggle} />;`);
    expect(fixes(r)[0]?.element).toBe("<span>");
  });

  it("skips clickable containers with nested interactive descendants", () => {
    const src = `<div onClick={select}><a href="/x">Read</a><button type="button">Go</button></div>`;
    const r = applyJsxCodemods(src);
    expect(r.code).toBe(src);
    expect(fixes(r)).toHaveLength(0);
    expect(reviews(r)[0]?.description).toMatch(/contains links, buttons, or form fields/);
  });

  it("treats nested onClick and interactive components as interactive descendants", () => {
    const src = `<div onClick={a}><span onClick={b}>x</span><IconButton /></div>`;
    const r = applyJsxCodemods(src);
    // Outer div is skipped; the inner span is still converted.
    expect(r.code).toBe(
      `<div onClick={a}><button type="button" onClick={b}>x</button><IconButton /></div>`,
    );
  });

  it("respects an explicit role (author handled semantics)", () => {
    const src = `<div role="button" tabIndex={0} onKeyDown={k} onClick={go}>x</div>`;
    const r = applyJsxCodemods(src);
    expect(r.code).toBe(src);
    expect(r.changes).toHaveLength(0);
  });

  it("flags placeholder click handlers for review instead of converting", () => {
    const src = `<div onClick={() => {}}>Learn more</div>`;
    const r = applyJsxCodemods(src);
    expect(r.code).toBe(src);
    expect(reviews(r)[0]?.description).toMatch(/placeholder/);
  });

  it("injects type=button on bare buttons", () => {
    const r = applyJsxCodemods(`<button className="cta" onClick={go}>Go</button>`);
    expect(r.code).toBe(`<button type="button" className="cta" onClick={go}>Go</button>`);
    expect(fixes(r)[0]?.ruleId).toBe("jsx-button-missing-type");
  });

  it("leaves buttons with a type alone", () => {
    const src = `<button type="submit">Send</button>`;
    expect(applyJsxCodemods(src)).toMatchObject({ code: src, changes: [] });
  });

  it("skips buttons with spread props and reports them for review", () => {
    const src = `<button {...props}>Go</button>`;
    const r = applyJsxCodemods(src);
    expect(r.code).toBe(src);
    expect(reviews(r)).toHaveLength(1);
    expect(reviews(r)[0]?.ruleId).toBe("jsx-button-missing-type");
  });

  it("does not change submit behavior of bare buttons inside a form", () => {
    const src = `<form onSubmit={save}><button>Save</button></form>`;
    const r = applyJsxCodemods(src);
    expect(r.code).toBe(src);
    expect(reviews(r)[0]?.description).toMatch(/inside a form/);
  });

  it("reports img without alt and anchors without href (no edits)", () => {
    const src = `<>
  <img src="/hero.png" />
  <img src="/logo.png" alt="" />
  <a onClick={go}>Go</a>
</>`;
    const r = applyJsxCodemods(src);
    expect(r.code).toBe(src);
    expect(reviews(r).map((c) => c.ruleId)).toEqual([
      "jsx-img-missing-alt",
      "jsx-anchor-click-without-href",
    ]);
    expect(reviews(r)[0]).toMatchObject({ line: 2, column: 3 });
  });

  it("is idempotent", () => {
    const src = `export function Card() {
  return (
    <div className="card">
      <div onClick={() => setOpen(true)}>Open</div>
      <span onClick={close} />
      <button>Plain</button>
      <img src="/a.png" />
    </div>
  );
}`;
    const first = applyJsxCodemods(src);
    expect(fixes(first)).toHaveLength(3);
    const second = applyJsxCodemods(first.code);
    expect(second.code).toBe(first.code);
    expect(fixes(second)).toHaveLength(0);
    // Review-only items are re-reported but never edit the code.
    expect(reviews(second).map((c) => c.ruleId)).toEqual(["jsx-img-missing-alt"]);
  });

  it("returns the source unchanged with parsed:false when it cannot parse", () => {
    const src = `<div onClick={go}>unclosed <span></div>`;
    const r = applyJsxCodemods(src);
    expect(r.parsed).toBe(false);
    expect(r.code).toBe(src);
    expect(r.changes).toEqual([]);
    expect(typeof r.error).toBe("string");
    expect(() => applyJsxCodemods(undefined as unknown as string)).not.toThrow();
  });

  it("preserves untouched code byte-for-byte (comments, quotes, whitespace, TS types)", () => {
    const head = `// keep: odd   spacing\r\nimport type { FC } from 'react'\r\n/* block */\r\nconst Weird: FC<{ a?: string }> = ({ a = 'x' }) =>   (\r\n\t<section data-x='1'   >\r\n\t\t`;
    const tail = `\r\n\t\t{/* jsx comment */}\r\n\t</section>\r\n)   ;\r\nexport default Weird\r\n`;
    const src = `${head}<button\r\n\t\t\tonClick={() => a}>Hi</button>${tail}`;
    const r = applyJsxCodemods(src);
    expect(r.parsed).toBe(true);
    expect(r.code).toBe(
      `${head}<button type="button"\r\n\t\t\tonClick={() => a}>Hi</button>${tail}`,
    );
  });

  it("handles snippets with a top-level return via error recovery", () => {
    const r = applyJsxCodemods(`return (<button>Go</button>);`);
    expect(r.parsed).toBe(true);
    expect(r.code).toBe(`return (<button type="button">Go</button>);`);
  });
});

describe("auditAndRescueVibeCode integration", () => {
  it("runs AST codemods first and reports them alongside regex repairs", () => {
    const src = `export function Row() {
  return (
    <div className="flex gap-2">
      <div onClick={() => pick(1)} className="text-gray-400 cursor-pointer">Pick</div>
      <button className="px-3 py-1 h-7 outline-none">Go</button>
    </div>
  );
}`;
    const r = auditAndRescueVibeCode(src);
    expect(r.astParsed).toBe(true);
    expect(r.healedCode).toContain(`<button type="button" onClick={() => pick(1)}`);
    expect(r.healedCode).toContain('</button>\n      <button type="button" className=');
    expect(r.healedCode).not.toContain("<div onClick");
    // Regex repairs still apply on top of the AST output.
    expect(r.healedCode).toContain("text-[var(--focus-muted)]");
    expect(r.healedCode).toContain("min-h-11");
    expect(r.appliedFixes.some((f) => f.includes("Converted 1 clickable"))).toBe(true);
    expect(r.appliedFixes.some((f) => f.includes('Added type="button" to 1 button'))).toBe(true);
    expect(r.findings.find((f) => f.ruleId === "vibe-div-click-handler")?.autoFixed).toBe(true);
    expect(r.remainingFindings.map((f) => f.ruleId)).not.toContain("vibe-div-click-handler");
    // type="button" is injected exactly once (no double application).
    expect(r.healedCode.match(/type="button"/g)).toHaveLength(2);
  });

  it("is stable when healing already-healed code", () => {
    const first = auditAndRescueVibeCode(SAMPLE_VIBE_SLOP_SNIPPET);
    const second = auditAndRescueVibeCode(first.healedCode);
    expect(second.astChanges?.filter((c) => c.kind === "fix")).toEqual([]);
    expect(second.healedCode.match(/type="button"/g)?.length).toBe(
      first.healedCode.match(/type="button"/g)?.length,
    );
  });

  it("falls back to the regex path when the AST cannot parse", () => {
    const src = `<div className="text-gray-400"><span onClick={go}>broken</div>`;
    const r = auditAndRescueVibeCode(src);
    expect(r.astParsed).toBe(false);
    expect(r.astError).toBeTruthy();
    expect(r.healedCode).toContain("text-[var(--focus-muted)]");
    expect(r.healedCode).toContain("<span onClick={go}>");
  });

  it("does not run the AST path for plain HTML", () => {
    const r = auditAndRescueVibeCode(`<p class="text-gray-400">Hi</p>`);
    expect(r.astParsed).toBeUndefined();
    expect(r.astChanges).toBeUndefined();
  });
});

describe("Free MCP tool cores", () => {
  it("healVibeCodeCore returns healed code, fixes, review items and tokens CSS", () => {
    const r = healVibeCodeCore({ code: SAMPLE_VIBE_SLOP_SNIPPET, filename: "Hero.tsx" });
    expect(r.filename).toBe("Hero.tsx");
    expect(r.changed).toBe(true);
    expect(r.score_after).toBeGreaterThan(r.score_before);
    expect(r.healed_code).toContain('<button type="button" className=');
    expect(r.fixes.length).toBeGreaterThan(3);
    expect(r.element_fixes.some((f) => f.rule === "jsx-button-missing-type")).toBe(true);
    expect(r.review.some((i) => i.source === "ast" && /placeholder/.test(i.problem))).toBe(true);
    expect(r.review.some((i) => i.rule === "vibe-ai-slop-copy")).toBe(true);
    expect(r.tokens_css_filename).toBe("focus-vibe-tokens.css");
    expect(r.tokens_css).toContain("@media (prefers-color-scheme: dark)");
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);
  });

  it("heal schema enforces the size limit", () => {
    expect(healVibeCodeInput.safeParse({ code: "" }).success).toBe(false);
    expect(
      healVibeCodeInput.safeParse({ code: "x".repeat(MAX_HEAL_CODE_LENGTH + 1) }).success,
    ).toBe(false);
    expect(healVibeCodeInput.safeParse({ code: "<b/>" }).success).toBe(true);
  });

  it("compileOklchPaletteCore repairs low-contrast ink and returns twin, scales and receipt", () => {
    const r = compileOklchPaletteCore({
      ink: "#9a9a9a",
      background: "#ffffff",
      accent: "#7c3aed",
    });
    expect(r.repaired.polarity).toBe("light");
    expect(r.twin.polarity).toBe("dark");
    expect(r.light).toBe(r.repaired);
    expect(r.dark).toBe(r.twin);
    for (const mode of [r.light, r.dark]) {
      expect(contrast(mode.colors.ink, mode.colors.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(mode.colors.muted, mode.colors.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(mode.colors.accentInk, mode.colors.accent)).toBeGreaterThanOrEqual(4.5);
      expect(mode.neutral_scale).toHaveLength(12);
      expect(mode.accent_scale).toHaveLength(12);
      expect(mode.contrast.every((c) => typeof c.apca_lc === "number")).toBe(true);
    }
    expect(r.all_pass).toBe(true);
    expect(r.receipt.some((s) => s.field === "ink" && s.before === "#9a9a9a")).toBe(true);
    expect(r.tokens_css).toContain("--focus-neutral-12");
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);
  });

  it("compileOklchPaletteCore handles a dark input palette and keeps a given surface", () => {
    const r = compileOklchPaletteCore({
      ink: "#e6e6e6",
      background: "#101418",
      accent: "#22c55e",
      surface: "#181d22",
    });
    expect(r.repaired.polarity).toBe("dark");
    expect(r.light.polarity).toBe("light");
    expect(r.input.surface).toBe("#181d22");
    expect(contrast(r.repaired.colors.ink, r.repaired.colors.bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("palette schema rejects invalid hex colors", () => {
    expect(
      compileOklchPaletteInput.safeParse({ ink: "#fff", background: "#ffffff", accent: "#000000" })
        .success,
    ).toBe(false);
    expect(
      compileOklchPaletteInput.safeParse({
        ink: "#111111",
        background: "white",
        accent: "#000000",
      }).success,
    ).toBe(false);
    expect(() =>
      compileOklchPaletteCore({ ink: "#12345g", background: "#ffffff", accent: "#000000" }),
    ).toThrow();
  });

  it("generateStarterKitCore returns the file list and full lock, rules and tokens text", () => {
    const r = generateStarterKitCore({
      ink: "#1b1a17",
      background: "#f8fcfb",
      accent: "#c2410c",
      brand: "Clay Studio",
      headline: "Wheel classes on weeknights",
    });
    expect(r.framework).toBe("react");
    expect(r.validation_errors).toEqual([]);
    const paths = r.files.map((f) => f.path);
    expect(paths).toEqual(
      expect.arrayContaining(["DESIGN-LOCK.json", "CLAUDE.md", "src/styles/tokens.css"]),
    );
    expect(() => JSON.parse(r.design_lock_json)).not.toThrow();
    expect(r.claude_md.length).toBeGreaterThan(100);
    expect(r.tokens_css).toContain("--ink");
    expect(r.tokens_css_path).toBe("src/styles/tokens.css");
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);
  });

  it("generateStarterKitCore also returns a zero-JS Astro starter", () => {
    const r = generateStarterKitCore({
      ink: "#1b1a17",
      background: "#f8fcfb",
      accent: "#c2410c",
      brand: "Clay {Studio}",
      framework: "astro",
    });
    expect(r.framework).toBe("astro");
    expect(r.validation_errors).toEqual([]);
    const paths = r.files.map((f) => f.path);
    expect(paths).toEqual(
      expect.arrayContaining(["astro.config.mjs", "src/pages/index.astro", "DESIGN-LOCK.json"]),
    );
    expect(r.tokens_css).toContain("display-p3");
  });

  it("starter schema defaults framework to react and rejects unknown frameworks", () => {
    const parsed = generateStarterKitInput.parse({
      ink: "#111111",
      background: "#ffffff",
      accent: "#0055aa",
    });
    expect(parsed.framework).toBe("react");
    expect(
      generateStarterKitInput.safeParse({
        ink: "#111111",
        background: "#ffffff",
        accent: "#0055aa",
        framework: "vue",
      }).success,
    ).toBe(false);
    expect(Object.keys(STARTER_KITS).sort()).toEqual([...STARTER_FRAMEWORKS].sort());
  });
});
