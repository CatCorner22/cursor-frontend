// Deterministic Vibe-Code Surgeon: diagnoses and repairs the 12 most common
// Tailwind / JSX / HTML UI & UX defects emitted by AI vibe-coding tools
// (unprompted indigo-violet gradients, stripped focus rings, <44px tap targets,
// low-contrast gray-400 text, concentric radius pinch, unguarded motion, emoji icons).
import { normalizeTokens, type Tokens } from "./design";
import { compileColorScale } from "./oklch-scale";
import { healVibeDesign, synthesizePolarityTwin } from "./ui-self-healer";
import { DEFAULT_PAGE_SETTINGS } from "./page-settings";
import { applyJsxCodemods, type JsxCodemodChange } from "./vibe-jsx-codemods";

export const MAX_VIBE_SOURCE_LENGTH = 200_000;

export type VibeFinding = {
  ruleId: string;
  pillar: "science" | "art";
  severity: "high" | "medium";
  line: number;
  title: string;
  measured: string;
  fix: string;
  autoFixed: boolean;
};

export type VibeRescueReport = {
  beforeScore: number;
  afterScore: number;
  findings: VibeFinding[];
  remainingFindings: VibeFinding[];
  appliedFixes: string[];
  healedCode: string;
  companionTokensCss: string;
  /** AST codemod fixes and review items (present when the input looked like JSX / TSX). */
  astChanges?: JsxCodemodChange[];
  /** Whether @babel/parser accepted the input; false means the regex-only path was used. */
  astParsed?: boolean;
  /** Parse error message when the AST path was attempted but the input could not be parsed. */
  astError?: string;
};

/** Cheap sniff: only JSX / TSX-looking input goes through the Babel AST codemods. */
export function looksLikeJsx(source: string): boolean {
  return source.includes("<") && (source.includes("/>") || source.includes("className="));
}

export const SAMPLE_VIBE_SLOP_SNIPPET = `export function VibeHeroCard() {
  return (
    <section className="rounded-3xl p-6 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 z-[9999]">
      <div className="rounded-3xl bg-slate-900 p-6 border border-slate-500">
        <span className="inline-block text-xs text-emerald-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
          ✨ Next-Generation AI Workflow
        </span>
        <h1 className="mt-3 text-3xl font-bold text-white">
          🚀 Supercharge your seamless paradigm today
        </h1>
        <p className="mt-3 text-center text-gray-400 text-sm">
          Unlock cutting-edge synergy across every team workflow with a revolutionary platform designed to elevate productivity everywhere you work without friction or delay in your daily operations.
        </p>
        <div className="mt-5 flex gap-3">
          <button className="px-3 py-1 h-7 text-xs bg-indigo-500 text-white rounded-lg outline-none transition-all animate-pulse">
            🔥 Get Started
          </button>
          <div onClick={() => {}} className="px-3 py-1 text-xs text-cyan-400 cursor-pointer">
            Learn more
          </div>
        </div>
      </div>
    </section>
  );
}`;

const SLOP_COPY_RE =
  /\b(seamless|seamlessly|elevate|unleash|supercharge|next-generation|revolutionary|cutting-edge|game-changing|synergy|paradigm|delve)\b/gi;

const CHROMATIC_HUE_FAMILIES = [
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
] as const;

function lineAtIndex(source: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i++) {
    if (source.charCodeAt(i) === 10) line++;
  }
  return line;
}

/**
 * Pure static detector over JSX / TSX / HTML + Tailwind classes.
 * Never evaluates or executes supplied code.
 */
