// Compiles a zero-JavaScript Astro 5 + Tailwind v4 starter from Focus's Tokens,
// Content, and PageSettings. Mirrors vibe-component-kit.ts (same healing, polarity
// twin, OKLCH scale and anti-drift lockfiles) but ships static HTML only: mobile
// navigation and FAQs use native <details>, the theme picker uses the native
// `popover` attribute plus CSS :has(), and no client framework is installed.
import JSZip from "jszip";
import { contrast, normalizeTokens, type Content, type Tokens } from "./design";
import {
  getAuthoredFaqs,
  getAuthoredFeatures,
  getAuthoredMetrics,
  getAuthoredPlans,
  getAuthoredQuote,
} from "./authored-content";
import { coupledFluidTypography } from "./art-and-science";
import { boostP3Chroma, displayP3Luminance, toDisplayP3 } from "./cvd-and-gamut";
import { fontLinkTags, fontStack } from "./fonts";
import { designId } from "./launch";
import { compileColorScale, type CompiledPalette } from "./oklch-scale";
import type { PageSettings } from "./page-settings";
import { hexToOklch } from "./skins";
import { healVibeDesign, synthesizePolarityTwin } from "./ui-self-healer";

export type AstroKitFiles = Record<string, string>;

export const ASTRO_KIT_FILENAME = "focus-astro-kit.zip";

/** Accent chroma boost applied only inside the Display-P3 @supports block. */
const P3_ACCENT_BOOST = 1.12;

/**
 * Escapes text for static placement in an Astro template: HTML-significant
 * characters plus `{` / `}` (which Astro would otherwise treat as expressions).
 */
export function escapeAstroText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/\{/g, "&#123;")
    .replace(/\}/g, "&#125;");
}

