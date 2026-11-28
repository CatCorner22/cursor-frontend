import { cleanup, render, screen, within } from "@testing-library/react";
import JSZip from "jszip";
import { afterEach, describe, expect, it } from "vitest";
import { ArtAndScienceMeter } from "@/components/ArtAndScienceMeter";
import {
  auditCvdPalette,
  boostP3Chroma,
  CVD_MIN_ACCENT_DELTA_E,
  deltaEOk,
  displayP3Luminance,
  emitWideGamutTokens,
  simulateCvd,
  toDisplayP3,
} from "@/lib/cvd-and-gamut";
import { contrast, normalizeTokens, type Content } from "@/lib/design";
import { DEFAULT_PAGE_SETTINGS } from "@/lib/page-settings";
import {
  ASTRO_KIT_FILENAME,
  ASTRO_KIT_REQUIRED_FILES,
  buildAstroKitZip,
  escapeAstroText,
  generateAstroKitFiles,
  validateAstroKitFiles,
} from "@/lib/vibe-astro-kit";

afterEach(cleanup);

const channels = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

describe("Machado 2009 color-vision-deficiency simulation", () => {
  const types = ["protanopia", "deuteranopia", "tritanopia", "achromatopsia"] as const;

  it("keeps white white and black black for every type", () => {
    for (const type of types) {
      expect(simulateCvd("#ffffff", type)).toBe("#ffffff");
      expect(simulateCvd("#000000", type)).toBe("#000000");
    }
  });

  it("darkens pure red markedly under protanopia", () => {
    const red = simulateCvd("#ff0000", "protanopia");
    expect(contrast(red, "#000000")).toBeLessThan(contrast("#ff0000", "#000000") * 0.75);
    const [r, g, b] = channels(red);
    expect(r).toBeLessThan(140);
    expect(Math.abs(r - g)).toBeLessThan(30);
    expect(b).toBeLessThan(20);
  });

  it("maps achromatopsia to an equal-channel grey", () => {
    for (const hex of ["#ff0000", "#1d4ed8", "#c2410c", "#22c55e"]) {
      const [r, g, b] = channels(simulateCvd(hex, "achromatopsia"));
      expect(r).toBe(g);
      expect(g).toBe(b);
    }
  });

  it("interpolates severity with identity", () => {
    expect(simulateCvd("#ff0000", "deuteranopia", 0)).toBe("#ff0000");
    const half = channels(simulateCvd("#ff0000", "deuteranopia", 0.5))[0];
    const full = channels(simulateCvd("#ff0000", "deuteranopia", 1))[0];
    expect(half).toBeGreaterThan(full);
    expect(half).toBeLessThan(255);
  });

  it("measures OKLab distance", () => {
    expect(deltaEOk("#123456", "#123456")).toBe(0);
    expect(deltaEOk("#000000", "#ffffff")).toBeCloseTo(1, 2);
  });
});

describe("auditCvdPalette", () => {
  it("passes a high-contrast ink / blue accent palette", () => {
    const report = auditCvdPalette({
      ink: "#1a1a1a",
      background: "#ffffff",
      accent: "#1d4ed8",
      surface: "#f5f5f5",
      muted: "#555555",
    });
    expect(report.pass).toBe(true);
    expect(report.simulations).toHaveLength(4);
    expect(report.issues).toEqual([]);
    expect(report.thresholds.minAccentInkDeltaE).toBe(CVD_MIN_ACCENT_DELTA_E);
    expect(report.prevalence.join(" ")).toMatch(/8% of men/);
    for (const sim of report.simulations) expect(sim.checks).toHaveLength(3);
  });

  it("flags a red accent against green text for red-green CVD with a plain fix", () => {
    const report = auditCvdPalette({ ink: "#2f6b2f", background: "#ffffff", accent: "#b33a3a" });
    expect(report.pass).toBe(false);
    const protan = report.simulations.find((s) => s.type === "protanopia")!;
    expect(protan.pass).toBe(false);
    expect(protan.accentInkDeltaE).toBeLessThan(CVD_MIN_ACCENT_DELTA_E);
    expect(report.issues.join(" ")).toMatch(/Red-weak \(protanopia\)/);
    expect(report.suggestions).toContain(
      "Add an underline or icon so the accent doesn't rely on color alone.",
    );
  });

  it("flags text pairs that fall below 4.5:1", () => {
    const report = auditCvdPalette({ ink: "#8a8a8a", background: "#ffffff", accent: "#000000" });
    expect(report.pass).toBe(false);
    expect(report.issues.some((issue) => /text on background/.test(issue))).toBe(true);
  });
});

