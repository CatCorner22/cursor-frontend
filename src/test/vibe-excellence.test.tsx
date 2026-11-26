import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import JSZip from "jszip";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArtAndScienceMeter } from "@/components/ArtAndScienceMeter";
import { ContentEditor } from "@/components/ContentEditor";
import { VibeCodeSurgeonPanel } from "@/components/VibeCodeSurgeonPanel";
import { buildAuthoredPage } from "@/lib/authored-page";
import { contentHandoffJson } from "@/lib/content-handoff";
import { contrast, normalizeTokens, type Content } from "@/lib/design";
import { GALLERY } from "@/lib/gallery";
import { absApca, compileColorScale } from "@/lib/oklch-scale";
import { DEFAULT_PAGE_SETTINGS } from "@/lib/page-settings";
import { assertRestorableStudioState } from "@/lib/studio-recovery";
import {
  healVibeDesign,
  solvePerceptualContrast,
  synthesizePolarityTwin,
} from "@/lib/ui-self-healer";
import { auditAndRescueVibeCode, SAMPLE_VIBE_SLOP_SNIPPET } from "@/lib/vibe-code-rescue";
import {
  buildComponentKitZip,
  generateComponentKitFiles,
  validateComponentKitFiles,
} from "@/lib/vibe-component-kit";

afterEach(cleanup);

const baseContent: Content = {
  brand: "Alder Clay Studio",
  headline: "Throw stoneware bowls in quiet evening classes.",
  sub: "Eight wheels in Fremont with stoneware clay, glazes, and cone-6 firing included.",
  cta: "Reserve a wheel seat",
  features: [
    {
      title: "Six-week beginner cohort",
      body: "Tuesday evenings from 6:30 to 9:00 PM with hands-on wheel coaching.",
    },
    {
      title: "Open kiln bench",
      body: "Weekend practice hours plus food-safe stoneware glazes.",
    },
  ],
  quote: "Warm light, patient instruction, and bowls we use every day.",
};