/** JSON for a TS module, with characters that could break HTML/script contexts escaped. */
function safeTsJson(data: unknown): string {
  return JSON.stringify(data, null, 2).replace(
    /[<>&\u2028\u2029]/g,
    (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

function safeActionHref(rawInput: string): string | null {
  const raw = rawInput.trim();
  if (
    !raw ||
    [...raw].some((c) => c.charCodeAt(0) <= 32 || c.charCodeAt(0) === 127) ||
    /[<>"'`\\{}]/.test(raw) ||
    /%(?:0a|0d)/i.test(raw)
  ) {
    return null;
  }
  if (/^mailto:/i.test(raw)) {
    return /^mailto:[a-z0-9.!#$%&*+/=?^_|~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(
      raw,
    )
      ? raw
      : null;
  }
  if (/^tel:/i.test(raw)) {
    return /^tel:\+?[0-9][0-9().-]{2,39}$/.test(raw) ? raw : null;
  }
  try {
    const parsed = new URL(raw);
    return (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      parsed.hostname &&
      !parsed.username &&
      !parsed.password
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

const singleLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

function oklchNote(hex: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return "";
  const [l, c, h] = hexToOklch(hex);
  return ` /* oklch(${l.toFixed(3)} ${c.toFixed(3)} ${c < 0.002 ? 0 : h.toFixed(1)}) */`;
}

type Mode = { tokens: Tokens; scale: CompiledPalette };

/** Display-P3 accent with a bounded chroma boost, kept only if on-accent text stays ≥ 4.5:1. */
function wideGamutAccent(mode: Mode): string {
  const boosted = boostP3Chroma(mode.tokens.accent, P3_ACCENT_BOOST);
  const yAccent = displayP3Luminance(boosted);
  const yInk = displayP3Luminance(toDisplayP3(mode.tokens.accentInk));
  if (yAccent === null || yInk === null) return toDisplayP3(mode.tokens.accent);
  const ratio = (Math.max(yAccent, yInk) + 0.05) / (Math.min(yAccent, yInk) + 0.05);
  return ratio >= 4.5 ? boosted : toDisplayP3(mode.tokens.accent);
}

function colorVars({ tokens, scale }: Mode): Array<[string, string]> {
  return [
    ["--bg", tokens.bg],
    ["--surface", tokens.surface],
    ["--surface-hover", scale.surfaceHover],
    ["--ink", tokens.ink],
    ["--muted", tokens.muted],
    ["--accent", tokens.accent],
    ["--accent-hover", scale.accentHover],
    ["--on-accent", tokens.accentInk],
    ["--border-subtle", scale.borderSubtle],
    ["--border-control", scale.borderControl],
    ["--border-strong", scale.borderStrong],
  ];
}

/**
 * One sRGB declaration block followed immediately by its Display-P3 twin with the
 * identical selector. Because each twin directly follows its sRGB block, the
 * cascade always resolves to the P3 twin of whichever sRGB block wins.
 */
function modeBlock(selector: string, mode: Mode, scheme: "light" | "dark", indent = ""): string {
  const i = indent;
  const srgb = colorVars(mode)
    .map(([name, value]) => `${i}  ${name}: ${value};${oklchNote(value)}`)
    .join("\n");
  const p3 = colorVars(mode)
    .map(([name, value]) => {
      const p3Value = name === "--accent" ? wideGamutAccent(mode) : toDisplayP3(value);
      return `${i}    ${name}: ${p3Value};`;
    })
    .join("\n");
  return `${i}${selector} {
${i}  color-scheme: ${scheme};
${srgb}
${i}  --shadow-subtle: ${mode.scale.elevationSubtle};
${i}  --shadow-card: ${mode.scale.elevationCard};
${i}}
${i}@supports (color: color(display-p3 1 1 1)) {
${i}  ${selector} {
${p3}
${i}  }
${i}}`;
}

export function generateAstroKitFiles(
  inputTokens: Tokens,
  content: Content,
  settings: PageSettings,
): AstroKitFiles {
  const healed = healVibeDesign(normalizeTokens(inputTokens), content, settings);
  const baseTokens = healed.tokens;
  const twinTokens = synthesizePolarityTwin(baseTokens);
  const baseScale = compileColorScale(baseTokens);
  const twinScale = compileColorScale(twinTokens);
  const isLightBase = baseScale.polarity === "light";
  const light: Mode = isLightBase
    ? { tokens: baseTokens, scale: baseScale }
    : { tokens: twinTokens, scale: twinScale };
  const dark: Mode = isLightBase
    ? { tokens: twinTokens, scale: twinScale }
    : { tokens: baseTokens, scale: baseScale };
  const defaultPolarity = baseScale.polarity;

  const fluid = coupledFluidTypography(baseTokens);
  const stamp = `Focus design ${designId(baseTokens)}`;
  const brand = singleLine(content.brand) || "Untitled project";
  const headline = singleLine(content.headline) || brand;
  const sub = content.sub.trim();
  const actionHref = safeActionHref(settings.actionUrl);
  const features = getAuthoredFeatures(content.features).map((f) => ({
    title: f.title.trim(),
    body: f.body.trim(),
  }));
  const metrics = getAuthoredMetrics(content.metrics);
  const plans = getAuthoredPlans(content.plans);
  const faqs = getAuthoredFaqs(content.faqs);
  const quote = getAuthoredQuote(content.quote);
  const hasAnySection =
    features.length > 0 || metrics.length > 0 || plans.length > 0 || faqs.length > 0;
  const fallbackAnchor = features.length
    ? "#details"
    : plans.length
      ? "#plans"
      : faqs.length
        ? "#faq"
        : metrics.length
          ? "#metrics"
          : "#main";
  const ctaLabel = actionHref ? singleLine(content.cta) || "Continue" : "Explore details";
  const innerRadius = Math.max(0, baseTokens.radius - 6);
  const spaceMultiplier = { airy: 1.25, balanced: 1, compact: 0.85 }[baseTokens.density];

  const pageData = {
    brand,
    headline,
    sub,
    ctaLabel,
    actionHref: actionHref ?? (hasAnySection ? fallbackAnchor : null),
    hasVerifiedDestination: Boolean(actionHref),
    composition: settings.composition,
    defaultPolarity,
    features,
    metrics,
    plans,
    faqs,
    quote,
  };

  const packageJson = JSON.stringify(
    {
      name: "focus-astro-starter",
      private: true,
      version: "0.1.0",
      type: "module",
      scripts: {
        dev: "astro dev",
        build: "astro build",
        preview: "astro preview",
      },
      dependencies: {
        astro: "^5.7.0",
        "@tailwindcss/vite": "^4.1.0",
        tailwindcss: "^4.1.0",
      },
    },
    null,
    2,
  );

  const tsconfigJson = JSON.stringify(
    {
      extends: "astro/tsconfigs/strict",
      include: [".astro/types.d.ts", "**/*"],
      exclude: ["dist"],
    },
    null,
    2,
  );

  const astroConfig = `// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Static output, zero client JavaScript by default. Add integrations deliberately.
export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
});
`;

  const tokensCss = `/* ${stamp} — Perceptual OKLCH Light + Dark twin, Display-P3 progressive enhancement */
@import "tailwindcss";

@view-transition {
  navigation: auto;
}

:root {
  --font-heading: ${fontStack(baseTokens.headingFont)};
  --font-body: ${fontStack(baseTokens.bodyFont)};
  --radius-outer: ${baseTokens.radius}px;
  --radius-inner: ${innerRadius}px;
  --space-scale: ${spaceMultiplier};
  --type-display: ${fluid.displayCss};
  --type-h2: ${fluid.h2Css};
  --type-lead: ${fluid.leadCss};
}

/* Light twin (default) */
${modeBlock(':root,\n:root[data-theme="light"]', light, "light")}

/* Dark twin */
${modeBlock(':root[data-theme="dark"]', dark, "dark")}

/* Follow the operating system when data-theme="auto" */
@media (prefers-color-scheme: dark) {
${modeBlock(':root[data-theme="auto"]', dark, "dark", "  ")}
}

/* Zero-JS theme picker: native popover radios + :has() */
${modeBlock(":root:has(#focus-theme-light:checked)", light, "light")}
${modeBlock(":root:has(#focus-theme-dark:checked)", dark, "dark")}
@media (prefers-color-scheme: dark) {
${modeBlock(":root:has(#focus-theme-auto:checked)", dark, "dark", "  ")}
}
@media (prefers-color-scheme: light) {
${modeBlock(":root:has(#focus-theme-auto:checked)", light, "light", "  ")}
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 1.0625rem;
  line-height: 1.65;
  font-optical-sizing: auto;
}

h1,
h2,
h3 {
  font-family: var(--font-heading);
  text-wrap: balance;
  font-optical-sizing: auto;
  text-transform: ${baseTokens.headingCase === "uppercase" ? "uppercase" : "none"};
}

h1 {
  font-size: var(--type-display);
  line-height: 1.08;
  letter-spacing: ${baseTokens.headingCase === "uppercase" ? "0.02em" : "-0.032em"};
  max-inline-size: 18ch;
}

h2 {
  font-size: var(--type-h2);
  line-height: 1.18;
  letter-spacing: ${baseTokens.headingCase === "uppercase" ? "0.02em" : "-0.022em"};
}

p {
  max-inline-size: 65ch;
  text-wrap: pretty;
}

.lead {
  font-size: var(--type-lead);
}

.skip-link {
  position: absolute;
  inset-inline-start: 1rem;
  inset-block-start: -4rem;
  z-index: 50;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-inner);
  background: var(--ink);
  color: var(--bg);
}

.skip-link:focus {
  inset-block-start: 0.75rem;
}

.focus-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  min-height: 48px;
  min-width: 48px;
  padding: 0.75rem 1.4rem;
  border-radius: ${baseTokens.buttonStyle === "pill" ? "999px" : "var(--radius-outer)"};
  background: var(--accent);
  color: var(--on-accent);
  font-weight: 600;
  text-decoration: none;
  box-shadow: var(--shadow-subtle);
  transition:
    transform 110ms cubic-bezier(0.16, 1, 0.3, 1),
    background-color 150ms ease-out;
}

.focus-cta:hover {
  background: var(--accent-hover);
}

.focus-cta:active {
  transform: scale(0.98);
}

.focus-card {
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-outer);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.mobile-nav > summary,
.faq-item > summary {
  list-style: none;
  cursor: pointer;
}

.mobile-nav > summary::-webkit-details-marker,
.faq-item > summary::-webkit-details-marker {
  display: none;
}

.faq-item[open] .faq-sign {
  transform: rotate(45deg);
}

.faq-sign {
  transition: transform 150ms ease-out;
}

.focus-dialog {
  margin: auto;
  inline-size: min(28rem, calc(100vw - 2rem));
  padding: 1.5rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-outer);
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-card);
}

.focus-dialog::backdrop {
  background: rgb(0 0 0 / 0.45);
}

a:focus-visible,
button:focus-visible,
summary:focus-visible,
input:focus-visible {
  outline: 3px solid var(--ink);
  outline-offset: 4px;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *,
  *::before,
  *::after {
    transition: none !important;
    animation: none !important;
  }
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
  .focus-cta:active {
    transform: none;
  }
}

@media (prefers-contrast: more) {
  :root {
    --border-subtle: var(--ink);
    --border-control: var(--ink);
    --muted: var(--ink);
  }
}

@media (forced-colors: active) {
  .focus-cta,
  .focus-card,
  .focus-dialog {
    border: 1px solid CanvasText;
  }
}
`;

  const pageContentTs = `export type PageMetric = { value: string; label: string };
export type PagePlan = { name: string; price: string; detail: string };
export type PageFaq = { question: string; answer: string };
export type PageFeature = { title: string; body: string };

// Owner copy. Astro escapes every {expression}, so this text is never parsed as HTML.
export const PAGE_CONTENT = ${safeTsJson(pageData)} as const;
`;

  const fontTags = fontLinkTags([baseTokens.headingFont, baseTokens.bodyFont])
    .split("\n")
    .map((tag) => tag.replace(/>$/, " />"))
    .join("\n    ");

  const baseAstro = `---
import "../styles/tokens.css";
import { PAGE_CONTENT } from "../data/page-content";

interface Props {
  title?: string;
  description?: string;
}

const {
  title = PAGE_CONTENT.brand + " — " + PAGE_CONTENT.headline,
  description = PAGE_CONTENT.sub || PAGE_CONTENT.headline,
} = Astro.props;
---

<!doctype html>
<html lang="en" data-theme="${defaultPolarity}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="generator" content="${escapeAstroText(stamp)}" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content={description} />
    ${fontTags}
    <title>{title}</title>
  </head>
  <body>
    <a href="#main" class="skip-link">Skip to content</a>
    <slot />
  </body>
</html>
`;

  const dialogAstro = `---
// Native popover dialog: Escape and outside-click close it, focus returns to the
// trigger, and no JavaScript ships. Open it with <button popovertarget="ID">.
interface Props {
  id: string;
  title: string;
}

const { id, title } = Astro.props;
const headingId = id + "-title";
---

<div id={id} popover="auto" role="dialog" aria-labelledby={headingId} class="focus-dialog">
  <div class="mb-4 flex items-start justify-between gap-4">
    <h2 id={headingId} class="text-xl font-semibold">{title}</h2>
    <button
      type="button"
      popovertarget={id}
      popovertargetaction="hide"
      class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-control)] px-3 text-sm"
    >
      Close
    </button>
  </div>
  <slot />
</div>
`;

  const themeChoice = (value: "light" | "dark" | "auto", label: string) =>
    `        <label class="flex min-h-11 items-center gap-3 text-sm">
          <input type="radio" name="focus-theme" id="focus-theme-${value}" value="${value}"${
            value === defaultPolarity ? " checked" : ""
          } />
          ${label}
        </label>`;

  const siteHeaderAstro = `---
import Dialog from "./Dialog.astro";
import { PAGE_CONTENT } from "../data/page-content";

const navItems = [
  ...(PAGE_CONTENT.metrics.length ? [{ href: "#metrics", label: "Key facts" }] : []),
  ...(PAGE_CONTENT.features.length ? [{ href: "#details", label: "Details" }] : []),
  ...(PAGE_CONTENT.plans.length ? [{ href: "#plans", label: "Options" }] : []),
  ...(PAGE_CONTENT.faqs.length ? [{ href: "#faq", label: "Questions" }] : []),
];
---

<header class="border-b border-[var(--border-subtle)] py-5">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <a
      href="#top"
      class="inline-flex min-h-11 items-center gap-3 text-xl font-semibold text-[var(--ink)] no-underline"
      style="font-family: var(--font-heading)"
    >
      <span aria-hidden="true" class="inline-block size-4 rounded-full border-4 border-[var(--accent)]"></span>
      <span>{PAGE_CONTENT.brand}</span>
    </a>

    <div class="flex items-center gap-4">
      {
        navItems.length > 0 && (
          <nav aria-label="Main" class="hidden items-center gap-5 md:flex">
            {navItems.map((item) => (
              <a
                href={item.href}
                class="inline-flex min-h-11 items-center text-sm text-[var(--ink)] no-underline hover:underline"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )
      }
      <button
        type="button"
        popovertarget="theme-dialog"
        class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-outer)] border border-[var(--border-control)] bg-[var(--surface)] px-3.5 text-sm font-medium"
      >
        Theme
      </button>
    </div>
  </div>

  {
    navItems.length > 0 && (
      <details class="mobile-nav mt-3 md:hidden">
        <summary class="inline-flex min-h-12 min-w-12 items-center justify-center rounded-[var(--radius-outer)] border border-[var(--border-control)] bg-[var(--surface)] px-3.5 text-sm font-medium">
          Menu
        </summary>
        <nav
          aria-label="Mobile navigation"
          class="focus-card mt-3 grid divide-y divide-[var(--border-subtle)] px-4 py-2"
        >
          {navItems.map((item) => (
            <a
              href={item.href}
              class="flex min-h-12 items-center text-sm font-medium text-[var(--ink)] no-underline"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </details>
    )
  }

  <Dialog id="theme-dialog" title="Color theme">
    <fieldset class="grid gap-1">
      <legend class="mb-2 text-sm text-[var(--muted)]">Choose how this page looks during your visit.</legend>
${themeChoice("light", "Light")}
${themeChoice("dark", "Dark")}
${themeChoice("auto", "Match my device")}
    </fieldset>
  </Dialog>
</header>
`;

  const heroAstro = `---
import { PAGE_CONTENT } from "../data/page-content";
---

<section aria-label="Introduction" class="py-14 md:py-20">
  <p class="mb-5 text-sm text-[var(--muted)]">{PAGE_CONTENT.brand}</p>
  <h1 class="font-semibold">{PAGE_CONTENT.headline}</h1>
  {PAGE_CONTENT.sub && <p class="lead mt-6 text-[var(--muted)]">{PAGE_CONTENT.sub}</p>}
  {
    PAGE_CONTENT.actionHref && (
      <div class="mt-8 flex flex-wrap gap-4">
        <a href={PAGE_CONTENT.actionHref} class="focus-cta">
          <span>{PAGE_CONTENT.ctaLabel}</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    )
  }
</section>
`;

  const faqAstro = `---
import type { PageFaq } from "../data/page-content";

interface Props {
  items: readonly PageFaq[];
}

const { items } = Astro.props;
---

{
  items.length > 0 && (
    <section id="faq" aria-labelledby="faq-heading" class="border-t border-[var(--border-subtle)] py-14">
      <div class="mb-10">
        <p class="text-sm text-[var(--muted)]">Questions</p>
        <h2 id="faq-heading" class="mt-2 font-semibold">Common questions.</h2>
      </div>
      <div class="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
        {items.map((faq, idx) => (
          <details class="faq-item" open={idx === 0}>
            <summary class="flex min-h-12 items-center justify-between gap-4 py-5 text-lg font-medium">
              <span>{faq.question}</span>
              <span aria-hidden="true" class="faq-sign font-mono text-xl">+</span>
            </summary>
            <div class="pb-6 text-[var(--muted)]">
              <p>{faq.answer}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
`;

  const metricsSection = metrics.length
    ? `
      <section
        id="metrics"
        aria-label="Key facts"
        class="grid gap-6 border-t border-[var(--border-subtle)] py-10 sm:grid-cols-2 lg:grid-cols-4"
      >
        {
          PAGE_CONTENT.metrics.map((metric) => (
            <div class="space-y-1">
              <p class="text-3xl font-semibold tabular-nums" style="font-family: var(--font-heading)">
                {metric.value}
              </p>
              <p class="text-sm text-[var(--muted)]">{metric.label}</p>
            </div>
          ))
        }
      </section>`
    : "";

  const featuresSection = features.length
    ? `
      <section id="details" aria-labelledby="details-heading" class="border-t border-[var(--border-subtle)] py-14">
        <div class="mb-10">
          <p class="text-sm text-[var(--muted)]">Details</p>
          <h2 id="details-heading" class="mt-2 font-semibold">A closer look.</h2>
        </div>
        <div class="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
          {
            PAGE_CONTENT.features.map((feature, idx) => (
              <article class="grid gap-4 py-8 md:grid-cols-[4rem_minmax(0,0.9fr)_minmax(0,1.3fr)]">
                <span class="text-sm tabular-nums text-[var(--muted)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 class="text-xl font-semibold">{feature.title || "Detail " + (idx + 1)}</h3>
                {feature.body && <p class="text-[var(--muted)]">{feature.body}</p>}
              </article>
            ))
          }
        </div>
      </section>`
    : "";

  const plansSection = plans.length
    ? `
      <section id="plans" aria-labelledby="plans-heading" class="border-t border-[var(--border-subtle)] py-14">
        <div class="mb-10">
          <p class="text-sm text-[var(--muted)]">Options</p>
          <h2 id="plans-heading" class="mt-2 font-semibold">Options &amp; rates.</h2>
        </div>
        <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {
            PAGE_CONTENT.plans.map((plan) => (
              <article class="focus-card flex flex-col gap-3 p-6">
                <h3 class="text-xl font-semibold">{plan.name}</h3>
                {plan.price && (
                  <p class="text-2xl font-semibold tabular-nums" style="font-family: var(--font-heading)">
                    {plan.price}
                  </p>
                )}
                {plan.detail && <p class="text-sm text-[var(--muted)]">{plan.detail}</p>}
              </article>
            ))
          }
        </div>
      </section>`
    : "";

  const faqSection = faqs.length
    ? `
      <Faq items={PAGE_CONTENT.faqs} />`
    : "";

  const quoteSection = quote
    ? `
      <section aria-label="Supplied quotation" class="focus-card my-10 p-8 md:p-12">
        <blockquote class="text-2xl leading-snug md:text-3xl" style="font-family: var(--font-heading); max-inline-size: 36ch">
          <p>{PAGE_CONTENT.quote}</p>
        </blockquote>
      </section>`
    : "";

  const indexAstro = `---
import Base from "../layouts/Base.astro";
import SiteHeader from "../components/SiteHeader.astro";
import Hero from "../components/Hero.astro";
${faqs.length ? 'import Faq from "../components/Faq.astro";\n' : ""}import { PAGE_CONTENT } from "../data/page-content";
---

<Base>
  <div id="top" class="mx-auto max-w-[1360px] px-5 md:px-12">
    <SiteHeader />
    <main id="main" tabindex="-1">
      <Hero />${metricsSection}${featuresSection}${plansSection}${faqSection}${quoteSection}
    </main>
    <footer class="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] py-8 text-sm text-[var(--muted)]">
      <span>{PAGE_CONTENT.brand}</span>
      <a href="#top" class="inline-flex min-h-11 items-center text-[var(--ink)]">Back to top ↑</a>
    </footer>
  </div>
</Base>
`;

  const designLockJson = JSON.stringify(
    {
      schema: "focus-vibe-lock-v1",
      kit: "astro-zero-js",
      stamp,
      invariants: {
        minWcagContrast: 4.5,
        minApcaBodyLc: 75,
        minApcaMutedLc: 60,
        minTouchTargetPx: 44,
        maxReadingMeasureCh: 65,
        outerRadiusPx: baseTokens.radius,
        concentricInnerRadiusPx: innerRadius,
        clientJavaScript: "none",
        forbidClientDirectives: ["client:load", "client:idle", "client:visible", "client:only"],
        forbidTailwindDefaults: [
          "indigo-*",
          "purple-*",
          "violet-*",
          "text-gray-400",
          "transition-all",
        ],
        forbidEmojiIcons: true,
      },
      wideGamut: {
        strategy: "@supports (color: color(display-p3 1 1 1)) progressive enhancement",
        accentChromaBoost: P3_ACCENT_BOOST,
        note: "sRGB values remain the default; the accent boost is kept only when on-accent text stays at or above 4.5:1.",
      },
      light: {
        tokens: light.tokens,
        scale: {
          neutral: light.scale.neutral,
          accent: light.scale.accent,
          borderSubtle: light.scale.borderSubtle,
          apca: light.scale.apca,
        },
      },
      dark: {
        tokens: dark.tokens,
        scale: {
          neutral: dark.scale.neutral,
          accent: dark.scale.accent,
          borderSubtle: dark.scale.borderSubtle,
          apca: dark.scale.apca,
        },
      },
      selfHealLedger: healed.ledger,
    },
    null,
    2,
  );

  const aiLockRules = `# Focus Zero-JS Astro Anti-Drift Lock (${stamp})

When editing or extending this project in Cursor, Claude Code, Replit, or Windsurf, obey these measured UI/UX invariants:

1. **Locked tokens, no invented colors:** Style backgrounds, cards, borders, text, and actions exclusively with the CSS custom properties in \`src/styles/tokens.css\` (\`--bg\`, \`--surface\`, \`--ink\`, \`--muted\`, \`--accent\`, \`--on-accent\`, \`--border-subtle\`, \`--shadow-card\`). Never add hex, rgb, or oklch literals in components, and never introduce default \`indigo-*\`, \`purple-*\`, \`violet-*\`, or low-contrast \`text-gray-400\` utilities.
2. **Zero client JavaScript by default:** Do not add \`<script>\` tags, \`client:*\` directives, or React/Vue/Svelte integrations unless the owner explicitly asks. Use native HTML first: \`<details>\` for menus and FAQs, the \`popover\` attribute with \`popovertarget\` for dialogs, and CSS \`:has()\` for state.
3. **Light & Dark twin integrity:** \`data-theme="light"\`, \`"dark"\`, and \`"auto"\` are each solved for >= 4.5:1 WCAG 2.2 and >= 60/75 Lc APCA contrast. The Display-P3 \`@supports\` blocks mirror the sRGB blocks one-for-one; edit both together. Never hardcode \`text-white\` or \`bg-black\`.
4. **Concentric geometry:** Outer cards use \`var(--radius-outer)\` (${baseTokens.radius}px); nested inner controls MUST use \`var(--radius-inner)\` (${innerRadius}px).
5. **Ergonomics:** Every \`<a>\`, \`<button>\`, and \`<summary>\` keeps \`min-h-11\` (>= 44px) and a visible \`:focus-visible\` outline. Keep the \`prefers-reduced-motion\` guard. Never use \`transition-all\`.
6. **Authentic owner copy, always escaped:** Keep owner text in \`src/data/page-content.ts\` and render it with \`{expressions}\` (Astro escapes them). Never use \`set:html\` with owner copy. Never invent testimonials, prices, metrics, or stock marketing words (\`seamless\`, \`elevate\`, \`unleash\`, \`supercharge\`, \`next-generation\`).
`;

  const readmeMd = `# ${brand} — Focus Zero-JS Astro + Tailwind Starter

Generated from **${stamp}**. Static Astro 5 pages styled with Tailwind v4 and a paired Light/Dark perceptual \`OKLCH\` token twin, with Display-P3 wide-gamut colors for screens that support them. It ships **no client JavaScript**.

## Quick start

\`\`\`bash
npm install
npm run dev
\`\`\`

\`npm run build\` writes plain HTML and CSS to \`dist/\`, ready for any static host.

## Included files
- \`src/styles/tokens.css\` — Light & Dark twin variables, Display-P3 \`@supports\` overrides, fluid \`clamp()\` type, view transitions, and reduced-motion guards.
- \`src/data/page-content.ts\` — Owner copy, rendered through escaped Astro expressions.
- \`src/layouts/Base.astro\` — Document shell, fonts, skip link.
- \`src/components/SiteHeader.astro\` — Desktop navigation plus a native \`<details>\` mobile menu.
- \`src/components/Hero.astro\`, \`src/components/Faq.astro\` — Introduction and native \`<details>\` FAQ.
- \`src/components/Dialog.astro\` — Native \`popover\` dialog (opened with \`popovertarget\`), used for the theme picker.
- \`src/pages/index.astro\` — The page. Sections without content are left out.
- \`DESIGN-LOCK.json\`, \`CLAUDE.md\`, and \`.cursor/rules/focus-ui-lock.mdc\` — Anti-drift guardrails for AI coding assistants.

## Browser notes
The theme picker uses \`popover\` and CSS \`:has()\` (current Chrome, Edge, Safari, Firefox). In older browsers the page still follows its default theme.

${
  healed.unresolved.length
    ? `## Review before publishing\n${healed.unresolved.map((u) => `- ${u}`).join("\n")}\n`
    : ""
}`;

  return {
    "package.json": packageJson,
    "tsconfig.json": tsconfigJson,
    "astro.config.mjs": astroConfig,
    "src/styles/tokens.css": tokensCss,
    "src/data/page-content.ts": pageContentTs,
    "src/layouts/Base.astro": baseAstro,
    "src/components/SiteHeader.astro": siteHeaderAstro,
    "src/components/Hero.astro": heroAstro,
    "src/components/Faq.astro": faqAstro,
    "src/components/Dialog.astro": dialogAstro,
    "src/pages/index.astro": indexAstro,
    "DESIGN-LOCK.json": designLockJson,
    "CLAUDE.md": aiLockRules,
    ".cursor/rules/focus-ui-lock.mdc": `---\ndescription: Focus zero-JS Astro token and ergonomic UI lock\nglobs: src/**/*.{astro,ts,css}\nalwaysApply: true\n---\n\n${aiLockRules}`,
    "README.md": readmeMd,
  };
}

/** Alias matching the task naming: build the Astro kit's file map. */
export const buildAstroKitFiles = generateAstroKitFiles;

export const ASTRO_KIT_REQUIRED_FILES: readonly string[] = [
  "package.json",
  "tsconfig.json",
  "astro.config.mjs",
  "src/styles/tokens.css",
  "src/data/page-content.ts",
  "src/layouts/Base.astro",
  "src/components/SiteHeader.astro",
  "src/components/Hero.astro",
  "src/components/Faq.astro",
  "src/components/Dialog.astro",
  "src/pages/index.astro",
  "DESIGN-LOCK.json",
  "CLAUDE.md",
  ".cursor/rules/focus-ui-lock.mdc",
  "README.md",
];

const OWNER_COPY_FILES = new Set(["src/data/page-content.ts", "README.md"]);

export function validateAstroKitFiles(files: AstroKitFiles): string[] {
  const errors: string[] = [];
  for (const path of ASTRO_KIT_REQUIRED_FILES) {
    if (!files[path]?.trim()) errors.push(`Missing required starter file: ${path}`);
  }

  for (const [path, body] of Object.entries(files)) {
    // Owner copy files may legitimately contain any word the owner typed.
    if (!OWNER_COPY_FILES.has(path) && /reverie/i.test(body))
      errors.push(`${path} mentions the Focus studio mascot`);
    if (/javascript:/i.test(body)) errors.push(`${path} contains a javascript: URL`);
    if (path.endsWith(".astro")) {
      if (/<script/i.test(body)) errors.push(`${path} ships a <script> tag`);
      if (/\bclient:(load|idle|visible|only|media)\b/.test(body))
        errors.push(`${path} hydrates a client island`);
      if (/set:html/.test(body)) errors.push(`${path} uses set:html`);
    }
    if (path.endsWith(".json")) {
      try {
        JSON.parse(body);
      } catch {
        errors.push(`${path} is not valid JSON`);
      }
    }
    if (path.endsWith(".css")) {
      const opens = (body.match(/\{/g) ?? []).length;
      const closes = (body.match(/\}/g) ?? []).length;
      if (opens !== closes) errors.push(`${path} has unbalanced CSS braces`);
      if (/undefined|NaN/.test(body)) errors.push(`${path} contains an invalid computed token`);
    }
  }

  if (files["package.json"]) {
    try {
      const pkg = JSON.parse(files["package.json"]) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      for (const framework of ["react", "react-dom", "vue", "svelte", "preact", "solid-js"]) {
        if (deps[framework]) errors.push(`package.json adds a client framework: ${framework}`);
      }
    } catch {
      /* caught by JSON check above */
    }
  }

  if (files["DESIGN-LOCK.json"]) {
    try {
      const lock = JSON.parse(files["DESIGN-LOCK.json"]) as {
        light: { tokens: Tokens };
        dark: { tokens: Tokens };
      };
      for (const [mode, palette] of [
        ["light", lock.light.tokens],
        ["dark", lock.dark.tokens],
      ] as const) {
        if (contrast(palette.ink, palette.bg) < 4.5)
          errors.push(`${mode} twin ink/bg contrast fell below 4.5:1`);
        if (contrast(palette.ink, palette.surface) < 4.5)
          errors.push(`${mode} twin ink/surface contrast fell below 4.5:1`);
        if (contrast(palette.muted, palette.bg) < 4.5)
          errors.push(`${mode} twin muted/bg contrast fell below 4.5:1`);
        if (contrast(palette.muted, palette.surface) < 4.5)
          errors.push(`${mode} twin muted/surface contrast fell below 4.5:1`);
        if (contrast(palette.accentInk, palette.accent) < 4.5)
          errors.push(`${mode} twin accentInk/accent contrast fell below 4.5:1`);
      }
    } catch {
      /* caught by JSON check above */
    }
  }

  return errors;
}

export async function buildAstroKitZip(
  tokens: Tokens,
  content: Content,
  settings: PageSettings,
): Promise<Blob> {
  const files = generateAstroKitFiles(tokens, content, settings);
  const errors = validateAstroKitFiles(files);
  if (errors.length > 0) {
    throw new Error(`The Astro starter kit failed validation: ${errors.join("; ")}`);
  }
  const zip = new JSZip();
  for (const [path, body] of Object.entries(files)) {
    zip.file(path, body);
  }
  return zip.generateAsync({ type: "blob" });
}
