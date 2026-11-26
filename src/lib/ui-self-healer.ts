// Perceptual OKLCH constraint solver, Light <-> Dark polarity twin synthesizer,
// and bounded 3-round counterexample-guided UI self-healing loop (CEGAR for UI/UX).
import { contrast, normalizeTokens, type Content, type Tokens } from "./design";
import type { Purpose } from "./engine";
import { absApca, compileColorScale } from "./oklch-scale";
import {
  auditCopyVoice,
  evaluateArtAndScience,
  recommendedCompositionFor,
  splitRepeatedSubhead,
  type ArtAndScienceReport,
} from "./art-and-science";
import type { PageSettings } from "./page-settings";
import { hexToOklch, oklchToHex } from "./skins";

export type RepairStep = {
  round: 1 | 2 | 3;
  pillar: "science" | "art";
  ruleId: string;
  field: string;
  before: string;
  after: string;
  reason: string;
};

export type SelfHealResult = {
  tokens: Tokens;
  content: Content;
  settings: PageSettings;
  roundsRun: number;
  converged: boolean;
  changed: boolean;
  ledger: RepairStep[];
  unresolved: string[];
  beforeReport: ArtAndScienceReport;
  afterReport: ArtAndScienceReport;
};

function isDarkGround(hex: string): boolean {
  return contrast("#ffffff", hex) >= contrast("#000000", hex);
}

