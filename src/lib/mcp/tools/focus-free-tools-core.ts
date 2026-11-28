// Pure, deterministic logic behind Focus's free MCP tools (no AI, no network, no
// database). Tool handlers call these after the sign-in check, and tests call them
// directly without the MCP runtime.
import { contrast, normalizeTokens, type Content, type Tokens } from "@/lib/design";
import { apcaContrast, compileColorScale } from "@/lib/oklch-scale";
import { DEFAULT_PAGE_SETTINGS, type PageSettings } from "@/lib/page-settings";
import { hexToOklch, oklchToHex } from "@/lib/skins";
import {
  healVibeDesign,
  solvePerceptualContrast,
  synthesizePolarityTwin,
} from "@/lib/ui-self-healer";
import { auditAndRescueVibeCode } from "@/lib/vibe-code-rescue";
import { generateAstroKitFiles, validateAstroKitFiles } from "@/lib/vibe-astro-kit";
import {
  generateComponentKitFiles,
  validateComponentKitFiles,
  type ComponentKitFiles,
} from "@/lib/vibe-component-kit";
import {
  compileOklchPaletteInput,
  generateStarterKitInput,
  healVibeCodeInput,
  type CompileOklchPaletteInput,
  type GenerateStarterKitInput,
  type HealVibeCodeInput,
  type StarterFramework,
} from "./focus-free-tools-schemas";

// ---------------------------------------------------------------------------
// heal_vibe_code
// ---------------------------------------------------------------------------

export type HealReviewItem = {
  source: "ast" | "audit";
  rule: string;
  line: number;
  column?: number;
  problem: string;
  fix?: string;
};

export type HealVibeCodeResult = {
  filename: string | null;
  healed_code: string;
  changed: boolean;
  score_before: number;
  score_after: number;
  fixes: string[];
  element_fixes: { rule: string; line: number; column: number; what_changed: string }[];
  review: HealReviewItem[];
  ast_parsed: boolean | null;
  ast_error: string | null;
  tokens_css_filename: string;
  tokens_css: string;
};

export function healVibeCodeCore(input: HealVibeCodeInput): HealVibeCodeResult {
  const { code, filename } = healVibeCodeInput.parse(input);
  const report = auditAndRescueVibeCode(code);
  const astChanges = report.astChanges ?? [];
  const review: HealReviewItem[] = [
    ...astChanges
      .filter((c) => c.kind === "review")
      .map((c) => ({
        source: "ast" as const,
        rule: c.ruleId,
        line: c.line,
        column: c.column,
        problem: c.description,
      })),
    ...report.remainingFindings.map((f) => ({
      source: "audit" as const,
      rule: f.ruleId,
      line: f.line,
      problem: `${f.title}. ${f.measured}`,
      fix: f.fix,
    })),
  ];
  return {
    filename: filename ?? null,
    healed_code: report.healedCode,
    changed: report.healedCode !== code,
    score_before: report.beforeScore,
    score_after: report.afterScore,
    fixes: [...report.appliedFixes],
    element_fixes: astChanges
      .filter((c) => c.kind === "fix")
      .map((c) => ({
        rule: c.ruleId,
        line: c.line,
        column: c.column,
        what_changed: c.description,
      })),
    review,
    ast_parsed: report.astParsed ?? null,
    ast_error: report.astError ?? null,
    tokens_css_filename: "focus-vibe-tokens.css",
    tokens_css: report.companionTokensCss,
  };
}

// ---------------------------------------------------------------------------
// Shared: seed tokens from three or four hex colors
// ---------------------------------------------------------------------------

const PALETTE_CONTENT: Content = {
  brand: "Focus palette",
  headline: "Clear headline",
  sub: "Specific supporting detail.",
  cta: "Continue",
  features: [],
  quote: "",
};

function isDark(hex: string): boolean {
  return contrast("#ffffff", hex) >= contrast("#000000", hex);
}