describe("Display-P3 wide gamut", () => {
  it("maps white exactly", () => {
    expect(toDisplayP3("#ffffff")).toBe("color(display-p3 1 1 1)");
    expect(toDisplayP3("#000000")).toBe("color(display-p3 0 0 0)");
  });

  it("places sRGB red inside P3 with r < 1", () => {
    const match = /^color\(display-p3 ([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(toDisplayP3("#ff0000"));
    expect(match).not.toBeNull();
    const [r, g, b] = match!.slice(1).map(Number);
    expect(r).toBeLessThan(1);
    expect(r).toBeGreaterThan(0.9);
    expect(g).toBeGreaterThan(0.1);
    expect(b).toBeGreaterThan(0.1);
  });

  it("boosts accent chroma while staying in gamut", () => {
    const boosted = boostP3Chroma("#c2410c", 1.15);
    expect(boosted).toMatch(/^color\(display-p3 [\d.]+ [\d.]+ [\d.]+\)$/);
    expect(boosted).not.toBe(toDisplayP3("#c2410c"));
    expect(boostP3Chroma("#808080", 1.5)).toBe(toDisplayP3("#808080"));
    expect(displayP3Luminance("color(display-p3 1 1 1)")).toBeCloseTo(1, 5);
  });

  it("emits a progressive-enhancement @supports block", () => {
    const css = emitWideGamutTokens({ "--accent": "#ffffff", bg: "#000", font: "Inter" });
    expect(css.startsWith("@supports (color: color(display-p3 1 1 1)) {")).toBe(true);
    expect(css).toContain(":root {");
    expect(css).toContain("--accent: color(display-p3 1 1 1);");
    expect(css).toContain("--bg: color(display-p3 0 0 0);");
    expect(css).not.toContain("Inter");
  });
});

const fullContent: Content = {
  brand: "Alder {Clay} <Studio>",
  headline: "Throw {bowls} <script>alert(1)</script> at night.",
  sub: "Eight wheels in Fremont with clay, glazes, and firing included.",
  cta: "Reserve a wheel seat",
  features: [{ title: "Six-week cohort", body: "Tuesday evenings with wheel coaching." }],
  quote: "",
  metrics: [{ value: "8", label: "wheels" }],
  plans: [{ name: "Cohort", price: "$240", detail: "Six sessions." }],
  faqs: [{ question: "Is clay included?", answer: "Yes, 25 lb per cohort." }],
};

const sparseContent: Content = {
  brand: "Quiet Room",
  headline: "A small reading room.",
  sub: "",
  cta: "",
  features: [],
  quote: "",
};

const settings = { ...DEFAULT_PAGE_SETTINGS, actionUrl: "https://example.com/book" };

describe("zero-JS Astro starter kit", () => {
  const files = generateAstroKitFiles(normalizeTokens({}), fullContent, settings);

  it("emits the full file list and validates cleanly", () => {
    expect(Object.keys(files).sort()).toEqual([...ASTRO_KIT_REQUIRED_FILES].sort());
    expect(validateAstroKitFiles(files)).toEqual([]);
    expect(ASTRO_KIT_FILENAME).toBe("focus-astro-kit.zip");
  });

  it("ships no client framework and no <script> tags", () => {
    const pkg = JSON.parse(files["package.json"]!) as {
      dependencies: Record<string, string>;
      scripts: Record<string, string>;
    };
    expect(pkg.dependencies["astro"]).toMatch(/^\^5/);
    expect(pkg.dependencies["tailwindcss"]).toMatch(/^\^4/);
    expect(pkg.dependencies["@tailwindcss/vite"]).toBeTruthy();
    expect(pkg.dependencies["react"]).toBeUndefined();
    expect(Object.keys(pkg.scripts).sort()).toEqual(["build", "dev", "preview"]);
    for (const [path, body] of Object.entries(files)) {
      if (path.endsWith(".astro")) {
        expect(body).not.toMatch(/<script/i);
        expect(body).not.toMatch(/client:/);
      }
    }
    expect(files["astro.config.mjs"]).toContain("tailwindcss()");
    expect(files["src/components/SiteHeader.astro"]).toContain("<details");
    expect(files["src/components/Faq.astro"]).toContain("<details");
    expect(files["src/components/Dialog.astro"]).toContain("popover");
    expect(files["src/components/SiteHeader.astro"]).toContain('popovertarget="theme-dialog"');
  });

  it("writes light/dark twins, P3 enhancement, view transitions and reduced-motion guard", () => {
    const css = files["src/styles/tokens.css"]!;
    expect(css).toContain('@import "tailwindcss";');
    expect(css).toContain(':root[data-theme="dark"]');
    expect(css).toContain("@media (prefers-color-scheme: dark)");
    expect(css).toContain("@supports (color: color(display-p3 1 1 1))");
    expect(css).toMatch(/--accent: color\(display-p3 [\d.]+ [\d.]+ [\d.]+\);/);
    expect(css).toContain("@view-transition {\n  navigation: auto;\n}");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("escapes braces and angle brackets in owner copy", () => {
    expect(escapeAstroText("{a} <b>")).toBe("&#123;a&#125; &lt;b&gt;");
    const data = files["src/data/page-content.ts"]!;
    expect(data).not.toContain("<script>");
    expect(data).not.toContain("<Studio>");
    expect(data).toContain("\\u003cscript\\u003e");
    for (const [path, body] of Object.entries(files)) {
      if (path.endsWith(".astro")) {
        expect(body).not.toContain("{Clay}");
        expect(body).not.toContain("{bowls}");
        expect(body).not.toContain("<Studio>");
      }
    }
  });

  it("omits empty sections", () => {
    const sparse = generateAstroKitFiles(normalizeTokens({}), sparseContent, DEFAULT_PAGE_SETTINGS);
    expect(validateAstroKitFiles(sparse)).toEqual([]);
    const index = sparse["src/pages/index.astro"]!;
    for (const id of ['id="metrics"', 'id="details"', 'id="plans"', "<Faq", "Supplied quotation"])
      expect(index).not.toContain(id);
    expect(index).not.toContain("import Faq");
    const full = files["src/pages/index.astro"]!;
    for (const id of ['id="metrics"', 'id="details"', 'id="plans"', "<Faq"])
      expect(full).toContain(id);
  });

  it("never mentions the studio mascot in any kit file", () => {
    for (const body of Object.values(files)) expect(body).not.toMatch(/reverie/i);
    const tainted = { ...files, "CLAUDE.md": files["CLAUDE.md"] + "\nReverie says hi" };
    expect(validateAstroKitFiles(tainted).join(" ")).toMatch(/mascot/);
  });

  it("zips every file", async () => {
    const archive = await JSZip.loadAsync(
      await buildAstroKitZip(normalizeTokens({}), fullContent, settings),
    );
    expect(archive.file("src/pages/index.astro")).not.toBeNull();
    expect(archive.file(".cursor/rules/focus-ui-lock.mdc")).not.toBeNull();
  });
});

describe("ArtAndScienceMeter color-blind lens", () => {
  it("renders four labelled simulations with text status", () => {
    render(
      <ArtAndScienceMeter
        tokens={normalizeTokens({})}
        content={fullContent}
        settings={DEFAULT_PAGE_SETTINGS}
        onSettings={() => {}}
        onContent={() => {}}
      />,
    );
    const lens = screen.getByTestId("color-blind-check");
    expect(within(lens).getByRole("heading", { name: "Color-blind check" })).toBeTruthy();
    const items = within(lens).getAllByRole("listitem");
    expect(items.length).toBeGreaterThanOrEqual(4);
    for (const label of [
      "Red-weak (protanopia)",
      "Green-weak (deuteranopia)",
      "Blue-weak (tritanopia)",
      "No color (achromatopsia)",
    ])
      expect(within(lens).getByText(label)).toBeTruthy();
    expect(within(lens).getAllByText(/^(Pass|Needs attention)$/)).toHaveLength(4);
  });
});