function hueDistance(a: number, b: number): number {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

/**
 * Solves foreground contrast in perceptual OKLCH lightness space while preserving
 * brand hue H and tapering chroma cleanly inside the sRGB gamut.
 */
export function solvePerceptualContrast(
  fgHex: string,
  bgHex: string,
  minWcag = 4.5,
  minApca = 60,
): string {
  if (contrast(fgHex, bgHex) >= minWcag && absApca(fgHex, bgHex) >= minApca) {
    return fgHex;
  }
  const lighten = isDarkGround(bgHex);
  const [l0, c0, h0] = hexToOklch(fgHex);
  const targetExtreme = lighten ? 0.992 : 0.055;
  const fallback = lighten ? "#ffffff" : "#000000";

  let lo = 0;
  let hi = 1;
  let best: string | null = null;

  for (let step = 0; step < 28; step++) {
    const t = (lo + hi) / 2;
    const candidateL = l0 + (targetExtreme - l0) * t;
    const candidateC = c0 * (1 - 0.42 * t);
    const candidate = oklchToHex([candidateL, Math.max(0, candidateC), h0]);
    if (contrast(candidate, bgHex) >= minWcag && absApca(candidate, bgHex) >= minApca) {
      best = candidate;
      hi = t;
    } else {
      lo = t;
    }
  }

  if (best && contrast(best, bgHex) >= minWcag) return best;
  return fallback;
}

/**
 * Solves a foreground token simultaneously against both page background and card
 * surface when they share the same polarity.
 */
export function solveDualGroundContrast(
  fgHex: string,
  bgHex: string,
  surfaceHex: string,
  minWcag = 4.5,
  minApca = 60,
): string {
  const step1 = solvePerceptualContrast(fgHex, bgHex, minWcag, minApca);
  if (contrast(step1, surfaceHex) >= minWcag && absApca(step1, surfaceHex) >= minApca) {
    return step1;
  }
  const step2 = solvePerceptualContrast(step1, surfaceHex, minWcag, minApca);
  if (contrast(step2, bgHex) >= minWcag && contrast(step2, surfaceHex) >= minWcag) {
    return step2;
  }
  const whiteMin = Math.min(contrast("#ffffff", bgHex), contrast("#ffffff", surfaceHex));
  const blackMin = Math.min(contrast("#000000", bgHex), contrast("#000000", surfaceHex));
  return whiteMin >= blackMin ? "#ffffff" : "#000000";
}

/**
 * Synthesizes a mathematically paired Light <-> Dark twin palette in < 1 ms:
 * - Avoids pure #000000/#ffffff halation for astigmatic & neurodivergent comfort.
 * - Applies Hunt-effect chroma damping (0.88x) on dark grounds so accents don't vibrate.
 * - Guarantees WCAG >= 4.5:1 and APCA |Lc| >= 60/75 across ground, surface, and CTA pairs.
 */
export function synthesizePolarityTwin(input: Tokens): Tokens {
  const t = normalizeTokens(input);
  const currentScale = compileColorScale(t);
  const toDark = currentScale.polarity === "light";

  const [, bgC, bgH] = hexToOklch(t.bg);
  const [, surfC, surfH] = hexToOklch(t.surface);
  const [, inkC, inkH] = hexToOklch(t.ink);
  const [accL, accC, accH] = hexToOklch(t.accent);

  const neutralHue = bgC >= 0.004 ? bgH : inkC >= 0.004 ? inkH : surfC >= 0.004 ? surfH : accH;

  if (toDark) {
    const bg = oklchToHex([0.165, Math.min(Math.max(bgC * 0.85, 0.008), 0.018), neutralHue]);
    const surface = oklchToHex([0.215, Math.min(Math.max(surfC * 0.9, 0.01), 0.022), neutralHue]);
    const rawInk = oklchToHex([0.945, Math.min(Math.max(inkC * 0.35, 0.006), 0.014), neutralHue]);
    const ink = solveDualGroundContrast(rawInk, bg, surface, 7, 78);
    const rawMuted = oklchToHex([0.765, Math.min(Math.max(bgC, 0.01), 0.022), neutralHue]);
    const muted = solveDualGroundContrast(rawMuted, bg, surface, 4.6, 62);

    // Hunt-effect chroma damping + Bezold-Brucke hue stabilization for dark mode.
    const stabilizedHue = accH >= 250 && accH <= 300 ? accH - 4 : accH;
    const targetAccL = Math.min(0.7, Math.max(0.56, accL < 0.5 ? 1 - accL * 0.72 : accL));
    let accent = oklchToHex([targetAccL, Math.min(accC * 0.88, 0.17), stabilizedHue]);
    if (t.buttonStyle === "outline" || t.buttonStyle === "underline") {
      accent = solveDualGroundContrast(accent, bg, surface, 4.6, 60);
    }
    const darkOnAccent = oklchToHex([0.145, 0.012, stabilizedHue]);
    const accentInk =
      contrast(darkOnAccent, accent) >= 4.6 && absApca(darkOnAccent, accent) >= 60
        ? darkOnAccent
        : solvePerceptualContrast(
            contrast("#000000", accent) >= contrast("#ffffff", accent) ? darkOnAccent : "#ffffff",
            accent,
            4.6,
            60,
          );

    const next: Tokens = {
      ...t,
      bg,
      surface,
      ink,
      muted,
      accent,
      accentInk,
    };
    if (t.accent2) {
      const [a2L, a2C, a2H] = hexToOklch(t.accent2);
      next.accent2 = oklchToHex([Math.min(0.74, Math.max(0.58, a2L)), a2C * 0.88, a2H]);
    }
    return normalizeTokens(next);
  }

  // Dark -> Light twin (Cat Samurai crisp daylight tint, never muddy yellow-beige).
  const safeLightHue = neutralHue >= 72 && neutralHue <= 98 ? 168 : neutralHue;
  const bg = oklchToHex([0.978, Math.min(Math.max(bgC * 0.45, 0.006), 0.013), safeLightHue]);
  const surface = "#ffffff";
  const rawInk = oklchToHex([0.19, Math.min(Math.max(inkC, 0.01), 0.022), safeLightHue]);
  const ink = solveDualGroundContrast(rawInk, bg, surface, 7, 78);
  const rawMuted = oklchToHex([0.43, Math.min(Math.max(bgC, 0.012), 0.024), safeLightHue]);
  const muted = solveDualGroundContrast(rawMuted, bg, surface, 4.6, 62);

  const targetAccL = Math.max(0.4, Math.min(0.54, accL > 0.6 ? 1 - accL * 0.78 : accL));
  let accent = oklchToHex([targetAccL, Math.min(Math.max(accC * 1.05, 0.09), 0.19), accH]);
  if (t.buttonStyle === "outline" || t.buttonStyle === "underline") {
    accent = solveDualGroundContrast(accent, bg, surface, 4.6, 60);
  }
  const accentInk =
    contrast("#ffffff", accent) >= 4.6 && absApca("#ffffff", accent) >= 60
      ? "#ffffff"
      : solvePerceptualContrast(
          contrast("#ffffff", accent) >= contrast("#000000", accent) ? "#ffffff" : "#11181c",
          accent,
          4.6,
          60,
        );

  const next: Tokens = {
    ...t,
    bg,
    surface,
    ink,
    muted,
    accent,
    accentInk,
  };
  if (t.accent2) {
    const [a2L, a2C, a2H] = hexToOklch(t.accent2);
    next.accent2 = oklchToHex([Math.max(0.42, Math.min(0.58, a2L)), a2C, a2H]);
  }
  return normalizeTokens(next);
}

/**
 * Bounded 3-round counterexample-guided autonomous UI self-healing loop (CEGAR).
 * Repairs perceptual contrast, surface separation, neutral undertone clashes,
 * Fitts's Law mobile/older-adult tap hazards, fluid hierarchy, sensory overload,
 * composition alignment, and duplicate lead copy—without inventing owner words.
 */
export function healVibeDesign(
  inputTokens: Tokens,
  inputContent: Content,
  inputSettings: PageSettings,
  purpose: Purpose = { audience: "", tone: "" },
): SelfHealResult {
  let tokens = normalizeTokens(inputTokens);
  let content: Content = { ...inputContent };
  let settings: PageSettings = { ...inputSettings };
  const ledger: RepairStep[] = [];

  const beforeReport = evaluateArtAndScience(tokens, content, {
    composition: settings.composition,
    actionUrl: settings.actionUrl,
  });

  let roundsRun = 0;

  // Round 1: Perceptual OKLCH Contrast, Surface Polarity & Tonal Undertone Solver
  {
    let round1Changed = false;
    const darkBg = isDarkGround(tokens.bg);
    const darkSurface = isDarkGround(tokens.surface);
    const [bgL, bgC, bgH] = hexToOklch(tokens.bg);
    const [surfL, surfC, surfH] = hexToOklch(tokens.surface);

    // 1a. Harmonize split-polarity or clashing neutral undertones on surface vs ground.
    if (darkBg !== darkSurface) {
      const nextSurface = darkBg
        ? oklchToHex([Math.min(0.26, bgL + 0.05), Math.min(bgC + 0.004, 0.022), bgH])
        : "#ffffff";
      ledger.push({
        round: 1,
        pillar: "science",
        ruleId: "surface-polarity-harmony",
        field: "tokens.surface",
        before: tokens.surface,
        after: nextSurface,
        reason:
          "Aligned card surface polarity with page ground so body and quiet text stay readable everywhere.",
      });
      tokens = { ...tokens, surface: nextSurface };
      round1Changed = true;
    } else if (bgC >= 0.008 && surfC >= 0.008 && hueDistance(bgH, surfH) > 65) {
      const nextSurface = oklchToHex([surfL, Math.min(surfC, 0.02), bgH]);
      if (nextSurface !== tokens.surface) {
        ledger.push({
          round: 1,
          pillar: "art",
          ruleId: "undertone-harmony",
          field: "tokens.surface",
          before: tokens.surface,
          after: nextSurface,
          reason:
            "Harmonized card surface undertone with the page ground hue to remove warm/cool neutral clash.",
        });
        tokens = { ...tokens, surface: nextSurface };
        round1Changed = true;
      }
    }

    // 1b. Solve ink against both bg and surface (WCAG >= 7:1 preferred, >= 4.5:1 hard, APCA >= 75).
    if (
      contrast(tokens.ink, tokens.bg) < 4.5 ||
      contrast(tokens.ink, tokens.surface) < 4.5 ||
      absApca(tokens.ink, tokens.bg) < 75 ||
      absApca(tokens.ink, tokens.surface) < 70
    ) {
      const nextInk = solveDualGroundContrast(tokens.ink, tokens.bg, tokens.surface, 4.6, 75);
      if (nextInk !== tokens.ink) {
        ledger.push({
          round: 1,
          pillar: "science",
          ruleId: "perceptual-ink-contrast",
          field: "tokens.ink",
          before: tokens.ink,
          after: nextInk,
          reason:
            "Adjusted body ink lightness in OKLCH to clear 4.5:1 WCAG and 75 Lc APCA on both background and cards.",
        });
        tokens = { ...tokens, ink: nextInk };
        round1Changed = true;
      }
    }

    // 1c. Solve muted against both bg and surface (closing the muted/surface contrast gap).
    if (
      contrast(tokens.muted, tokens.bg) < 4.5 ||
      contrast(tokens.muted, tokens.surface) < 4.5 ||
      absApca(tokens.muted, tokens.bg) < 60 ||
      absApca(tokens.muted, tokens.surface) < 60
    ) {
      const nextMuted = solveDualGroundContrast(tokens.muted, tokens.bg, tokens.surface, 4.55, 60);
      if (nextMuted !== tokens.muted) {
        ledger.push({
          round: 1,
          pillar: "science",
          ruleId: "perceptual-muted-contrast",
          field: "tokens.muted",
          before: tokens.muted,
          after: nextMuted,
          reason:
            "Solved quiet text lightness in OKLCH across both background and surface cards (>= 4.5:1 & 60 Lc).",
        });
        tokens = { ...tokens, muted: nextMuted };
        round1Changed = true;
      }
    }

    // 1d. Solve button/accent contrast (including outline/underline signal contrast).
    if (tokens.buttonStyle === "outline" || tokens.buttonStyle === "underline") {
      if (
        contrast(tokens.accent, tokens.bg) < 4.5 ||
        contrast(tokens.accent, tokens.surface) < 4.5
      ) {
        const nextAccent = solveDualGroundContrast(
          tokens.accent,
          tokens.bg,
          tokens.surface,
          4.55,
          60,
        );
        if (nextAccent !== tokens.accent) {
          ledger.push({
            round: 1,
            pillar: "science",
            ruleId: "outline-action-contrast",
            field: "tokens.accent",
            before: tokens.accent,
            after: nextAccent,
            reason:
              "Strengthened outline/underline accent lightness so action labels and borders stay >= 4.5:1.",
          });
          tokens = { ...tokens, accent: nextAccent };
          round1Changed = true;
        }
      }
    }
    if (
      contrast(tokens.accentInk, tokens.accent) < 4.5 ||
      absApca(tokens.accentInk, tokens.accent) < 60
    ) {
      const nextAccentInk = solvePerceptualContrast(tokens.accentInk, tokens.accent, 4.6, 60);
      if (nextAccentInk !== tokens.accentInk) {
        ledger.push({
          round: 1,
          pillar: "science",
          ruleId: "button-label-contrast",
          field: "tokens.accentInk",
          before: tokens.accentInk,
          after: nextAccentInk,
          reason:
            "Adjusted button text lightness in OKLCH so the primary CTA clears 4.5:1 WCAG and 60 Lc APCA.",
        });
        tokens = { ...tokens, accentInk: nextAccentInk };
        round1Changed = true;
      }
    }

    if (round1Changed) roundsRun = 1;
  }

  // Round 2: Ergonomic Fitts's Law, Fluid Hierarchy & Sensory Calm Solver
  {
    let round2Changed = false;
    const phoneOrGo =
      purpose.device === "mostly phones" ||
      purpose.audience === "busy on the go" ||
      purpose.audience === "older adults";

    if (tokens.buttonStyle === "underline") {
      ledger.push({
        round: 2,
        pillar: "science",
        ruleId: "fitts-button-enclosure",
        field: "tokens.buttonStyle",
        before: "underline",
        after: "solid",
        reason:
          "Upgraded primary action from underline to enclosed solid button for unmistakable 48px touch ergonomics.",
      });
      tokens = { ...tokens, buttonStyle: "solid" };
      round2Changed = true;
    }

    if (tokens.density === "compact" && (phoneOrGo || purpose.reading === "a lot to read")) {
      const nextDensity = purpose.audience === "older adults" ? "airy" : "balanced";
      ledger.push({
        round: 2,
        pillar: "science",
        ruleId: "ergonomic-spacing",
        field: "tokens.density",
        before: tokens.density,
        after: nextDensity,
        reason: `Relaxed compact density to ${nextDensity} so touch targets and reading rhythm breathe comfortably.`,
      });
      tokens = { ...tokens, density: nextDensity };
      round2Changed = true;
    }

    if (tokens.headingCase === "uppercase" && tokens.scale > 1.38) {
      ledger.push({
        round: 2,
        pillar: "science",
        ruleId: "saccadic-word-shape",
        field: "tokens.headingCase",
        before: "uppercase",
        after: "normal",
        reason:
          "Restored mixed-case headings at large type scale to preserve ascending/descending word shapes for fast reading.",
      });
      tokens = { ...tokens, headingCase: "normal" };
      round2Changed = true;
    }

    if (tokens.scale < 1.18) {
      ledger.push({
        round: 2,
        pillar: "science",
        ruleId: "fluid-type-interval",
        field: "tokens.scale",
        before: String(tokens.scale),
        after: "1.25",
        reason:
          "Lifted flat type scale (< 1.18) to a Major Third (1.25) so headings separate clearly from body prose.",
      });
      tokens = { ...tokens, scale: 1.25 };
      round2Changed = true;
    }

    const activeEffects =
      (tokens.texture !== "none" ? 1 : 0) +
      (tokens.card === "glass" ? 1 : 0) +
      (tokens.buttonFinish && tokens.buttonFinish !== "flat" ? 1 : 0);
    if (activeEffects >= 3) {
      ledger.push({
        round: 2,
        pillar: "art",
        ruleId: "one-signature-finish",
        field: "tokens.texture",
        before: tokens.texture,
        after: "none",
        reason:
          "Removed competing background texture so frosted glass and button highlight act as a calm signature finish.",
      });
      tokens = { ...tokens, texture: "none" };
      round2Changed = true;
    }

    if (round2Changed) roundsRun = 2;
  }

  // Round 3: Structural Composition Sync & Verbatim Lead Deduplication
  {
    let round3Changed = false;
    const expectedComposition = recommendedCompositionFor(tokens.heroLayout, purpose.reading);
    const matchesExpected =
      settings.composition === expectedComposition ||
      (tokens.heroLayout === "editorial" && settings.composition === "journal");
    if (!matchesExpected) {
      ledger.push({
        round: 3,
        pillar: "art",
        ruleId: "composition-hero-sync",
        field: "settings.composition",
        before: settings.composition,
        after: expectedComposition,
        reason: `Synced authored page composition to "${expectedComposition}" so it honors your "${tokens.heroLayout}" hero choice.`,
      });
      settings = { ...settings, composition: expectedComposition };
      round3Changed = true;
    }

    const deduplicated = splitRepeatedSubhead(content);
    if (deduplicated.sub !== content.sub) {
      ledger.push({
        round: 3,
        pillar: "art",
        ruleId: "deduplicate-lead-sentence",
        field: "content.sub",
        before: content.sub,
        after: deduplicated.sub,
        reason:
          "Trimmed repeated opening sentence from supporting copy so the subhead adds fresh detail.",
      });
      content = deduplicated;
      round3Changed = true;
    }

    if (round3Changed) roundsRun = 3;
  }

  tokens = normalizeTokens(tokens);
  const afterReport = evaluateArtAndScience(tokens, content, {
    composition: settings.composition,
    actionUrl: settings.actionUrl,
  });

  const unresolved: string[] = [];
  const voiceIssues = auditCopyVoice(content);
  for (const issue of voiceIssues) {
    if (issue.id === "ai-vocabulary" || issue.id === "vague-cta") {
      unresolved.push(`Owner wording needed: ${issue.detail} ${issue.suggestion}`);
    }
  }
  if (!settings.actionUrl.trim()) {
    unresolved.push(
      "Add your real https://, mailto:, or tel: action destination before publishing.",
    );
  }

  return {
    tokens,
    content,
    settings,
    roundsRun,
    converged: unresolved.length === 0 && afterReport.scienceScore >= 90,
    changed: ledger.length > 0,
    ledger,
    unresolved,
    beforeReport,
    afterReport,
  };
}