export function detectVibeDefects(source: string): VibeFinding[] {
  const text = String(source ?? "").slice(0, MAX_VIBE_SOURCE_LENGTH);
  const findings: VibeFinding[] = [];

  // 1. Unprompted indigo/purple/violet gradient or primary default
  const indigoMatch =
    /\b(?:from|via|to|bg|text|border|ring)-(?:indigo|purple|violet)-(?:400|500|600|700)\b/.exec(
      text,
    );
  if (indigoMatch) {
    findings.push({
      ruleId: "vibe-indigo-violet-default",
      pillar: "art",
      severity: "medium",
      line: lineAtIndex(text, indigoMatch.index),
      title: "Unprompted indigo/purple AI palette tell",
      measured: `Found "${indigoMatch[0]}" default LLM color utility.`,
      fix: "Bind primary actions and surfaces to intentional OKLCH brand tokens instead of default indigo/purple.",
      autoFixed: true,
    });
  }

  // 2. Low-contrast gray-400 / white-40 muted copy
  const lowContrastMatch =
    /\btext-(?:gray-400|slate-400|zinc-400|neutral-400|slate-500|white\/40|white\/50)\b/.exec(text);
  if (lowContrastMatch) {
    findings.push({
      ruleId: "vibe-low-contrast-muted",
      pillar: "science",
      severity: "high",
      line: lineAtIndex(text, lowContrastMatch.index),
      title: "Sub-threshold muted text contrast",
      measured: `"${lowContrastMatch[0]}" routinely drops below 4.5:1 WCAG and 60 Lc APCA on tinted or mid surfaces.`,
      fix: "Use a solved perceptual muted token (--focus-muted) verified >= 4.5:1 and >= 60 Lc.",
      autoFixed: true,
    });
  }

  // 3. Stripped focus ring without focus-visible replacement
  const classBlocks = [...text.matchAll(/\bclass(?:Name)?=(["'])([\s\S]*?)\1/g)];
  for (const match of classBlocks) {
    const classes = match[2] ?? "";
    if (
      /\b(?:focus:)?outline-none\b/.test(classes) &&
      !/\bfocus-visible:(?:ring|outline)/.test(classes)
    ) {
      findings.push({
        ruleId: "vibe-focus-ring-stripped",
        pillar: "science",
        severity: "high",
        line: lineAtIndex(text, match.index ?? 0),
        title: "Keyboard focus ring removed without replacement",
        measured: 'Found "outline-none" with no focus-visible ring or outline.',
        fix: "Replace bare outline-none with focus-visible:outline-2 focus-visible:outline-offset-2.",
        autoFixed: true,
      });
      break;
    }
  }

  // 4. Undersized interactive tap target (< 44px)
  const smallTargetMatch =
    /<(button|a)\b[^>]*\bclass(?:Name)?=(["'])([^"']*\b(?:h-[5678]|py-0\.5|py-1)\b(?![^"']*\bmin-h-1[12]\b)[^"']*)\2/i.exec(
      text,
    );
  if (smallTargetMatch) {
    findings.push({
      ruleId: "vibe-undersized-tap-target",
      pillar: "science",
      severity: "high",
      line: lineAtIndex(text, smallTargetMatch.index),
      title: "Interactive tap target below 44px Fitts's Law floor",
      measured: `<${smallTargetMatch[1]}> uses compact height/padding without min-h-11 (44px).`,
      fix: "Enforce min-h-11 px-4 and tactile press feedback on interactive controls.",
      autoFixed: true,
    });
  }

  // 5. Concentric nested border-radius pinch
  const outerRounded =
    /\bclass(?:Name)?=(["'])[^"']*\b(rounded-(?:2xl|3xl))\b[^"']*\bp-[4-9]\b[^"']*\1[\s\S]{1,420}?\bclass(?:Name)?=(["'])[^"']*\b\2\b/.exec(
      text,
    );
  if (outerRounded) {
    findings.push({
      ruleId: "vibe-nested-radius-pinch",
      pillar: "art",
      severity: "medium",
      line: lineAtIndex(text, outerRounded.index),
      title: "Non-concentric nested corner radius",
      measured: `Outer padded container and inner child both use "${outerRounded[2]}", pinching corner optical weight.`,
      fix: "Step inner radius down (r_inner = max(0, r_outer - padding)), e.g. rounded-3xl -> rounded-xl.",
      autoFixed: true,
    });
  }

  // 6. Unguarded transition-all or continuous animation without motion-reduce
  for (const match of classBlocks) {
    const classes = match[2] ?? "";
    if (
      /\b(?:transition-all|animate-(?:bounce|ping|pulse|spin))\b/.test(classes) &&
      !/\bmotion-reduce:/.test(classes)
    ) {
      findings.push({
        ruleId: "vibe-unguarded-motion",
        pillar: "science",
        severity: "medium",
        line: lineAtIndex(text, match.index ?? 0),
        title: "Layout-thrashing or unguarded motion utility",
        measured:
          "Uses transition-all or continuous animate-* without a motion-reduce:* accessibility guard.",
        fix: "Constrain transitions to compositor/color properties and add motion-reduce:transition-none / motion-reduce:animate-none.",
        autoFixed: true,
      });
      break;
    }
  }

  // 7. Non-semantic <div onClick> / <span onClick>
  const divClick = /<(div|span)\b[^>]*\bonClick=/i.exec(text);
  if (divClick && !/\brole=(["'])button\1/.test(divClick[0])) {
    findings.push({
      ruleId: "vibe-div-click-handler",
      pillar: "science",
      severity: "high",
      line: lineAtIndex(text, divClick.index),
      title: "Non-semantic clickable <div>/<span>",
      measured: `<${divClick[1]} onClick=...> cannot be reached or activated with Tab, Enter, or Space.`,
      fix: 'Convert clickable containers to a native <button type="button"> or semantic <a href=...>.',
      autoFixed: false,
    });
  }

  // 8. Emoji used as structural UI icon inside headings, badges, or buttons
  const emojiTag =
    /<(h[1-4]|button|a|span)\b[^>]*>([^<]*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}][^<]*)</iu.exec(
      text,
    );
  if (emojiTag) {
    findings.push({
      ruleId: "vibe-emoji-structural-icon",
      pillar: "art",
      severity: "medium",
      line: lineAtIndex(text, emojiTag.index),
      title: "Emoji used as structural UI icon",
      measured: `Found decorative emoji inside <${emojiTag[1]}> ("${emojiTag[2]?.trim().slice(0, 36)}").`,
      fix: "Remove decorative emojis from headings/buttons or use crisp 1.7px stroke SVG icons.",
      autoFixed: true,
    });
  }

  // 9. Centered multi-sentence reading prose
  const centeredPara =
    /<p\b[^>]*\bclass(?:Name)?=(["'])[^"']*\btext-center\b[^"']*\1[^>]*>([\s\S]*?)<\/p>/i.exec(
      text,
    );
  if (centeredPara) {
    const inner = (centeredPara[2] ?? "").replace(/\s+/g, " ").trim();
    if (inner.length >= 135) {
      findings.push({
        ruleId: "vibe-centered-long-prose",
        pillar: "science",
        severity: "medium",
        line: lineAtIndex(text, centeredPara.index),
        title: "Long reading passage centered without left return-sweep",
        measured: `${inner.length}-character paragraph uses text-center, forcing ragged eye-tracking sweeps.`,
        fix: "Left-align body prose longer than two lines and cap measure at 65ch.",
        autoFixed: true,
      });
    }
  }

  // 10. Chromatic color sprawl (> 3 competing hue families)
  const usedHues = CHROMATIC_HUE_FAMILIES.filter((hue) =>
    new RegExp(`\\b(?:bg|text|border|from|via|to)-${hue}-\\d{2,3}\\b`).test(text),
  );
  if (usedHues.length >= 4) {
    findings.push({
      ruleId: "vibe-color-sprawl",
      pillar: "art",
      severity: "medium",
      line: 1,
      title: "Chromatic sprawl breaks 60-30-10 visual hierarchy",
      measured: `${usedHues.length} distinct Tailwind color families compete (${usedHues.join(", ")}).`,
      fix: "Consolidate onto one neutral OKLCH scale plus one primary accent (and optional quiet accent-2).",
      autoFixed: true,
    });
  }

  // 11. Arbitrary z-index escalation
  const zHack = /\bz-\[\d{3,}\]/.exec(text);
  if (zHack) {
    findings.push({
      ruleId: "vibe-arbitrary-z-index",
      pillar: "science",
      severity: "medium",
      line: lineAtIndex(text, zHack.index),
      title: "Arbitrary z-index escalation",
      measured: `Found "${zHack[0]}" stacking-context hack.`,
      fix: "Use a bounded elevation scale (z-10, z-20, z-50) or isolate stacking contexts cleanly.",
      autoFixed: true,
    });
  }

  // 12. Stock AI marketing clichés in visible text nodes
  const textNodes = [...text.matchAll(/>([^<>{]+)</g)].map((m) => m[1] ?? "").join(" ");
  const slopHits = [
    ...new Set([...textNodes.matchAll(SLOP_COPY_RE)].map((m) => (m[1] ?? "").toLowerCase())),
  ];
  if (slopHits.length > 0) {
    findings.push({
      ruleId: "vibe-ai-slop-copy",
      pillar: "art",
      severity: "medium",
      line: 1,
      title: "Generic AI marketing copy tell",
      measured: `Found stock filler vocabulary: ${slopHits.join(", ")}.`,
      fix: "Replace generic claims with concrete nouns, numbers, and plain outcomes in your own words.",
      autoFixed: false,
    });
  }

  return findings;
}

function scoreFindings(findings: readonly VibeFinding[]): number {
  const penalty = findings.reduce((sum, item) => sum + (item.severity === "high" ? 13 : 8), 0);
  return Math.max(8, Math.min(100, 100 - penalty));
}

export function buildCompanionVibeTokensCss(seedTokens?: Tokens): string {
  const base = healVibeDesign(
    normalizeTokens(
      seedTokens ?? {
        bg: "#f6faf9",
        surface: "#ffffff",
        ink: "#14211e",
        muted: "#475854",
        accent: "#326449",
        accentInk: "#ffffff",
        radius: 12,
      },
    ),
    {
      brand: "Studio",
      headline: "Clear headline",
      sub: "Specific supporting detail.",
      cta: "Continue",
      features: [],
      quote: "",
    },
    DEFAULT_PAGE_SETTINGS,
  ).tokens;

  const light = base;
  const dark = synthesizePolarityTwin(light);
  const lightScale = compileColorScale(light);
  const darkScale = compileColorScale(dark);

  const primaryLight = lightScale.polarity === "light" ? light : dark;
  const primaryDark = lightScale.polarity === "light" ? dark : light;
  const ls = lightScale.polarity === "light" ? lightScale : darkScale;
  const ds = lightScale.polarity === "light" ? darkScale : lightScale;

  return `/* Focus Perceptual OKLCH Vibe-Lock Tokens (Light + Dark Twin) */
:root {
  color-scheme: light dark;
  --focus-bg: ${primaryLight.bg};
  --focus-surface: ${primaryLight.surface};
  --focus-ink: ${primaryLight.ink};
  --focus-muted: ${primaryLight.muted};
  --focus-accent: ${primaryLight.accent};
  --focus-on-accent: ${primaryLight.accentInk};
  --focus-accent-hover: ${ls.accentHover};
  --focus-border-subtle: ${ls.borderSubtle};
  --focus-border-control: ${ls.borderControl};
  --focus-shadow-card: ${ls.elevationCard};
  --focus-radius-outer: ${primaryLight.radius}px;
  --focus-radius-inner: ${Math.max(0, primaryLight.radius - 6)}px;
}

@media (prefers-color-scheme: dark) {
  :root {
    --focus-bg: ${primaryDark.bg};
    --focus-surface: ${primaryDark.surface};
    --focus-ink: ${primaryDark.ink};
    --focus-muted: ${primaryDark.muted};
    --focus-accent: ${primaryDark.accent};
    --focus-on-accent: ${primaryDark.accentInk};
    --focus-accent-hover: ${ds.accentHover};
    --focus-border-subtle: ${ds.borderSubtle};
    --focus-border-control: ${ds.borderControl};
    --focus-shadow-card: ${ds.elevationCard};
  }
}
`;
}

/**
 * Audits vibe-coded JSX / HTML / Tailwind markup and deterministically rewrites
 * mechanical perceptual, accessibility, geometric, and motion defects.
 */
export function auditAndRescueVibeCode(source: string, seedTokens?: Tokens): VibeRescueReport {
  const original = String(source ?? "").slice(0, MAX_VIBE_SOURCE_LENGTH);
  const findings = detectVibeDefects(original);
  const beforeScore = scoreFindings(findings);
  const appliedFixes: string[] = [];
  let healed = original;

  // 0. Real AST codemods first (clickable <div>/<span> -> <button type="button">,
  //    bare <button> -> type="button"). The regex path below only *flags* clickable
  //    containers (vibe-div-click-handler is report-only) and never injects button
  //    types, so no regex repair overlaps these edits and nothing is double-applied.
  //    When Babel cannot parse the input, the regex-only path runs exactly as before.
  const ast = looksLikeJsx(original) ? applyJsxCodemods(original) : null;
  let astConvertedClickable = false;
  if (ast?.parsed) {
    healed = ast.code;
    const fixes = ast.changes.filter((c) => c.kind === "fix");
    const converted = fixes.filter((c) => c.ruleId === "jsx-clickable-div-to-button").length;
    const typed = fixes.filter((c) => c.ruleId === "jsx-button-missing-type").length;
    if (converted > 0) {
      astConvertedClickable = true;
      appliedFixes.push(
        `Converted ${converted} clickable <div>/<span> into native <button type="button"> so ${converted === 1 ? "it works" : "they work"} with Tab, Enter, and Space.`,
      );
    }
    if (typed > 0) {
      appliedFixes.push(
        `Added type="button" to ${typed} button${typed === 1 ? "" : "s"} so ${typed === 1 ? "it never submits" : "they never submit"} a form by accident.`,
      );
    }
  }

  // 1. Replace unprompted indigo/purple/violet gradients & chromatic sprawl with semantic Focus tokens
  if (
    findings.some(
      (f) => f.ruleId === "vibe-indigo-violet-default" || f.ruleId === "vibe-color-sprawl",
    )
  ) {
    const next = healed
      .replace(
        /\bbg-gradient-to-[a-z]{1,2}\s+from-(?:indigo|purple|violet)-\d{2,3}(?:\s+via-[a-z]+-\d{2,3})?(?:\s+to-[a-z]+-\d{2,3})?\b/g,
        "bg-[var(--focus-bg)] text-[var(--focus-ink)]",
      )
      .replace(/\bbg-(?:indigo|purple|violet)-(?:500|600|700)\b/g, "bg-[var(--focus-accent)]")
      .replace(
        /\btext-(?:emerald|amber|cyan|pink|purple|indigo|violet)-(?:300|400|500)\b/g,
        "text-[var(--focus-ink)]",
      )
      .replace(
        /\bbg-(?:amber|emerald|purple|indigo|pink)-500\/10\b/g,
        "bg-[var(--focus-surface)] border border-[var(--focus-border-subtle)]",
      );
    if (next !== healed) {
      healed = next;
      appliedFixes.push(
        "Mapped unprompted indigo/purple gradient & competing rainbow accents onto perceptual --focus-* OKLCH tokens.",
      );
    }
  }

  // 2. Upgrade low-contrast muted utilities and harsh slate borders
  if (findings.some((f) => f.ruleId === "vibe-low-contrast-muted")) {
    const next = healed
      .replace(
        /\btext-(?:gray-400|slate-400|zinc-400|neutral-400|slate-500|white\/40|white\/50)\b/g,
        "text-[var(--focus-muted)]",
      )
      .replace(/\bbg-slate-900\b/g, "bg-[var(--focus-surface)]")
      .replace(/\btext-white\b/g, "text-[var(--focus-ink)]")
      .replace(/\bborder-slate-500\b/g, "border-[var(--focus-border-subtle)]");
    if (next !== healed) {
      healed = next;
      appliedFixes.push(
        "Replaced sub-threshold gray-400 / slate-500 pairs with APCA-verified --focus-muted and Step-6 hairline borders.",
      );
    }
  }

  // 3. Restore stripped keyboard focus indicators
  if (findings.some((f) => f.ruleId === "vibe-focus-ring-stripped")) {
    const next = healed.replace(
      /\b(?:focus:)?outline-none\b(?![^"']*\bfocus-visible:(?:ring|outline))/g,
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ink)]",
    );
    if (next !== healed) {
      healed = next;
      appliedFixes.push(
        "Restored WCAG 2.4.7 keyboard :focus-visible outline on interactive controls.",
      );
    }
  }

  // 4. Upgrade undersized <button> and <a> tap targets to >= 44px (min-h-11) + press physics
  if (findings.some((f) => f.ruleId === "vibe-undersized-tap-target")) {
    const next = healed.replace(
      /(<(?:button|a)\b[^>]*\bclass(?:Name)?=(["']))([^"']*)(\2)/gi,
      (full, prefix: string, _q: string, cls: string, suffix: string) => {
        if (!/\b(?:h-[5678]|py-0\.5|py-1)\b/.test(cls) || /\bmin-h-1[12]\b/.test(cls)) {
          return full;
        }
        const cleaned = cls
          .replace(/\bh-[5678]\b/g, "")
          .replace(/\bpy-(?:0\.5|1)\b/g, "py-2.5")
          .replace(/\bpx-[23]\b/g, "px-4")
          .replace(/\s+/g, " ")
          .trim();
        return `${prefix}${cleaned} min-h-11 inline-flex items-center justify-center active:scale-[0.98]${suffix}`;
      },
    );
    if (next !== healed) {
      healed = next;
      appliedFixes.push(
        "Upgraded compact button/link height to min-h-11 (44px+ Fitts's Law target) with 0.98x tactile press feedback.",
      );
    }
  }

  // 5. Fix concentric nested border-radius pinch (outer rounded-3xl -> inner rounded-xl)
  if (findings.some((f) => f.ruleId === "vibe-nested-radius-pinch")) {
    let seenOuter: "rounded-3xl" | "rounded-2xl" | null = null;
    const next = healed.replace(
      /\bclass(?:Name)?=(["'])([^"']*)(\1)/g,
      (full, quote: string, cls: string) => {
        if (!seenOuter && /\b(rounded-3xl|rounded-2xl)\b/.test(cls) && /\bp-[4-9]\b/.test(cls)) {
          seenOuter = cls.includes("rounded-3xl") ? "rounded-3xl" : "rounded-2xl";
          return full;
        }
        if (seenOuter && cls.includes(seenOuter)) {
          const innerRadius = seenOuter === "rounded-3xl" ? "rounded-xl" : "rounded-lg";
          const updated = cls.replace(seenOuter, innerRadius);
          seenOuter = null;
          return `className=${quote}${updated}${quote}`;
        }
        return full;
      },
    );
    if (next !== healed) {
      healed = next;
      appliedFixes.push(
        "Stepped nested card border-radius down concentrically (r_inner = max(0, r_outer - padding)).",
      );
    }
  }

  // 6. Guard motion & replace layout-thrashing transition-all
  if (findings.some((f) => f.ruleId === "vibe-unguarded-motion")) {
    const next = healed
      .replace(
        /\btransition-all\b/g,
        "transition-[color,background-color,border-color,transform,opacity] duration-150 motion-reduce:transition-none",
      )
      .replace(
        /\b(animate-(?:bounce|ping|pulse|spin))\b(?![^"']*\bmotion-reduce:animate-none\b)/g,
        "motion-reduce:animate-none",
      );
    if (next !== healed) {
      healed = next;
      appliedFixes.push(
        "Replaced layout-thrashing transition-all and unguarded continuous animations with compositor-safe motion-reduce guards.",
      );
    }
  }

  // 7. Strip decorative structural emojis from headings, badges, and buttons
  if (findings.some((f) => f.ruleId === "vibe-emoji-structural-icon")) {
    const next = healed.replace(
      /(<(?:h[1-4]|button|a|span)\b[^>]*>)(\s*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\s*)/giu,
      "$1",
    );
    if (next !== healed) {
      healed = next;
      appliedFixes.push("Removed decorative structural emojis from headings, badges, and buttons.");
    }
  }

  // 8. Left-align centered long reading paragraphs & cap measure at 65ch
  if (findings.some((f) => f.ruleId === "vibe-centered-long-prose")) {
    const next = healed.replace(
      /(<p\b[^>]*\bclass(?:Name)?=(["'])[^"']*)\btext-center\b([^"']*\2[^>]*>)([\s\S]*?)(<\/p>)/gi,
      (full, pre: string, _q: string, post: string, body: string, close: string) => {
        if (body.replace(/\s+/g, " ").trim().length < 135) return full;
        return `${pre}text-left max-w-[65ch]${post}${body}${close}`;
      },
    );
    if (next !== healed) {
      healed = next;
      appliedFixes.push(
        "Restored left return-sweep alignment and 65ch measure on multi-sentence reading prose.",
      );
    }
  }

  // 9. Normalize arbitrary z-[9999] escalation
  if (findings.some((f) => f.ruleId === "vibe-arbitrary-z-index")) {
    const next = healed.replace(/\bz-\[\d{3,}\]/g, "z-50");
    if (next !== healed) {
      healed = next;
      appliedFixes.push("Normalized arbitrary z-[9999] hack to bounded z-50.");
    }
  }

  const remainingFindings = detectVibeDefects(healed);
  const afterScore = scoreFindings(remainingFindings);
  const clickableResolved =
    astConvertedClickable && !remainingFindings.some((f) => f.ruleId === "vibe-div-click-handler");

  return {
    beforeScore,
    afterScore,
    findings: clickableResolved
      ? findings.map((f) => (f.ruleId === "vibe-div-click-handler" ? { ...f, autoFixed: true } : f))
      : findings,
    remainingFindings,
    appliedFixes,
    healedCode: healed,
    companionTokensCss: buildCompanionVibeTokensCss(seedTokens),
    ...(ast
      ? {
          astChanges: ast.changes,
          astParsed: ast.parsed,
          ...(ast.error ? { astError: ast.error } : {}),
        }
      : {}),
  };
}
