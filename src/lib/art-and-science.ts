// Unified Art + Science evaluation, coupled fluid optical typography,
// anti-AI-slop UX writing coach, and Best-of-N candidate tournament.
import {
  contrast,
  contrastNotes,
  formatContrast,
  normalizeTokens,
  type Content,
  type Direction,
  type Tokens,
} from "./design";
import { evaluate, fixContrast, type Purpose } from "./engine";
import { GALLERY } from "./gallery";
import { matchDirections } from "./matcher";
import { absApca, compileColorScale } from "./oklch-scale";
import type { PageComposition } from "./page-compositions";
import { preferenceTokens, type TasteProfile } from "./portrait";
import { applySkin, hexToOklch, SKINS } from "./skins";
import type { TasteEntry } from "./taste";

export type PillarDimension = {
  id: string;
  pillar: "science" | "art";
  label: string;
  measured: string;
  status: "strong" | "watch" | "needs-work";
  score: number; // 0..20 (5 dimensions per pillar => 0..100)
  why: string;
  fix?: string;
};

export type CopyIssue = {
  id: "ai-vocabulary" | "ai-syntax" | "repeated-lead" | "vague-cta" | "thin-specificity";
  field: "headline" | "sub" | "cta" | "features" | "quote";
  detail: string;
  suggestion: string;
};

export type ArtAndScienceReport = {
  scienceScore: number;
  artScore: number;
  overallScore: number;
  science: PillarDimension[];
  art: PillarDimension[];
  copyIssues: CopyIssue[];
  recommendedComposition: PageComposition;
  summary: string;
};

export type CoupledTypeScale = {
  displayCss: string;
  h2Css: string;
  h3Css: string;
  leadCss: string;
  desktopDisplayRem: number;
  desktopH2Rem: number;
  desktopH3Rem: number;
};

const SERIF_FAMILIES = new Set([
  "Fraunces",
  "Instrument Serif",
  "Playfair Display",
  "DM Serif Display",
  "Libre Caslon Text",
  "Literata",
  "Newsreader",
  "Cinzel",
  "Pirata One",
]);

const GENERIC_DEFAULT_PAIR = new Set(["Inter", "Public Sans", "Work Sans"]);

export const AI_SLOP_WORDS = [
  "delve",
  "elevate",
  "elevating",
  "seamless",
  "seamlessly",
  "unleash",
  "unlock",
  "tapestry",
  "realm",
  "landscape",
  "leverage",
  "harness",
  "foster",
  "empower",
  "empowering",
  "resonate",
  "robust",
  "groundbreaking",
  "pivotal",
  "supercharge",
  "revolutionize",
  "cutting-edge",
  "next-level",
  "game-changer",
  "synergy",
  "paradigm",
] as const;

const VAGUE_CTAS = new Set([
  "find out more",
  "explore details",
  "learn more",
  "read more",
  "click here",
  "get started",
  "submit",
  "continue",
  "more info",
]);

/** Maps a Studio heroLayout to its natural authored PageComposition. */
export function recommendedCompositionFor(
  heroLayout: Tokens["heroLayout"],
  reading?: Purpose["reading"],
): PageComposition {
  if (heroLayout === "poster") return "showcase";
  if (heroLayout === "stacked") return "product";
  if (heroLayout === "editorial") return reading === "a lot to read" ? "journal" : "editorial";
  return "studio";
}

/** Maps an authored PageComposition back to its matching Tokens.heroLayout. */
export function heroLayoutForComposition(composition: PageComposition): Tokens["heroLayout"] {
  const map = {
    studio: "split",
    editorial: "editorial",
    journal: "editorial",
    product: "stacked",
    showcase: "poster",
  } as const;
  return map[composition];
}

function fluidClamp(minRem: number, maxRem: number, minVpPx = 360, maxVpPx = 1360): string {
  const lo = Math.min(minRem, maxRem);
  const hi = Math.max(minRem, maxRem);
  const slope = ((hi - lo) * 16) / (maxVpPx - minVpPx);
  const intercept = lo - (slope * minVpPx) / 16;
  return `clamp(${lo.toFixed(3)}rem, ${intercept.toFixed(3)}rem + ${(slope * 100).toFixed(3)}vw, ${hi.toFixed(3)}rem)`;
}