/** Builds a full Tokens object from the person's three (or four) chosen colors. */
export function seedTokensFromColors(colors: {
  ink: string;
  background: string;
  accent: string;
  surface?: string | undefined;
}): Tokens {
  const [bgL, bgC, bgH] = hexToOklch(colors.background);
  const [inkL, inkC, inkH] = hexToOklch(colors.ink);
  const surface =
    colors.surface ??
    (isDark(colors.background)
      ? oklchToHex([Math.min(0.32, bgL + 0.05), Math.min(bgC + 0.004, 0.03), bgH])
      : "#ffffff");
  // Quiet text starts 35% of the way from ink toward the background; the healer then
  // solves it to >= 4.5:1 and 60 Lc on both background and cards.
  const muted = oklchToHex([inkL + (bgL - inkL) * 0.35, Math.min(inkC, 0.03), inkH]);
  const accentInk =
    contrast("#ffffff", colors.accent) >= contrast("#111111", colors.accent)
      ? "#ffffff"
      : "#111111";
  return normalizeTokens({
    bg: colors.background,
    surface,
    ink: colors.ink,
    muted,
    accent: colors.accent,
    accentInk,
    radius: 12,
  });
}

// ---------------------------------------------------------------------------
// compile_oklch_palette
// ---------------------------------------------------------------------------

const COLOR_FIELDS = ["bg", "surface", "ink", "muted", "accent", "accentInk"] as const;

export type PaletteColors = {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
};

export type ContrastCheck = {
  pair: string;
  foreground: string;
  background: string;
  wcag: number;
  apca_lc: number;
  passes_wcag_aa: boolean;
};

export type PaletteMode = {
  polarity: "light" | "dark";
  colors: PaletteColors;
  /** Accent solved for use as link text directly on the background. */
  accent_text: string;
  neutral_scale: string[];
  accent_scale: string[];
  contrast: ContrastCheck[];
};

export type CompileOklchPaletteResult = {
  input: { ink: string; background: string; accent: string; surface: string | null };
  repaired: PaletteMode;
  twin: PaletteMode;
  light: PaletteMode;
  dark: PaletteMode;
  receipt: { field: string; before: string; after: string; reason: string }[];
  all_pass: boolean;
  tokens_css: string;
};

function pickColors(t: Tokens): PaletteColors {
  return {
    bg: t.bg,
    surface: t.surface,
    ink: t.ink,
    muted: t.muted,
    accent: t.accent,
    accentInk: t.accentInk,
  };
}

/** Conservative 2-decimal floor so 4.499 is never shown as a 4.5 pass. */
const floor2 = (n: number) => Math.floor(n * 100) / 100;

function check(pair: string, fg: string, bg: string): ContrastCheck {
  const ratio = contrast(fg, bg);
  return {
    pair,
    foreground: fg,
    background: bg,
    wcag: floor2(ratio),
    apca_lc: apcaContrast(fg, bg),
    passes_wcag_aa: ratio >= 4.5,
  };
}

function describeMode(t: Tokens): PaletteMode {
  const scale = compileColorScale(t);
  const accentText = solvePerceptualContrast(t.accent, t.bg, 4.5, 60);
  return {
    polarity: scale.polarity,
    colors: pickColors(t),
    accent_text: accentText,
    neutral_scale: [...scale.neutral],
    accent_scale: [...scale.accent],
    contrast: [
      check("Text on background", t.ink, t.bg),
      check("Text on cards", t.ink, t.surface),
      check("Quiet text on background", t.muted, t.bg),
      check("Quiet text on cards", t.muted, t.surface),
      check("Button text on accent", t.accentInk, t.accent),
      check("Link text on background", accentText, t.bg),
    ],
  };
}

function modeCss(selector: string, m: PaletteMode): string {
  const c = m.colors;
  return `${selector} {
  --focus-bg: ${c.bg};
  --focus-surface: ${c.surface};
  --focus-ink: ${c.ink};
  --focus-muted: ${c.muted};
  --focus-accent: ${c.accent};
  --focus-on-accent: ${c.accentInk};
  --focus-link: ${m.accent_text};
${m.neutral_scale.map((v, i) => `  --focus-neutral-${i + 1}: ${v};`).join("\n")}
${m.accent_scale.map((v, i) => `  --focus-accent-${i + 1}: ${v};`).join("\n")}
}`;
}

