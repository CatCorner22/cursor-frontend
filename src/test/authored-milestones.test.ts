import { describe, expect, it } from "vitest";
import { buildAuthoredPage } from "@/lib/authored-page";
import { contrast, normalizeTokens, type Content } from "@/lib/design";
import { fixContrast } from "@/lib/engine";
import { heldOutTaskComposition } from "@/lib/page-compositions";
import { hexToOklch } from "@/lib/skins";

const content: Content = {
  brand: "Harbor Latch",
  headline: "Standard repair is $86",
  sub: "The next opening is Thursday at 10:30.",
  cta: "Ask for Thursday at 10:30",
  features: [{ title: "What the visit includes", body: "The price for that standard repair is $86." }],
  quote: "",
};

const hueDistance = (a: number, b: number) => {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
};

describe("north star download milestones", () => {
  it("ships a second file that shares the stylesheet and adds no script or new fact", () => {
    const built = buildAuthoredPage(normalizeTokens({}), content, {
      composition: "product",
      actionUrl: "mailto:desk@harborlatch.example",
    });
    const home = built.files["index.html"]!;
    const details = built.files["details.html"]!;
    expect(home).toContain('<link rel="stylesheet" href="./styles.css">');
    expect(details).toContain('<link rel="stylesheet" href="./styles.css">');
    expect(home).toContain('href="./details.html"');
    expect(details).toContain('href="./index.html"');
    expect(built.html).not.toContain("./details.html");
    for (const file of [built.html, home, details]) expect(file).not.toContain("<script");
    expect(details).toContain("$86");
    expect(details).not.toContain("$99");
    expect(built.files["README.txt"]).toContain("details.html");
    expect(built.files["README.txt"]).toContain("ink on the background");
    expect(built.files["README.txt"]).toContain("ink on the surface");
    expect(built.files["README.txt"]).toContain("button text on the accent");
    expect(built.files["README.txt"]).toContain("not a WCAG 2.2 AA conformance claim");
    expect(built.files["README.txt"]).not.toMatch(/meets WCAG 2\.2 AA/i);
  });

  it("repairs a failing surface pair at export without snapping chromatic ink as far as black or white", () => {
    const raw = normalizeTokens({
      bg: "#16141c",
      surface: "#241f33",
      ink: "#7a6ea8",
      muted: "#8d84a8",
      accent: "#d7c4ff",
      accentInk: "#241f33",
    });
    expect(contrast(raw.ink, raw.surface)).toBeLessThan(4.5);
    const snapped = fixContrast(raw).ink;
    const built = buildAuthoredPage(raw, content, { composition: "product", actionUrl: "" });
    const exported = built.css.match(/--ink: (#[0-9a-f]{6})/)?.[1];
    expect(exported).toBeTruthy();
    expect(contrast(exported!, raw.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(exported!, raw.surface)).toBeGreaterThanOrEqual(4.5);
    const originalHue = hexToOklch(raw.ink)[2];
    expect(hueDistance(originalHue, hexToOklch(exported!)[2])).toBeLessThan(
      hueDistance(originalHue, hexToOklch(snapped)[2]),
    );
    expect(built.readiness.find((note) => note.id === "export-contrast")?.message).toContain("ink");
  });

  it("chooses the predeclared composition for each held-out task", () => {
    expect(heldOutTaskComposition("editorial-reading")).toBe("editorial");
    for (const task of ["service-booking", "product-comparison", "workspace-action", "form-recovery"])
      expect(heldOutTaskComposition(task)).toBe("product");
    const tokens = normalizeTokens({});
    const editorial = buildAuthoredPage(tokens, content, {
      composition: "editorial",
      actionUrl: "",
    });
    const product = buildAuthoredPage(tokens, content, { composition: "product", actionUrl: "" });
    expect(editorial.html).toContain('class="editorial"');
    expect(product.html).toContain('class="product"');
    expect(editorial.html).not.toBe(product.html);
  });
});
