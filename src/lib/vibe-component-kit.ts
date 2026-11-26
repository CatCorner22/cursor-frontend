// Compiles a runnable React 19 + TypeScript + Vite + Tailwind v4 component project
// from Focus's Tokens, Content, and PageSettings—paired with Light/Dark perceptual
// OKLCH twins and Vibe-Coding Anti-Drift lockfiles for Cursor, Claude Code & Replit.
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
import { fontLinkTags, fontStack } from "./fonts";
import { designId } from "./launch";
import { compileColorScale } from "./oklch-scale";
import type { PageSettings } from "./page-settings";
import { healVibeDesign, synthesizePolarityTwin } from "./ui-self-healer";

export type ComponentKitFiles = Record<string, string>;

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Escapes characters that could break HTML/script contexts while staying valid TS/JSON. */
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
    /[<>"'`\\]/.test(raw) ||
    /%(?:0a|0d)/i.test(raw)
  ) {
    return null;
  }
  if (/^mailto:/i.test(raw)) {
    return /^mailto:[a-z0-9.!#$%&*+/=?^_{}|~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(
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

export function generateComponentKitFiles(
  inputTokens: Tokens,
  content: Content,
  settings: PageSettings,
): ComponentKitFiles {
  const healed = healVibeDesign(normalizeTokens(inputTokens), content, settings);
  const baseTokens = healed.tokens;
  const twinTokens = synthesizePolarityTwin(baseTokens);
  const baseScale = compileColorScale(baseTokens);
  const twinScale = compileColorScale(twinTokens);

  const lightTokens = baseScale.polarity === "light" ? baseTokens : twinTokens;
  const darkTokens = baseScale.polarity === "light" ? twinTokens : baseTokens;
  const lightScale = baseScale.polarity === "light" ? baseScale : twinScale;
  const darkScale = baseScale.polarity === "light" ? twinScale : baseScale;
  const defaultPolarity = baseScale.polarity;

  const fluid = coupledFluidTypography(baseTokens);
  const stamp = `Focus design ${designId(baseTokens)}`;
  const brand = content.brand.trim() || "Untitled project";
  const headline = content.headline.trim() || brand;
  const sub = content.sub.trim();
  const actionHref = safeActionHref(settings.actionUrl);
  const features = getAuthoredFeatures(content.features);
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
  const ctaLabel = actionHref ? content.cta.trim() || "Continue" : "Explore details";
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
      name: "focus-react-component-kit",
      private: true,
      version: "0.1.0",
      type: "module",
      scripts: {
        dev: "vite",
        build: "tsc --noEmit && vite build",
        preview: "vite preview",
      },
      dependencies: {
        react: "^19.0.0",
        "react-dom": "^19.0.0",
      },
      devDependencies: {
        "@tailwindcss/vite": "^4.1.0",
        "@types/react": "^19.0.0",
        "@types/react-dom": "^19.0.0",
        tailwindcss: "^4.1.0",
        typescript: "^5.8.0",
        vite: "^6.3.0",
        "@vitejs/plugin-react": "^4.4.0",
      },
    },
    null,
    2,
  );

  const tsconfigJson = JSON.stringify(
    {
      compilerOptions: {
        target: "ES2022",
        lib: ["ES2022", "DOM", "DOM.Iterable"],
        module: "ESNext",
        moduleResolution: "Bundler",
        jsx: "react-jsx",
        strict: true,
        noEmit: true,
        skipLibCheck: true,
      },
      include: ["src"],
    },
    null,
    2,
  );

  const viteConfigTs = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
`;

  const fontTags = fontLinkTags([baseTokens.headingFont, baseTokens.bodyFont]);
  const indexHtml = `<!doctype html>
<html lang="en" data-theme="${defaultPolarity}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="generator" content="${escapeHtml(stamp)}" />
    <meta name="description" content="${escapeHtml(sub || headline)}" />
    ${fontTags}
    <title>${escapeHtml(brand)} — ${escapeHtml(headline)}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

  const tokensCss = `/* ${stamp} — Perceptual OKLCH Light + Dark Twin System */
@import "tailwindcss";

:root,
:root[data-theme="light"] {
  color-scheme: light;
  --bg: ${lightTokens.bg};
  --surface: ${lightTokens.surface};
  --surface-hover: ${lightScale.surfaceHover};
  --ink: ${lightTokens.ink};
  --muted: ${lightTokens.muted};
  --accent: ${lightTokens.accent};
  --accent-hover: ${lightScale.accentHover};
  --on-accent: ${lightTokens.accentInk};
  --border-subtle: ${lightScale.borderSubtle};
  --border-control: ${lightScale.borderControl};
  --border-strong: ${lightScale.borderStrong};
  --shadow-subtle: ${lightScale.elevationSubtle};
  --shadow-card: ${lightScale.elevationCard};
  --font-heading: ${fontStack(baseTokens.headingFont)};
  --font-body: ${fontStack(baseTokens.bodyFont)};
  --radius-outer: ${baseTokens.radius}px;
  --radius-inner: ${innerRadius}px;
  --space-scale: ${spaceMultiplier};
  --type-display: ${fluid.displayCss};
  --type-h2: ${fluid.h2Css};
  --type-lead: ${fluid.leadCss};
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --bg: ${darkTokens.bg};
  --surface: ${darkTokens.surface};
  --surface-hover: ${darkScale.surfaceHover};
  --ink: ${darkTokens.ink};
  --muted: ${darkTokens.muted};
  --accent: ${darkTokens.accent};
  --accent-hover: ${darkScale.accentHover};
  --on-accent: ${darkTokens.accentInk};
  --border-subtle: ${darkScale.borderSubtle};
  --border-control: ${darkScale.borderControl};
  --border-strong: ${darkScale.borderStrong};
  --shadow-subtle: ${darkScale.elevationSubtle};
  --shadow-card: ${darkScale.elevationCard};
}

@media (prefers-color-scheme: dark) {
  :root[data-theme="auto"] {
    color-scheme: dark;
    --bg: ${darkTokens.bg};
    --surface: ${darkTokens.surface};
    --surface-hover: ${darkScale.surfaceHover};
    --ink: ${darkTokens.ink};
    --muted: ${darkTokens.muted};
    --accent: ${darkTokens.accent};
    --accent-hover: ${darkScale.accentHover};
    --on-accent: ${darkTokens.accentInk};
    --border-subtle: ${darkScale.borderSubtle};
    --border-control: ${darkScale.borderControl};
    --border-strong: ${darkScale.borderStrong};
    --shadow-subtle: ${darkScale.elevationSubtle};
    --shadow-card: ${darkScale.elevationCard};
  }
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

h1, h2, h3 {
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
  transition: transform 110ms cubic-bezier(0.16, 1, 0.3, 1), background-color 150ms ease-out;
}

.focus-cta:hover {
  background: var(--accent-hover);
}

.focus-cta:active {
  transform: scale(0.98);
}

a:focus-visible,
button:focus-visible,
summary:focus-visible {
  outline: 3px solid var(--ink);
  outline-offset: 4px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition: none;
    animation: none;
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
  .focus-card {
    border: 1px solid CanvasText;
  }
}
`;

  const pageContentTs = `export type PageMetric = { value: string; label: string };
export type PagePlan = { name: string; price: string; detail: string };
export type PageFaq = { question: string; answer: string };
export type PageFeature = { title: string; body: string };

export const PAGE_CONTENT = ${safeTsJson(pageData)} as const;
`;

  const themeSwitchTsx = `import { useEffect, useState } from "react";
import { PAGE_CONTENT } from "../data/page-content";

export type ThemeMode = "light" | "dark" | "auto";
const STORAGE_KEY = "focus:polarity-mode";

export function ThemePolaritySwitch() {
  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark" || saved === "auto") return saved;
    } catch {
      /* storage optional */
    }
    return PAGE_CONTENT.defaultPolarity;
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      /* storage optional */
    }
  }, [mode]);

  return (
    <div
      role="group"
      aria-label="Color theme polarity"
      className="inline-flex items-center rounded-[var(--radius-outer)] border border-[var(--border-subtle)] bg-[var(--surface)] p-1"
    >
      {(["light", "dark", "auto"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={mode === option}
          onClick={() => setMode(option)}
          className={\`min-h-11 min-w-11 rounded-[var(--radius-inner)] px-3 text-xs font-medium capitalize transition-colors \${
            mode === option
              ? "bg-[var(--accent)] text-[var(--on-accent)]"
              : "text-[var(--muted)] hover:text-[var(--ink)]"
          }\`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
`;

  const siteHeaderTsx = `import { useEffect, useRef, useState } from "react";
import { PAGE_CONTENT } from "../data/page-content";
import { ThemePolaritySwitch } from "./ThemePolaritySwitch";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const navItems = [
    ...(PAGE_CONTENT.metrics.length ? [{ href: "#metrics", label: "Key facts" }] : []),
    ...(PAGE_CONTENT.features.length ? [{ href: "#details", label: "Details" }] : []),
    ...(PAGE_CONTENT.plans.length ? [{ href: "#plans", label: "Options" }] : []),
    ...(PAGE_CONTENT.faqs.length ? [{ href: "#faq", label: "Questions" }] : []),
  ];

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="border-b border-[var(--border-subtle)] py-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-3 text-xl font-semibold text-[var(--ink)] no-underline"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          <span
            aria-hidden="true"
            className="inline-block size-4 rounded-full border-4 border-[var(--accent)]"
          />
          <span>{PAGE_CONTENT.brand}</span>
        </a>

        <div className="hidden items-center gap-5 md:flex">
          <nav aria-label="Main" className="flex items-center gap-5">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center text-sm text-[var(--ink)] no-underline hover:underline"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <ThemePolaritySwitch />
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemePolaritySwitch />
          {navItems.length > 0 && (
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-site-menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-[var(--radius-outer)] border border-[var(--border-control)] bg-[var(--surface)] px-3.5 text-sm font-medium"
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          )}
        </div>
      </div>

      {menuOpen && navItems.length > 0 && (
        <nav
          id="mobile-site-menu"
          aria-label="Mobile navigation"
          className="focus-card mt-4 grid divide-y divide-[var(--border-subtle)] rounded-[var(--radius-outer)] border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-2 shadow-[var(--shadow-card)] md:hidden"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-12 items-center text-sm font-medium text-[var(--ink)] no-underline"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
`;

  const pageSectionsTsx = `import { useState } from "react";
import { PAGE_CONTENT } from "../data/page-content";

export function HeroSection() {
  return (
    <section aria-label="Introduction" className="py-14 md:py-20">
      <p className="mb-5 text-sm text-[var(--muted)]">{PAGE_CONTENT.brand}</p>
      <h1 className="font-semibold">{PAGE_CONTENT.headline}</h1>
      {PAGE_CONTENT.sub && (
        <p className="mt-6 text-[var(--muted)]" style={{ fontSize: "var(--type-lead)" }}>
          {PAGE_CONTENT.sub}
        </p>
      )}
      {PAGE_CONTENT.actionHref && (
        <div className="mt-8 flex flex-wrap gap-4">
          <a href={PAGE_CONTENT.actionHref} className="focus-cta">
            <span>{PAGE_CONTENT.ctaLabel}</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      )}
    </section>
  );
}

export function MetricsStrip() {
  if (!PAGE_CONTENT.metrics.length) return null;
  return (
    <section
      id="metrics"
      aria-label="Key facts"
      className="grid gap-6 border-t border-[var(--border-subtle)] py-10 sm:grid-cols-2 lg:grid-cols-4"
    >
      {PAGE_CONTENT.metrics.map((metric, idx) => (
        <div key={idx} className="space-y-1">
          <p
            className="text-3xl font-semibold tabular-nums"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {metric.value}
          </p>
          <p className="text-sm text-[var(--muted)]">{metric.label}</p>
        </div>
      ))}
    </section>
  );
}

export function OfferingsSection() {
  if (!PAGE_CONTENT.features.length) return null;
  return (
    <section
      id="details"
      aria-labelledby="details-heading"
      className="border-t border-[var(--border-subtle)] py-14"
    >
      <div className="mb-10">
        <p className="text-sm tabular-nums text-[var(--muted)]">02 / Details</p>
        <h2 id="details-heading" className="mt-2 font-semibold">
          A closer look.
        </h2>
      </div>
      <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
        {PAGE_CONTENT.features.map((feature, idx) => (
          <article
            key={idx}
            className="grid gap-4 py-8 md:grid-cols-[4rem_minmax(0,0.9fr)_minmax(0,1.3fr)]"
          >
            <span className="text-sm tabular-nums text-[var(--muted)]">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <h3 className="text-xl font-semibold">{feature.title || \`Detail \${idx + 1}\`}</h3>
            {feature.body && <p className="text-[var(--muted)]">{feature.body}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}

export function PlansGrid() {
  if (!PAGE_CONTENT.plans.length) return null;
  return (
    <section
      id="plans"
      aria-labelledby="plans-heading"
      className="border-t border-[var(--border-subtle)] py-14"
    >
      <div className="mb-10">
        <p className="text-sm tabular-nums text-[var(--muted)]">Options</p>
        <h2 id="plans-heading" className="mt-2 font-semibold">
          Options &amp; rates.
        </h2>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {PAGE_CONTENT.plans.map((plan, idx) => (
          <article
            key={idx}
            className="focus-card flex flex-col gap-3 rounded-[var(--radius-outer)] border border-[var(--border-subtle)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
          >
            <h3 className="text-xl font-semibold">{plan.name}</h3>
            {plan.price && (
              <p
                className="text-2xl font-semibold tabular-nums"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                {plan.price}
              </p>
            )}
            {plan.detail && <p className="text-sm text-[var(--muted)]">{plan.detail}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  if (!PAGE_CONTENT.faqs.length) return null;
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-t border-[var(--border-subtle)] py-14"
    >
      <div className="mb-10">
        <p className="text-sm tabular-nums text-[var(--muted)]">Questions</p>
        <h2 id="faq-heading" className="mt-2 font-semibold">
          Common questions.
        </h2>
      </div>
      <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
        {PAGE_CONTENT.faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          const panelId = \`faq-panel-\${idx}\`;
          return (
            <div key={idx}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-12 w-full items-center justify-between gap-4 py-5 text-left text-lg font-medium"
                >
                  <span>{faq.question}</span>
                  <span aria-hidden="true" className="font-mono text-xl">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
              </h3>
              {isOpen && (
                <div id={panelId} className="pb-6 text-[var(--muted)]">
                  <p>{faq.answer}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function QuoteSection() {
  if (!PAGE_CONTENT.quote) return null;
  return (
    <section
      aria-label="Supplied quotation"
      className="focus-card my-10 rounded-[var(--radius-outer)] border border-[var(--border-subtle)] bg-[var(--surface)] p-8 shadow-[var(--shadow-card)] md:p-12"
    >
      <blockquote
        className="text-2xl leading-snug md:text-3xl"
        style={{ fontFamily: "var(--font-heading)", maxInlineSize: "36ch" }}
      >
        <p>{PAGE_CONTENT.quote}</p>
      </blockquote>
    </section>
  );
}
`;

  const appTsx = `import { PAGE_CONTENT } from "./data/page-content";
import { SiteHeader } from "./components/SiteHeader";
import {
  FaqAccordion,
  HeroSection,
  MetricsStrip,
  OfferingsSection,
  PlansGrid,
  QuoteSection,
} from "./components/PageSections";

export function App() {
  return (
    <div id="top" className="mx-auto max-w-[1360px] px-5 md:px-12">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-[var(--bg)]"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <HeroSection />
        <MetricsStrip />
        <OfferingsSection />
        <PlansGrid />
        <FaqAccordion />
        <QuoteSection />
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] py-8 text-sm text-[var(--muted)]">
        <span>{PAGE_CONTENT.brand}</span>
        <a href="#top" className="inline-flex min-h-11 items-center text-[var(--ink)]">
          Back to top ↑
        </a>
      </footer>
    </div>
  );
}
`;

  const mainTsx = `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
`;

  const designLockJson = JSON.stringify(
    {
      schema: "focus-vibe-lock-v1",
      stamp,
      invariants: {
        minWcagContrast: 4.5,
        minApcaBodyLc: 75,
        minApcaMutedLc: 60,
        minTouchTargetPx: 44,
        maxReadingMeasureCh: 65,
        outerRadiusPx: baseTokens.radius,
        concentricInnerRadiusPx: innerRadius,
        forbidTailwindDefaults: [
          "indigo-*",
          "purple-*",
          "violet-*",
          "text-gray-400",
          "transition-all",
        ],
        forbidEmojiIcons: true,
      },
      light: {
        tokens: lightTokens,
        scale: {
          neutral: lightScale.neutral,
          accent: lightScale.accent,
          borderSubtle: lightScale.borderSubtle,
          apca: lightScale.apca,
        },
      },
      dark: {
        tokens: darkTokens,
        scale: {
          neutral: darkScale.neutral,
          accent: darkScale.accent,
          borderSubtle: darkScale.borderSubtle,
          apca: darkScale.apca,
        },
      },
      selfHealLedger: healed.ledger,
    },
    null,
    2,
  );

  const aiLockRules = `# Focus Vibe-Coding Anti-Drift Lock (${stamp})

When editing or extending this project in Cursor, Claude Code, Replit, or Windsurf, obey these measured UI/UX invariants:

1. **Perceptual OKLCH Tokens Only:** Style backgrounds, cards, borders, text, and actions exclusively with the CSS custom properties in \`src/styles/tokens.css\` (\`--bg\`, \`--surface\`, \`--ink\`, \`--muted\`, \`--accent\`, \`--on-accent\`, \`--border-subtle\`, \`--shadow-card\`). Never introduce default \`indigo-*\`, \`purple-*\`, \`violet-*\`, or low-contrast \`text-gray-400\` utilities.
2. **Light & Dark Polarity Twin Integrity:** Both \`data-theme="light"\` and \`data-theme="dark"\` are solved for >= 4.5:1 WCAG 2.2 and >= 60/75 Lc APCA contrast. Never hardcode \`text-white\` or \`bg-black\` on components.
3. **Concentric Geometry:** Outer cards use \`var(--radius-outer)\` (${baseTokens.radius}px); nested inner controls inside padded cards MUST use \`var(--radius-inner)\` (${innerRadius}px).
4. **Fitts's Law & Keyboard Ergonomics:** Every interactive \`<button>\` and \`<a>\` must maintain \`min-h-11\` (>= 44px), visible \`:focus-visible\` outlines, Escape-to-close on overlays, and \`prefers-reduced-motion\` guards. Never use \`<div onClick>\` or \`transition-all\`.
5. **Authentic Owner Copy:** Keep owner data in \`src/data/page-content.ts\`. Never invent testimonials, prices, metrics, or stock AI marketing words (\`seamless\`, \`elevate\`, \`unleash\`, \`supercharge\`, \`next-generation\`).
`;

  const readmeMd = `# ${brand} — Focus Runnable React + Tailwind Kit

Generated from **${stamp}** with paired Light/Dark perceptual \`OKLCH\` scales, coupled fluid typography, keyboard-accessible mobile navigation, and AI anti-drift lockfiles.

## Quick start

\`\`\`bash
npm install
npm run dev
\`\`\`

## Included files
- \`src/styles/tokens.css\` — Compiled 12-step perceptual \`OKLCH\` Light & Dark twin variables, fluid \`clamp()\` type hierarchy, Step-6 hairline borders, and tactile press physics.
- \`src/data/page-content.ts\` — Strictly typed owner copy (rendered as safe React text nodes, never raw HTML).
- \`src/components/ThemePolaritySwitch.tsx\` — Accessible Light / Dark / Auto polarity switch.
- \`src/components/SiteHeader.tsx\` — Desktop + Escape-safe mobile navigation drawer.
- \`src/components/PageSections.tsx\` — Modular Hero, Key Facts, Offerings, Options/Pricing, FAQ Accordion, and Quote components.
- \`DESIGN-LOCK.json\`, \`CLAUDE.md\`, and \`.cursor/rules/focus-ui-lock.mdc\` — Anti-drift guardrails that keep AI coding assistants locked to your perceptual tokens and ergonomic floors.

${
  healed.unresolved.length
    ? `## Review before publishing\n${healed.unresolved.map((u) => `- ${u}`).join("\n")}\n`
    : ""
}`;

  return {
    "package.json": packageJson,
    "tsconfig.json": tsconfigJson,
    "vite.config.ts": viteConfigTs,
    "index.html": indexHtml,
    "src/styles/tokens.css": tokensCss,
    "src/data/page-content.ts": pageContentTs,
    "src/components/ThemePolaritySwitch.tsx": themeSwitchTsx,
    "src/components/SiteHeader.tsx": siteHeaderTsx,
    "src/components/PageSections.tsx": pageSectionsTsx,
    "src/App.tsx": appTsx,
    "src/main.tsx": mainTsx,
    "DESIGN-LOCK.json": designLockJson,
    "CLAUDE.md": aiLockRules,
    ".cursor/rules/focus-ui-lock.mdc": `---\ndescription: Focus perceptual OKLCH and ergonomic UI lock\nglobs: src/**/*.{ts,tsx,css}\nalwaysApply: true\n---\n\n${aiLockRules}`,
    "README.md": readmeMd,
  };
}

export function validateComponentKitFiles(files: ComponentKitFiles): string[] {
  const errors: string[] = [];
  const required = [
    "package.json",
    "tsconfig.json",
    "vite.config.ts",
    "index.html",
    "src/styles/tokens.css",
    "src/data/page-content.ts",
    "src/components/ThemePolaritySwitch.tsx",
    "src/components/SiteHeader.tsx",
    "src/components/PageSections.tsx",
    "src/App.tsx",
    "src/main.tsx",
    "DESIGN-LOCK.json",
    "CLAUDE.md",
    ".cursor/rules/focus-ui-lock.mdc",
    "README.md",
  ];

  for (const path of required) {
    if (!files[path]?.trim()) errors.push(`Missing required starter file: ${path}`);
  }

  for (const [path, body] of Object.entries(files)) {
    if (/dangerouslySetInnerHTML/.test(body)) {
      errors.push(`${path} contains forbidden dangerouslySetInnerHTML`);
    }
    if (/javascript:/i.test(body)) {
      errors.push(`${path} contains a javascript: URL`);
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

export async function buildComponentKitZip(
  tokens: Tokens,
  content: Content,
  settings: PageSettings,
): Promise<Blob> {
  const files = generateComponentKitFiles(tokens, content, settings);
  const errors = validateComponentKitFiles(files);
  if (errors.length > 0) {
    throw new Error(`The React component kit failed validation: ${errors.join("; ")}`);
  }
  const zip = new JSZip();
  for (const [path, body] of Object.entries(files)) {
    zip.file(path, body);
  }
  return zip.generateAsync({ type: "blob" });
}