export function compileOklchPaletteCore(
  input: CompileOklchPaletteInput,
  settings: PageSettings = DEFAULT_PAGE_SETTINGS,
): CompileOklchPaletteResult {
  const parsed = compileOklchPaletteInput.parse(input);
  const seed = seedTokensFromColors(parsed);
  const healed = healVibeDesign(seed, PALETTE_CONTENT, settings);
  const repairedTokens = healed.tokens;
  const twinTokens = synthesizePolarityTwin(repairedTokens);
  const repaired = describeMode(repairedTokens);
  const twin = describeMode(twinTokens);
  const light = repaired.polarity === "light" ? repaired : twin;
  const dark = repaired.polarity === "light" ? twin : repaired;
  const colorFields = new Set<string>(COLOR_FIELDS.map((f) => `tokens.${f}`));
  const receipt = healed.ledger
    .filter((step) => colorFields.has(step.field))
    .map((step) => ({
      field: step.field.replace(/^tokens\./, ""),
      before: step.before,
      after: step.after,
      reason: step.reason,
    }));
  // The link-text pair is advisory; the hard floor covers the five token pairs.
  const all_pass = [...repaired.contrast, ...twin.contrast]
    .filter((c) => c.pair !== "Link text on background")
    .every((c) => c.passes_wcag_aa);
  return {
    input: {
      ink: parsed.ink,
      background: parsed.background,
      accent: parsed.accent,
      surface: parsed.surface ?? null,
    },
    repaired,
    twin,
    light,
    dark,
    receipt,
    all_pass,
    tokens_css: `/* Focus OKLCH palette (light + dark twin) */\n${modeCss(":root", light)}\n\n@media (prefers-color-scheme: dark) {\n${modeCss(
      ":root",
      dark,
    )
      .split("\n")
      .map((l) => `  ${l}`)
      .join("\n")}\n}\n`,
  };
}

// ---------------------------------------------------------------------------
// generate_starter_kit
// ---------------------------------------------------------------------------

type StarterKitSpec = {
  label: string;
  generate: (tokens: Tokens, content: Content, settings: PageSettings) => ComponentKitFiles;
  validate: (files: ComponentKitFiles) => string[];
  tokensCssPath: string;
  designLockPath: string;
  rulesPath: string;
};

/** One entry per framework; adding Astro is a new entry plus one enum value. */
export const STARTER_KITS: Record<StarterFramework, StarterKitSpec> = {
  react: {
    label: "React 19 + TypeScript + Vite + Tailwind v4",
    generate: generateComponentKitFiles,
    validate: validateComponentKitFiles,
    tokensCssPath: "src/styles/tokens.css",
    designLockPath: "DESIGN-LOCK.json",
    rulesPath: "CLAUDE.md",
  },
  astro: {
    label: "Astro 5 + Tailwind v4 (zero client JS by default)",
    generate: generateAstroKitFiles,
    validate: validateAstroKitFiles,
    tokensCssPath: "src/styles/tokens.css",
    designLockPath: "DESIGN-LOCK.json",
    rulesPath: "CLAUDE.md",
  },
};

export type GenerateStarterKitResult = {
  framework: StarterFramework;
  stack: string;
  files: { path: string; characters: number }[];
  design_lock_json: string;
  claude_md: string;
  tokens_css_path: string;
  tokens_css: string;
  validation_errors: string[];
};

export function generateStarterKitCore(input: GenerateStarterKitInput): GenerateStarterKitResult {
  const parsed = generateStarterKitInput.parse(input);
  const kit = STARTER_KITS[parsed.framework];
  const tokens = seedTokensFromColors(parsed);
  const brand = parsed.brand?.trim() || "Untitled project";
  const content: Content = {
    brand,
    headline: parsed.headline?.trim() || brand,
    sub: "",
    cta: "",
    features: [],
    quote: "",
  };
  const files = kit.generate(tokens, content, DEFAULT_PAGE_SETTINGS);
  return {
    framework: parsed.framework,
    stack: kit.label,
    files: Object.entries(files).map(([path, body]) => ({ path, characters: body.length })),
    design_lock_json: files[kit.designLockPath] ?? "",
    claude_md: files[kit.rulesPath] ?? "",
    tokens_css_path: kit.tokensCssPath,
    tokens_css: files[kit.tokensCssPath] ?? "",
    validation_errors: kit.validate(files),
  };
}
