import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { AuthoredPageEditor } from "@/components/AuthoredPageEditor";
import { families } from "@/lib/authored-families";
import { contrast, normalizeTokens, type Content } from "@/lib/design";
import { dtcgTokens } from "@/lib/exportPack";
import { buildLocalOptions, createLocalDirections } from "@/lib/local-design";
import { absApca, apcaContrast, compileColorScale } from "@/lib/oklch-scale";
import { DEFAULT_PAGE_SETTINGS } from "@/lib/page-settings";
import {
  auditCopyVoice,
  composeBestOfNCandidates,
  coupledFluidTypography,
  evaluateArtAndScience,
  splitRepeatedSubhead,
} from "@/lib/art-and-science";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/quality">{children}</a>,
}));

afterEach(cleanup);

describe("OKLCH 12-step color science and APCA perceptual contrast", () => {
  it("computes signed APCA Lc values with opposite signs for light vs dark grounds", () => {
    const lightPolarity = apcaContrast("#14211e", "#f6faf9");
    const darkPolarity = apcaContrast("#f3f5ec", "#17231f");
    expect(lightPolarity).toBeGreaterThan(75);
    expect(darkPolarity).toBeLessThan(-75);
    expect(apcaContrast("#ffffff", "#ffffff")).toBe(0);
    expect(absApca("#f3f5ec", "#17231f")).toBeGreaterThan(75);
  });

  it("expands 6 seed tokens into 12-step neutral and accent scales and exports DTCG steps", () => {
    const light = compileColorScale(
      normalizeTokens({ bg: "#f6faf9", surface: "#ffffff", ink: "#14211e", accent: "#245cd6" }),
    );
    const dark = compileColorScale(
      normalizeTokens({ bg: "#141c1a", surface: "#1d2825", ink: "#f2f6f4", accent: "#4da3ff" }),
    );
    expect(light.polarity).toBe("light");
    expect(dark.polarity).toBe("dark");
    expect(light.neutral).toHaveLength(12);
    expect(light.accent).toHaveLength(12);
    expect(contrast(light.borderStrong, "#f6faf9")).toBeGreaterThanOrEqual(3);
    expect(contrast(light.neutral[10]!, "#f6faf9")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(light.neutral[11]!, "#f6faf9")).toBeGreaterThanOrEqual(7);
    expect(light.elevationCard).toContain("rgba(");
    expect(dark.elevationCard).toContain("inset 0 1px 0");

    const dtcg = dtcgTokens(normalizeTokens({}));
    expect(Object.keys(dtcg.color.neutral)).toHaveLength(12);
    expect(Object.keys(dtcg.color["accent-scale"])).toHaveLength(12);
    expect(dtcg.color["border-subtle"].$value).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("Art + Science craft evaluation, fluid typography, and copy coach", () => {
  it("produces distinct coupled fluid scales for Quiet (1.2), Clear (1.333), and Expressive (1.414)", () => {
    const quiet = coupledFluidTypography(normalizeTokens({ scale: 1.2 }));
    const clear = coupledFluidTypography(normalizeTokens({ scale: 1.333 }));
    const expressive = coupledFluidTypography(normalizeTokens({ scale: 1.414 }));
    expect(quiet.desktopDisplayRem).toBeLessThan(clear.desktopDisplayRem);
    expect(clear.desktopDisplayRem).toBeLessThan(expressive.desktopDisplayRem);
    expect(quiet.displayCss).not.toBe(clear.displayCss);
  });

  it("flags stock AI marketing words, cleft templates, repeated leads, and vague CTAs", () => {
    const sloppy: Content = {
      brand: "Harbor",
      headline: "Elevating seamless cycling solutions.",
      sub: "Elevating seamless cycling solutions. It's not just bike repair — it's a curated realm.",
      cta: "Learn more",
      features: [],
      quote: "",
    };
    const issues = auditCopyVoice(sloppy);
    expect(issues.map((i) => i.id)).toEqual(
      expect.arrayContaining(["ai-vocabulary", "ai-syntax", "repeated-lead", "vague-cta"]),
    );
    const trimmed = splitRepeatedSubhead(sloppy);
    expect(trimmed.sub).toBe("It's not just bike repair — it's a curated realm.");
  });

  it("scores concrete, well-paired non-beige designs higher than cliché beige drafts", () => {
    const craftedTokens = normalizeTokens({
      bg: "#f6faf9",
      surface: "#ffffff",
      ink: "#14211e",
      muted: "#475854",
      accent: "#245cd6",
      accentInk: "#ffffff",
      headingFont: "Fraunces",
      bodyFont: "Instrument Sans",
      scale: 1.333,
      heroLayout: "split",
    });
    const concreteContent: Content = {
      brand: "Harbor Cycle",
      headline: "Same-day commuter tune-ups in Ballard.",
      sub: "Drop your bike at our Market Street bench—brakes trued and shifting dialed in 45 minutes.",
      cta: "Reserve a $45 tune-up",
      features: [
        {
          title: "45-minute bench service",
          body: "Includes ultrasonic chain clean and cable check.",
        },
      ],
      quote: "",
    };
    const strong = evaluateArtAndScience(craftedTokens, concreteContent, {
      composition: "studio",
      actionUrl: "https://example.com/book",
    });
    const weak = evaluateArtAndScience(
      normalizeTokens({
        bg: "#f5f1e8",
        headingFont: "Inter",
        bodyFont: "Public Sans",
        buttonStyle: "underline",
        heroLayout: "poster",
      }),
      {
        brand: "BikeCo",
        headline: "Unleash seamless mobility.",
        sub: "Unleash seamless mobility.",
        cta: "Find out more",
        features: [],
        quote: "",
      },
      { composition: "studio", actionUrl: "" },
    );
    expect(strong.scienceScore).toBeGreaterThan(weak.scienceScore);
    expect(strong.artScore).toBeGreaterThan(weak.artScore);
    expect(strong.overallScore).toBeGreaterThanOrEqual(90);
    expect(strong.copyIssues).toHaveLength(0);
  });

  it("runs a Best-of-N candidate tournament and honors saved Taste Duels without offering beige first", () => {
    const paletteOptions = buildLocalOptions(
      "palette",
      normalizeTokens({ bg: "#111827", ink: "#f9fafb", muted: "#d1d5db", surface: "#1f2937" }),
    );
    expect(paletteOptions.map((o) => o.label)).not.toContain("Warm paper");
    expect(paletteOptions.some((o) => o.label === "Crisp mist")).toBe(true);

    const winners = composeBestOfNCandidates(
      "Neighborhood ceramics classes and open studio memberships",
      { audience: "general public", tone: "calm and trustworthy", goal: "buy or book" },
      "Alder Clay",
      {
        portrait: {
          version: 1,
          inspiration: "Japanese pottery journal",
          avoid: "",
          portrait: null,
          votes: [
            { id: "space", choice: "a", reason: "Airy breathing room" }, // airy
            { id: "type", choice: "a", reason: "Editorial serif" }, // serif
          ],
        },
      },
    );
    expect(winners).toHaveLength(3);
    expect(new Set(winners.map((w) => w.direction.name)).size).toBe(3);

    const directed = createLocalDirections(
      "A boutique architecture practice",
      { audience: "", tone: "editorial and refined" },
      "Still",
      {
        portrait: {
          version: 1,
          inspiration: "editorial monograph",
          avoid: "",
          portrait: null,
          votes: [{ id: "type", choice: "a", reason: "Editorial serif" }],
        },
      },
    );
    expect(directed.directions[0]?.why).toMatch(/preferences/i);
  });
});

describe("ArtAndScienceMeter studio integration", () => {
  it("lets the owner trim a repeated opening sentence and sync composition in one click", () => {
    const onSettings = vi.fn();
    const onContent = vi.fn();
    render(
      <AuthoredPageEditor
        families={families}
        tokens={normalizeTokens({ heroLayout: "poster" })}
        content={{
          brand: "Clay House",
          headline: "Wheel classes in Portland.",
          sub: "Wheel classes in Portland. Small groups of eight students.",
          cta: "Book a wheel class",
          features: [{ title: "Beginners", body: "Evening sessions every Tuesday." }],
          quote: "",
        }}
        settings={{
          ...DEFAULT_PAGE_SETTINGS,
          composition: "studio",
          actionUrl: "https://example.com",
        }}
        onSettings={onSettings}
        onContent={onContent}
        onExport={vi.fn()}
        projectState={{}}
      />,
    );

    fireEvent.click(screen.getByText(/Art & science balance/i));
    fireEvent.click(screen.getByRole("button", { name: /Trim repeated opening sentence/i }));
    expect(onContent).toHaveBeenCalledWith(
      expect.objectContaining({
        headline: "Wheel classes in Portland.",
        sub: "Small groups of eight students.",
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: /Use matching showcase composition/i }));
    expect(onSettings).toHaveBeenCalledWith(expect.objectContaining({ composition: "showcase" }));
  });
});