describe("Perceptual OKLCH solver, Light/Dark twin & bounded 3-round self-healer", () => {
  it("solves perceptual contrast in OKLCH while clearing both WCAG and APCA", () => {
    const solved = solvePerceptualContrast("#8a9994", "#f6faf9", 4.5, 62);
    expect(contrast(solved, "#f6faf9")).toBeGreaterThanOrEqual(4.5);
    expect(absApca(solved, "#f6faf9")).toBeGreaterThanOrEqual(62);
  });

  it("synthesizes valid Light <-> Dark polarity twins for every Gallery direction", () => {
    for (const item of GALLERY) {
      const original = item.direction.tokens;
      const origPolarity = compileColorScale(original).polarity;
      const twin = synthesizePolarityTwin(original);
      const twinScale = compileColorScale(twin);

      expect(twinScale.polarity, item.id).not.toBe(origPolarity);
      expect(contrast(twin.ink, twin.bg), `${item.id} ink/bg`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(twin.ink, twin.surface), `${item.id} ink/surface`).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(contrast(twin.muted, twin.bg), `${item.id} muted/bg`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(twin.muted, twin.surface), `${item.id} muted/surface`).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(
        contrast(twin.accentInk, twin.accent),
        `${item.id} accentInk/accent`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(twin.bg.toLowerCase()).not.toBe("#f5f1e8");
    }
  });

  it("heals multi-pillar defects in <= 3 bounded rounds and reaches a fixed point", () => {
    const flawedTokens = normalizeTokens({
      bg: "#f4f8f7",
      surface: "#1a202c", // split-polarity dark card on light page
      ink: "#6d7875", // low contrast
      muted: "#95a39f", // low contrast
      accent: "#7dd3fc",
      accentInk: "#ffffff", // low contrast on light cyan
      buttonStyle: "underline",
      density: "compact",
      headingCase: "uppercase",
      scale: 1.52,
      heroLayout: "poster",
      card: "glass",
      buttonFinish: "glow",
      texture: "stars",
    });
    const repeatedContent: Content = {
      ...baseContent,
      sub: `${baseContent.headline} Eight wheels in Fremont with clay included.`,
    };
    const settings = { ...DEFAULT_PAGE_SETTINGS, composition: "studio" as const };
    const purpose = {
      audience: "older adults" as const,
      tone: "calm and trustworthy" as const,
      device: "mostly phones" as const,
    };

    const firstPass = healVibeDesign(flawedTokens, repeatedContent, settings, purpose);
    expect(firstPass.changed).toBe(true);
    expect(firstPass.roundsRun).toBeLessThanOrEqual(3);
    expect(firstPass.ledger.length).toBeGreaterThanOrEqual(6);
    expect(firstPass.afterReport.scienceScore).toBeGreaterThan(firstPass.beforeReport.scienceScore);
    expect(firstPass.settings.composition).toBe("showcase");
    expect(firstPass.content.sub).toBe("Eight wheels in Fremont with clay included.");
    expect(firstPass.tokens.buttonStyle).toBe("solid");
    expect(firstPass.tokens.density).toBe("airy");
    expect(contrast(firstPass.tokens.muted, firstPass.tokens.surface)).toBeGreaterThanOrEqual(4.5);

    // Fixed-point idempotence: a second pass makes zero further mutations.
    const secondPass = healVibeDesign(
      firstPass.tokens,
      firstPass.content,
      firstPass.settings,
      purpose,
    );
    expect(secondPass.changed).toBe(false);
    expect(secondPass.ledger).toEqual([]);
  });
});

describe("Vibe-Code Surgeon (JSX / Tailwind deterministic rescue)", () => {
  it("detects signature AI vibe-coding defects and deterministically repairs mechanical ones", () => {
    const result = auditAndRescueVibeCode(SAMPLE_VIBE_SLOP_SNIPPET);
    const ruleIds = result.findings.map((f) => f.ruleId);

    expect(ruleIds).toContain("vibe-indigo-violet-default");
    expect(ruleIds).toContain("vibe-low-contrast-muted");
    expect(ruleIds).toContain("vibe-focus-ring-stripped");
    expect(ruleIds).toContain("vibe-undersized-tap-target");
    expect(ruleIds).toContain("vibe-nested-radius-pinch");
    expect(ruleIds).toContain("vibe-unguarded-motion");
    expect(ruleIds).toContain("vibe-div-click-handler");
    expect(ruleIds).toContain("vibe-emoji-structural-icon");
    expect(ruleIds).toContain("vibe-centered-long-prose");
    expect(ruleIds).toContain("vibe-arbitrary-z-index");
    expect(ruleIds).toContain("vibe-ai-slop-copy");

    expect(result.afterScore).toBeGreaterThan(result.beforeScore + 45);
    expect(result.healedCode).toContain("min-h-11");
    expect(result.healedCode).toContain("focus-visible:outline-2");
    expect(result.healedCode).toContain("rounded-xl");
    expect(result.healedCode).toContain("motion-reduce:transition-none");
    expect(result.healedCode).toContain("text-left max-w-[65ch]");
    expect(result.healedCode).not.toContain("from-indigo-600");
    expect(result.healedCode).not.toContain("z-[9999]");
    expect(result.companionTokensCss).toContain("@media (prefers-color-scheme: dark)");

    // Honest boundary: <div onClick> and AI marketing words remain flagged for human decision.
    expect(result.remainingFindings.map((f) => f.ruleId)).toEqual(
      expect.arrayContaining(["vibe-div-click-handler", "vibe-ai-slop-copy"]),
    );
  });

  it("loads and heals the AI sample interactively in VibeCodeSurgeonPanel", () => {
    render(<VibeCodeSurgeonPanel />);
    fireEvent.click(screen.getByRole("button", { name: /Load AI vibe-code sample/i }));
    expect(screen.getByText(/Applied deterministic repairs/i)).toBeTruthy();
    expect(
      (screen.getByLabelText(/Healed JSX \/ Tailwind output/i) as HTMLTextAreaElement).value,
    ).toContain("--focus-accent");
  });
});

describe("OOUX structured sections, mobile navigation & Runnable React + Tailwind Kit", () => {
  const richContent: Content = {
    ...baseContent,
    metrics: [
      { value: "8 wheels", label: "Maximum students per evening" },
      { value: "Cone 6", label: "Food-safe stoneware firing" },
    ],
    plans: [
      {
        name: "Six-week beginner wheel",
        price: "$240",
        detail: "Includes 25 lbs of stoneware clay, glazes, and kiln firing.",
      },
    ],
    faqs: [
      {
        question: "Do I need prior pottery experience?",
        answer: "None at all. Most students throw their first cylinder on night one.",
      },
    ],
  };

  it("renders metrics, plans, FAQs, and mobile disclosure nav only when supplied", () => {
    const minimal = buildAuthoredPage(normalizeTokens({}), baseContent, {
      composition: "studio",
      actionUrl: "https://alderclay.test/book",
    });
    expect(minimal.html).not.toContain('id="metrics"');
    expect(minimal.html).not.toContain('id="plans"');
    expect(minimal.html).not.toContain('id="faq"');
    expect(minimal.html).not.toContain('class="mobile-nav');

    const rich = buildAuthoredPage(normalizeTokens({}), richContent, {
      composition: "studio",
      actionUrl: "https://alderclay.test/book",
    });
    expect(rich.html).toContain('id="metrics"');
    expect(rich.html).toContain("8 wheels");
    expect(rich.html).toContain('id="plans"');
    expect(rich.html).toContain("$240");
    expect(rich.html).toContain('id="faq"');
    expect(rich.html).toContain("Do I need prior pottery experience?");
    expect(rich.html).toContain('class="mobile-nav surface"');
  });

  it("keeps legacy contentHandoffJson byte-identical and validates rich studio saves", () => {
    expect(JSON.parse(contentHandoffJson(baseContent))).toEqual({
      format: "focus-content-v1",
      content: baseContent,
    });
    expect(JSON.parse(contentHandoffJson(richContent))).toEqual({
      format: "focus-content-v1",
      content: richContent,
    });
    expect(() => assertRestorableStudioState({ stage: "rx", content: richContent })).not.toThrow();
    expect(() =>
      assertRestorableStudioState({
        stage: "rx",
        content: { ...baseContent, metrics: [{ value: 123, label: "bad" }] },
      }),
    ).toThrow();
  });

  it("compiles a validated, XSS-safe React + Tailwind v4 starter archive with AI lockfiles", async () => {
    const hostileContent: Content = {
      ...richContent,
      headline: 'Stoneware </script><script>alert("xss")</script>',
    };
    const files = generateComponentKitFiles(normalizeTokens({}), hostileContent, {
      ...DEFAULT_PAGE_SETTINGS,
      actionUrl: "javascript:alert(1)",
    });

    expect(validateComponentKitFiles(files)).toEqual([]);
    expect(files["src/data/page-content.ts"]).not.toContain("</script>");
    expect(files["src/data/page-content.ts"]).toContain("\\u003c/script\\u003e");
    expect(files["src/data/page-content.ts"]).toContain('"#details"');
    expect(files["CLAUDE.md"]).toContain("Perceptual OKLCH Tokens Only");
    expect(files[".cursor/rules/focus-ui-lock.mdc"]).toContain("alwaysApply: true");

    const archive = await JSZip.loadAsync(
      await buildComponentKitZip(normalizeTokens({}), richContent, {
        ...DEFAULT_PAGE_SETTINGS,
        actionUrl: "https://alderclay.test/book",
      }),
    );
    expect(archive.file("src/App.tsx")).not.toBeNull();
    expect(archive.file("src/components/SiteHeader.tsx")).not.toBeNull();
    expect(archive.file("src/components/ThemePolaritySwitch.tsx")).not.toBeNull();
    expect(archive.file("DESIGN-LOCK.json")).not.toBeNull();
  });

  it("triggers atomic self-heal and polarity twin callbacks from ArtAndScienceMeter", () => {
    const onHeal = vi.fn();
    const onTokens = vi.fn();
    render(
      <ArtAndScienceMeter
        tokens={normalizeTokens({ muted: "#b0b8b5", heroLayout: "poster" })}
        content={baseContent}
        settings={{ ...DEFAULT_PAGE_SETTINGS, composition: "studio" }}
        onSettings={() => {}}
        onContent={() => {}}
        onTokens={onTokens}
        onHeal={onHeal}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Auto-heal .* measured issues/i }));
    expect(onHeal).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("self-heal-ledger")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Switch to dark twin/i }));
    expect(onTokens).toHaveBeenCalledTimes(1);
  });

  it("edits optional key facts in ContentEditor", () => {
    const onChange = vi.fn();
    render(<ContentEditor content={baseContent} onChange={onChange} defaultOpen />);
    fireEvent.click(screen.getByRole("button", { name: "Add a key fact" }));
    expect(onChange).toHaveBeenCalledWith({
      ...baseContent,
      metrics: [{ value: "", label: "" }],
    });
  });
});