/**
 * Coupled Utopia fluid typography: phone screens use a calmer ratio so long
 * words never crowd 320px viewports, while desktop unfolds the full chosen
 * ratio—preserving distinctness across Quiet (1.2), Clear (1.333), and Expressive (1.414+).
 */
export function coupledFluidTypography(input: Tokens): CoupledTypeScale {
  const t = normalizeTokens(input);
  const rDesktop = t.scale;
  const rMobile = 1 + (rDesktop - 1) * 0.58;

  const desktopH3Rem = Number(Math.pow(rDesktop, 1.35).toFixed(4));
  const mobileH3Rem = Number(Math.max(1.125, Math.pow(rMobile, 1.2)).toFixed(4));

  const desktopH2Rem = Number(Math.pow(rDesktop, 2.75).toFixed(4));
  const mobileH2Rem = Number(Math.max(1.5, Math.pow(rMobile, 2.25)).toFixed(4));

  const desktopDisplayRem = Number(Math.pow(rDesktop, 4.6).toFixed(4));
  const mobileDisplayRem = Number(Math.max(2.05, Math.pow(rMobile, 3.55)).toFixed(4));

  return {
    displayCss: fluidClamp(mobileDisplayRem, desktopDisplayRem),
    h2Css: fluidClamp(mobileH2Rem, desktopH2Rem),
    h3Css: fluidClamp(mobileH3Rem, desktopH3Rem),
    leadCss: fluidClamp(1.0625, Number((1.0625 * Math.pow(rDesktop, 0.42)).toFixed(4))),
    desktopDisplayRem,
    desktopH2Rem,
    desktopH3Rem,
  };
}

/**
 * Splits a brief whose opening sentence was duplicated into both headline and subhead,
 * preserving every word the owner wrote without inventing claims.
 */
export function splitRepeatedSubhead(content: Content): Content {
  const head = content.headline.trim();
  const sub = content.sub.trim();
  if (!head || !sub) return content;
  if (sub === head) return { ...content, sub: "" };
  if (sub.startsWith(head)) {
    const remainder = sub.slice(head.length).trim();
    if (remainder) return { ...content, sub: remainder };
  }
  return content;
}

/** Lints page copy for stock AI vocabulary, syntactic clichés, duplication, and vague CTAs. */
export function auditCopyVoice(content: Content): CopyIssue[] {
  const issues: CopyIssue[] = [];
  const head = (content.headline ?? "").trim();
  const sub = (content.sub ?? "").trim();
  const cta = (content.cta ?? "").trim();
  const featureText = (content.features ?? [])
    .map((f) => `${f.title ?? ""} ${f.body ?? ""}`)
    .join(" ");
  const combined = `${head} ${sub} ${featureText} ${content.quote ?? ""}`;
  const lower = combined.toLowerCase();

  const foundSlop = AI_SLOP_WORDS.filter((word) =>
    new RegExp(`\\b${word.replace("-", "[-\\s]")}\\b`, "i").test(lower),
  );
  if (foundSlop.length > 0) {
    issues.push({
      id: "ai-vocabulary",
      field: head && foundSlop.some((w) => head.toLowerCase().includes(w)) ? "headline" : "sub",
      detail: `Uses stock AI marketing vocabulary (${foundSlop.slice(0, 4).join(", ")}).`,
      suggestion:
        "Replace abstract hype words with plain nouns and concrete facts (what you make, how long it takes, or what it costs).",
    });
  }

  if (
    /\bnot (?:just|merely|only) [^.!?;]{2,50}\s*(?:—|--|-|,)\s*(?:it['’]?s|we['’]?re|they['’]?re)\b/i.test(
      combined,
    ) ||
    /\bwhether you['’]?re (?:a |an )?[^.!?]{8,80},/i.test(combined)
  ) {
    issues.push({
      id: "ai-syntax",
      field: "sub",
      detail:
        'Contains a recognizable AI sentence template ("Not just X—it’s Y" or "Whether you’re A, B, or C").',
      suggestion: "State the direct benefit in one straightforward sentence.",
    });
  }

  if (head && sub && (sub === head || sub.startsWith(head + " "))) {
    issues.push({
      id: "repeated-lead",
      field: "sub",
      detail: "The supporting sentence repeats the headline at the start.",
      suggestion:
        "Keep the headline as the main promise and let the subhead add the second sentence.",
    });
  }

  if (!cta || VAGUE_CTAS.has(cta.toLowerCase())) {
    issues.push({
      id: "vague-cta",
      field: "cta",
      detail: cta
        ? `"${cta}" describes clicking rather than what the visitor receives.`
        : "No action button label is set yet.",
      suggestion:
        'Use a verb + concrete outcome, such as "Book a 30-min session" or "See class times".',
    });
  }

  const wordCount = combined.trim() ? combined.trim().split(/\s+/).length : 0;
  const hasConcreteSignal =
    /\d/.test(combined) ||
    (content.features ?? []).some((f) => (f.body ?? "").trim().split(/\s+/).length >= 5);
  if (wordCount > 0 && wordCount < 18 && !hasConcreteSignal) {
    issues.push({
      id: "thin-specificity",
      field: "features",
      detail: "The page has very few specific details for a visitor making a decision.",
      suggestion:
        "Add 2–3 concrete details (for example: location, pricing, turnaround, or what is included).",
    });
  }

  return issues;
}

function circularHueDelta(h1: number, h2: number): number {
  const diff = Math.abs(h1 - h2) % 360;
  return diff > 180 ? 360 - diff : diff;
}

/**
 * Evaluates a design across both Science (perceptual contrast, fluid hierarchy,
 * target ergonomics, information scent, sensory calm) and Art (undertoned OKLCH
 * harmony, typeface pairing, compositional alignment, material craft, human voice).
 */
export function evaluateArtAndScience(
  inputTokens: Tokens,
  content: Content,
  options?: { composition?: PageComposition; actionUrl?: string },
): ArtAndScienceReport {
  const t = normalizeTokens(inputTokens);
  const compiled = compileColorScale(t);
  const fluid = coupledFluidTypography(t);
  const copyIssues = auditCopyVoice(content);
  const composition = options?.composition ?? recommendedCompositionFor(t.heroLayout);

  // --- SCIENCE DIMENSIONS (5 x 20 = 100) ---
  const wcagPairs = [
    ...contrastNotes(t),
    {
      pair: "Quiet text on surface",
      ratio: contrast(t.muted, t.surface),
      min: 4.5,
      ok: contrast(t.muted, t.surface) >= 4.5,
    },
  ];
  const minWcag = Math.min(...wcagPairs.map((p) => p.ratio));
  const bodyLc = absApca(t.ink, t.bg);
  const quietLc = Math.min(absApca(t.muted, t.bg), absApca(t.muted, t.surface));
  const allPairsPass = wcagPairs.every((p) => p.ok);
  const contrastScore =
    allPairsPass && bodyLc >= 75 && quietLc >= 60 ? 20 : allPairsPass ? 16 : minWcag >= 3 ? 8 : 3;

  const h1ToH2 = fluid.desktopDisplayRem / fluid.desktopH2Rem;
  const h2ToH3 = fluid.desktopH2Rem / fluid.desktopH3Rem;
  const capsPenalty = t.headingCase === "uppercase" && t.scale > 1.42;
  const distinctHierarchy = h1ToH2 >= 1.22 && h2ToH3 >= 1.18 && !capsPenalty;
  const typeScienceScore = distinctHierarchy ? 20 : !capsPenalty ? 15 : 10;

  const touchSafe = t.buttonStyle !== "underline" && t.density !== "compact";
  const targetScore = touchSafe ? 20 : t.buttonStyle === "underline" ? 9 : 15;

  const hasValidAction =
    typeof options?.actionUrl === "string" &&
    /^(https?:\/\/|mailto:|tel:)/i.test(options.actionUrl.trim());
  const hasSpecificCta = !copyIssues.some((i) => i.id === "vague-cta");
  const hasRealDetails =
    (content.features ?? []).some((f) => (f.title ?? "").trim() || (f.body ?? "").trim()) ||
    content.sub.trim().length >= 24;
  const scentScore = (hasValidAction ? 7 : 3) + (hasSpecificCta ? 7 : 3) + (hasRealDetails ? 6 : 2);

  const effectCount = [
    Boolean(t.accent2),
    t.card === "glass",
    t.buttonFinish === "glow" || t.buttonFinish === "gloss",
    t.texture !== "none",
  ].filter(Boolean).length;
  const calmScore = effectCount <= 2 ? 20 : effectCount === 3 ? 14 : 8;

  const science: PillarDimension[] = [
    {
      id: "perceptual-contrast",
      pillar: "science",
      label: "Perceptual & WCAG contrast",
      measured: `Body Lc ${bodyLc.toFixed(0)} · min pair ${formatContrast(minWcag)}:1`,
      status: contrastScore >= 18 ? "strong" : contrastScore >= 14 ? "watch" : "needs-work",
      score: contrastScore,
      why: "Combines APCA spatial-frequency lightness (Lc >= 75 body, >= 60 quiet) with WCAG 2.2 4.5:1 across background, surface, and buttons.",
      ...(allPairsPass
        ? {}
        : {
            fix: "Repair low-contrast text/surface pairs so every surface stays effortlessly readable.",
          }),
    },
    {
      id: "fluid-hierarchy",
      pillar: "science",
      label: "Fluid typographic hierarchy",
      measured: `${fluid.desktopDisplayRem.toFixed(2)}rem → ${fluid.desktopH2Rem.toFixed(2)}rem → 1.06rem`,
      status: typeScienceScore >= 18 ? "strong" : typeScienceScore >= 14 ? "watch" : "needs-work",
      score: typeScienceScore,
      why: "Coupled mobile-to-desktop clamp() steps let the eye scan layer-cake headings in under 200ms without 320px overflow.",
      ...(distinctHierarchy
        ? {}
        : {
            fix: "Choose Clear (1.333) scale or normal sentence case so heading ranks separate cleanly.",
          }),
    },
    {
      id: "ergonomic-targets",
      pillar: "science",
      label: "Fitts's Law & tactile states",
      measured: `${t.buttonStyle} action · ${t.density} spacing · 48px min height`,
      status: targetScore >= 18 ? "strong" : targetScore >= 14 ? "watch" : "needs-work",
      score: targetScore,
      why: "48px targets with 110ms 0.98x press feedback prevent mobile mis-taps and confirm activation immediately.",
      ...(touchSafe
        ? {}
        : {
            fix: "Prefer solid or pill buttons with balanced/airy spacing for reliable thumb tapping.",
          }),
    },
    {
      id: "information-scent",
      pillar: "science",
      label: "Information scent & task path",
      measured: `${hasSpecificCta ? "Specific CTA" : "Generic CTA"} · ${hasValidAction ? "Live destination" : "Anchor fallback"}`,
      status: scentScore >= 17 ? "strong" : scentScore >= 12 ? "watch" : "needs-work",
      score: scentScore,
      why: "Visitors decide faster when buttons name the concrete outcome and key facts appear before scrolling.",
      ...(scentScore >= 17
        ? {}
        : { fix: "Add a real destination URL and a verb + outcome CTA label." }),
    },
    {
      id: "cognitive-calm",
      pillar: "science",
      label: "Visual & sensory restraint",
      measured: `${effectCount} active atmospheric effect${effectCount === 1 ? "" : "s"}`,
      status: calmScore >= 18 ? "strong" : calmScore >= 14 ? "watch" : "needs-work",
      score: calmScore,
      why: "Limiting decorative finishes keeps Rosenholtz feature congestion low and preserves reduced-motion comfort.",
      ...(calmScore >= 18
        ? {}
        : {
            fix: "Keep one signature detail (or none) instead of stacking glass, glow, and texture together.",
          }),
    },
  ];

  // --- ART DIMENSIONS (5 x 20 = 100) ---
  const [bgL, bgC, bgH] = hexToOklch(t.bg);
  const [, inkC, inkH] = hexToOklch(t.ink);
  const [, accC] = hexToOklch(t.accent);
  const isBeigeDefault =
    bgL > 0.92 &&
    bgC >= 0.012 &&
    bgC <= 0.035 &&
    bgH >= 75 &&
    bgH <= 102 &&
    t.bg.toLowerCase() === "#f5f1e8";
  const hueAligned = bgC < 0.003 || inkC < 0.003 || circularHueDelta(bgH, inkH) <= 55;
  const hasUndertone = bgC >= 0.004 && bgC <= 0.035;
  const colorArtScore = isBeigeDefault
    ? 11
    : hueAligned && hasUndertone && accC >= 0.07
      ? 20
      : hueAligned
        ? 17
        : 12;

  const headingIsSerif = SERIF_FAMILIES.has(t.headingFont);
  const bodyIsSerif = SERIF_FAMILIES.has(t.bodyFont);
  const bothGeneric =
    GENERIC_DEFAULT_PAIR.has(t.headingFont) && GENERIC_DEFAULT_PAIR.has(t.bodyFont);
  const pairingContrast = headingIsSerif !== bodyIsSerif || t.headingFont !== t.bodyFont;
  const pairingScore = bothGeneric ? 11 : pairingContrast ? 20 : 15;

  const expectedLayout = heroLayoutForComposition(composition);
  const layoutSynced = t.heroLayout === expectedLayout;
  const rhythmScore = layoutSynced ? 20 : 13;

  const shapeCoherent =
    (t.buttonStyle === "pill" && t.radius >= 12) ||
    (t.buttonStyle === "solid" && t.radius <= 20) ||
    t.buttonStyle === "outline";
  const craftScore = shapeCoherent ? 19 : 14;

  const voiceDeduction = copyIssues.length * 4;
  const voiceScore = Math.max(6, 20 - voiceDeduction);

  const art: PillarDimension[] = [
    {
      id: "tonal-undertone",
      pillar: "art",
      label: "OKLCH tonal atmosphere",
      measured: `Ground C=${bgC.toFixed(3)} H=${Math.round(bgH)}° · Accent C=${accC.toFixed(2)}`,
      status: colorArtScore >= 18 ? "strong" : colorArtScore >= 14 ? "watch" : "needs-work",
      score: colorArtScore,
      why: "Cohesive OKLCH neutral undertones and hue-tinted 12-step borders give the page quiet atmosphere without muddy grey or default beige.",
      ...(colorArtScore >= 18
        ? {}
        : {
            fix: isBeigeDefault
              ? "Switch from default warm-paper beige to a crisp mist, daylight, or deep evening ground."
              : "Try one of the 12 OKLCH Skins so ground, surface, and ink share a unified hue family.",
          }),
    },
    {
      id: "type-voice",
      pillar: "art",
      label: "Typeface voice & pairing",
      measured: `${t.headingFont} + ${t.bodyFont}`,
      status: pairingScore >= 18 ? "strong" : pairingScore >= 14 ? "watch" : "needs-work",
      score: pairingScore,
      why: "Pairing an expressive display voice with a calm reading workhorse creates editorial character before a word is read.",
      ...(pairingScore >= 18
        ? {}
        : {
            fix: "Pair a distinctive heading face (such as Fraunces, Space Grotesk, or Newsreader) with a quiet body face.",
          }),
    },
    {
      id: "compositional-sync",
      pillar: "art",
      label: "Compositional alignment",
      measured: `${composition} page · ${t.heroLayout} hero`,
      status: rhythmScore >= 18 ? "strong" : "watch",
      score: rhythmScore,
      why: "Aligning the page composition with the chosen hero opening keeps visual hierarchy consistent from studio to export.",
      ...(layoutSynced
        ? {}
        : {
            fix: `Sync hero arrangement to "${expectedLayout}" or switch composition to "${recommendedCompositionFor(t.heroLayout)}".`,
          }),
    },
    {
      id: "material-finish",
      pillar: "art",
      label: "Shape & material craft",
      measured: `${t.radius}px corners · ${t.card ?? "plain"} surface · ${t.buttonFinish ?? "flat"} button`,
      status: craftScore >= 18 ? "strong" : "watch",
      score: craftScore,
      why: "Consistent corner geometry, Step-6 hairline dividers, and hue-tinted elevation make components feel crafted by one hand.",
    },
    {
      id: "human-voice",
      pillar: "art",
      label: "Authentic human copy voice",
      measured:
        copyIssues.length === 0
          ? "0 cliché tells detected"
          : `${copyIssues.length} writing note${copyIssues.length === 1 ? "" : "s"}`,
      status: voiceScore >= 18 ? "strong" : voiceScore >= 14 ? "watch" : "needs-work",
      score: voiceScore,
      why: "Plain, specific owner language builds immediate trust and avoids recognizable LLM marketing formulas.",
      ...(copyIssues[0] ? { fix: copyIssues[0].suggestion } : {}),
    },
  ];

  const scienceScore = science.reduce((sum, d) => sum + d.score, 0);
  const artScore = art.reduce((sum, d) => sum + d.score, 0);
  const overallScore = Math.round(scienceScore * 0.52 + artScore * 0.48);

  const summary =
    overallScore >= 90
      ? "Strong balance of perceptual science and editorial craft. Verify real links and tasks before publishing."
      : overallScore >= 78
        ? "Solid measured foundation with a few high-leverage craft or copy refinements available."
        : "Address the highlighted contrast, task-scent, or copy notes before publishing.";

  return {
    scienceScore,
    artScore,
    overallScore,
    science,
    art,
    copyIssues,
    recommendedComposition: recommendedCompositionFor(t.heroLayout),
    summary,
  };
}

export type TastePreferences = {
  portrait?: TasteProfile | null;
  taste?: TasteEntry[];
};

/** Scores how closely a candidate Tokens set aligns with the owner's saved Duels & Taste Memory. */
export function tasteAlignmentBonus(
  candidate: Tokens,
  preferences?: TastePreferences,
): { bonus: number; reasons: string[] } {
  if (!preferences) return { bonus: 0, reasons: [] };
  let bonus = 0;
  const reasons: string[] = [];
  const profile = preferences.portrait;

  if (profile && (profile.portrait || profile.votes.length > 0)) {
    const preferred = preferenceTokens(profile, candidate);
    for (const vote of profile.votes) {
      if (vote.choice === "tie") continue;
      if (
        vote.id === "type" &&
        SERIF_FAMILIES.has(candidate.headingFont) === SERIF_FAMILIES.has(preferred.headingFont)
      ) {
        bonus += 1.5;
        reasons.push("matches your typeface duel");
      }
      if (vote.id === "space" && candidate.density === preferred.density) {
        bonus += 1.5;
        reasons.push("matches your spacing duel");
      }
      if (
        vote.id === "shape" &&
        ((candidate.radius >= 12 && preferred.radius >= 12) ||
          (candidate.radius <= 6 && preferred.radius <= 6))
      ) {
        bonus += 1.5;
        reasons.push("matches your corner-shape duel");
      }
      if (
        vote.id === "scale" &&
        ((candidate.scale >= 1.35 && preferred.scale >= 1.35) ||
          (candidate.scale <= 1.28 && preferred.scale <= 1.28))
      ) {
        bonus += 1;
      }
      if (vote.id === "button" && candidate.buttonStyle === preferred.buttonStyle) {
        bonus += 1;
      }
    }
  }

  const passedBrands = (preferences.taste ?? []).filter((entry) => entry.passed);
  if (passedBrands.length > 0) bonus += 0.5;

  return { bonus, reasons: [...new Set(reasons)].slice(0, 2) };
}

export type RankedCandidate = {
  direction: Direction;
  recommendedComposition: PageComposition;
  scienceScore: number;
  artScore: number;
  combinedScore: number;
};

/**
 * Best-of-N local candidate tournament: generates up to 12 diverse, readable
 * directions from the library + OKLCH skin variations, evaluates each on both
 * Science and Art + owner Taste, and returns the Top 3 distinct winners.
 */
export function composeBestOfNCandidates(
  brief: string,
  purpose: Purpose = { audience: "", tone: "" },
  brand?: string,
  preferences?: TastePreferences,
): RankedCandidate[] {
  const query = [brief, preferences?.portrait?.inspiration ?? ""].filter(Boolean).join(" ");
  const matches = matchDirections(query, GALLERY, 8);
  const matchedMap = new Map(matches.map((m) => [m.item.id, m]));
  const curatedSeeds = [
    "soft-daylight",
    "graphite-precision",
    "summertime-sadness",
    "ember-noir",
    "purr-and-paper",
    "midnight-muse",
  ]
    .map((id) => GALLERY.find((g) => g.id === id))
    .filter((item): item is (typeof GALLERY)[number] => Boolean(item));

  const rawPool: {
    name: string;
    mood: string;
    why: string;
    tokens: Tokens;
    matchedTerms: string[];
  }[] = [];

  const seenIds = new Set<string>();
  for (const item of [...matches.map((m) => m.item), ...curatedSeeds, ...GALLERY]) {
    if (seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    rawPool.push({
      name: item.direction.name,
      mood: item.direction.mood,
      why: item.direction.why,
      tokens: item.direction.tokens,
      matchedTerms: matchedMap.get(item.id)?.because ?? [],
    });
    if (rawPool.length >= 10) break;
  }

  // Add 2 OKLCH skin-adapted candidates from the top match to widen chromatic choice without losing layout fitness.
  const topSeed = rawPool[0];
  if (topSeed) {
    const [oceanSkin, forestSkin] = [SKINS[0]!, SKINS[2]!];
    for (const skin of [oceanSkin, forestSkin]) {
      rawPool.push({
        name: `${topSeed.name} · ${skin.name}`,
        mood: `${topSeed.mood} (${skin.looks})`,
        why: `${topSeed.why} Tinted in OKLCH with ${skin.name.toLowerCase()}.`,
        tokens: applySkin(topSeed.tokens, skin),
        matchedTerms: topSeed.matchedTerms,
      });
    }
  }

  const draftContent: Content = {
    brand: brand?.trim() || "Studio",
    headline: brief.trim().slice(0, 80) || "Clear work, thoughtfully presented.",
    sub: " Concrete details and a clear next step for visitors.",
    cta: purpose.goal === "buy or book" ? "Reserve a spot" : "Start a conversation",
    features: [{ title: "Overview", body: "Clear scope, pricing, and expectations up front." }],
    quote: "",
  };

  const scored = rawPool.map((entry, idx) => {
    const repaired = fixContrast(normalizeTokens(entry.tokens));
    const safeTokens =
      contrast(repaired.ink, repaired.surface) < 4.5 ||
      contrast(repaired.muted, repaired.surface) < 4.5
        ? { ...repaired, surface: repaired.bg }
        : repaired;
    const suitability = evaluate(purpose, safeTokens);
    const recommendedComposition = recommendedCompositionFor(
      safeTokens.heroLayout,
      purpose.reading,
    );
    const report = evaluateArtAndScience(safeTokens, draftContent, {
      composition: recommendedComposition,
      actionUrl: "https://example.com",
    });
    const taste = tasteAlignmentBonus(safeTokens, preferences);
    const matchBoost = entry.matchedTerms.length > 0 ? 6 : 0;
    const combinedScore =
      (suitability.blocked ? -200 : suitability.score * 3) +
      report.overallScore +
      matchBoost +
      taste.bonus * 2 -
      idx * 0.05;

    const whyParts = [
      entry.matchedTerms.length > 0
        ? `Matched for: ${entry.matchedTerms.slice(0, 4).join(", ")}.`
        : "Curated starting direction.",
      taste.reasons.length > 0 ? `Aligned with your taste (${taste.reasons.join(", ")}).` : "",
      entry.why,
    ].filter(Boolean);

    return {
      direction: {
        name: entry.name,
        mood: entry.mood,
        why: whyParts.join(" "),
        tokens: safeTokens,
      },
      recommendedComposition,
      scienceScore: report.scienceScore,
      artScore: report.artScore,
      combinedScore,
    };
  });

  scored.sort((a, b) => b.combinedScore - a.combinedScore);

  const chosen: RankedCandidate[] = [];
  const usedFingerprints = new Set<string>();
  const usedHeadingFamilies = new Set<string>();

  for (const candidate of scored) {
    const fp = JSON.stringify(candidate.direction.tokens);
    if (usedFingerprints.has(fp)) continue;
    // Encourage typographic diversity across the Top 3 when possible.
    if (
      chosen.length < 2 &&
      usedHeadingFamilies.has(candidate.direction.tokens.headingFont) &&
      scored.length > 4
    ) {
      continue;
    }
    usedFingerprints.add(fp);
    usedHeadingFamilies.add(candidate.direction.tokens.headingFont);
    chosen.push(candidate);
    if (chosen.length === 3) break;
  }

  if (chosen.length < 3) {
    for (const candidate of scored) {
      const fp = JSON.stringify(candidate.direction.tokens);
      if (usedFingerprints.has(fp)) continue;
      usedFingerprints.add(fp);
      chosen.push(candidate);
      if (chosen.length === 3) break;
    }
  }

  return chosen;
}
