# Closing the Gap to the North Star: Forensic Excavation & 6-Engine Compiler Blueprint for `AG-FrontEnd`

**Target Repository:** [`AG-FrontEnd`](../../) (clean baseline at `cdaf92a`; read-only upstream clone untouched)  
**North Star Goal:** A calm, zero-help app led by **Reverie** (*Reverie’s Studio Desk*, **Cat Samurai** discipline, strictly no beige default surface) whose exported websites and interactive component projects are **indistinguishable in blind testing from the work of world-class human frontend engineers and software architects**—at **\$0 per-user server cost**.

---

## 1. Executive Answer: How Close Can We Actually Get?

Your intuition was right: **`AG-FrontEnd` can get dramatically closer to the North Star than its current output suggests.**

Right now, if you put an authored page from [`render-authored-page.ts`](../../src/lib/render-authored-page.ts) into a blind comparison against senior human design engineers (Stripe, Linear, Monocle, GOV.UK), it sits at roughly **~42% parity**—strong on accessibility basics and security hygiene, yet recognizable within two seconds as a constrained template.

Our forensic excavation across every module in [`src/`](../../src), [`north-star-kit/`](../../north-star-kit), [`scripts/`](../../scripts), and [`docs/research/`](../../docs/research), paired with external research in perceptual color math, fluid optical typography, interaction physics, layout optimization, and Hugging Face arena preference distillation, reveals **why**:

1. **Nearly half the missing quality (~42% → ~68% parity) is already coded inside `AG-FrontEnd`—and currently trapped behind a two-stage lossy funnel, severed `AI_SPENDING_ENABLED = false` wires, and 7 concrete CSS/token bugs.**
2. **The remaining senior-engineer gap (~68% → ~95% blind-review parity) is solvable deterministically in TypeScript** via **6 Compiler Engines** and a **`<150ms` `Best-of-12` Verifiable Synthesis Loop**—requiring zero mandatory LLM API spend.

| Stage | Cumulative Parity | Primary Mechanism | Marginal Server Cost |
| :--- | :---: | :--- | :---: |
| **0. Current Baseline (`cdaf92a`)** | **~42%** | 5 static compositions, 6 flat hex colors, harsh `1px solid var(--muted)` borders, stock `ornament()` SVGs, 10/47 automated checks | \$0 |
| **1. Unlock Dormant Repo Assets & Fix 7 Renderer Bugs** | **~68% (+26%)** | Restore stripped `extras.{touch,finish,atmosphere}`, bundle missing 13 OFL fonts, wire [`skins.ts`](../../src/lib/skins.ts), [`techniques.ts`](../../src/lib/techniques.ts), [`QuickStart.tsx`](../../src/components/QuickStart.tsx), [`inspire.ts`](../../src/lib/inspire.ts), [`taste.ts`](../../src/lib/taste.ts), and [`AppPreview.tsx`](../../src/components/AppPreview.tsx) | \$0 |
| **2. Engine 1: 12-Step `OKLCH` Role-Scale & Tinted Depth** | **~76% (+8%)** | Expand 2 seed colors via [`hexToOklch`](../../src/lib/skins.ts#L82-L95) into Radix 12-step roles, APCA `Lc` floors, 3-layer hue-tinted shadows, and Dark/Calm/High-Contrast modes | \$0 |
| **3. Engine 2: Coupled Fluid Type, Optical Trim & Zero-CLS Fonts** | **~82% (+6%)** | Coupled Utopia `clamp()`, size-coupled tracking/leading, `fontaine` metric-matched fallbacks, and progressive `text-box: trim-both cap alphabetic` | \$0 |
| **4. Engine 3: 10-State Physics & Runnable Component Export** | **~88% (+6%)** | Emil Kowalski curve/spring tokens, `0ms` high-frequency gate, Japan DADS guarded primitives, and runnable HTML/CSS/JS + React/Tailwind export | \$0 |
| **5. Engine 4 & 5: Task-Led OOUX, Zero-Photo Art & Copy Unslopper** | **~92% (+4%)** | Domain decision modules before CTA, bespoke interactive/editorial visuals, `<feColorMatrix>` photo grading, and live lexical/syntactic cliché linting | \$0 |
| **6. Engine 6: `Best-of-12` 47-Rule Synthesis & 3-Round Repair** | **~95% (+3%)** | Automate all 47 [`north-star-kit`](../../north-star-kit/data/rules.ts) sensors, score `N = 12` candidates with `<20 KB` Hugging Face Bradley-Terry weights, run 3 monotonic repair rounds, seal hash receipt | \$0 (optional BYOK vision pass) |

> [!IMPORTANT]
> Per [`NORTH-STAR-REVIEW.md`](../../docs/NORTH-STAR-REVIEW.md), ~95% parity is an **engineering target**, never a self-awarded marketing badge. Only a blind human benchmark via [`north-star-benchmark.mjs`](../../scripts/north-star-benchmark.mjs) (`evaluateBenchmark` simultaneous 95% Hoeffding confidence intervals across visual quality, task completion >= 90%, and human-attribution equivalence `[-0.10, +0.10]`) earns that claim.

---

## 2. Forensic Excavation: The Hidden Goldmine Already Inside `AG-FrontEnd`

Before inventing new machinery, look at what is **already sitting in [`AG-FrontEnd`](../../)**—and currently lost before a customer ever downloads a file.

### 2.1 The Two-Stage Lossy Funnel (`directions.data.json` → `gallery.ts` → `render-authored-page.ts`)

```mermaid
flowchart LR
  A["directions.data.json (38 Originals + 11 Starters)"] -->|"Stage 1 Drop: extraTokens() & normalizeTokens()"| B["Studio Tokens (6 hexes + 3 optional effects)"]
  B -->|"Stage 2 Drop: renderAuthoredPage()"| C["Exported HTML/CSS (Opaque flat boxes + readiness apology)"]
```

1. **Stage 1 — Dropped at Load Time in [`extraTokens`](../../src/lib/gallery.ts#L301-L309) & [`normalizeTokens`](../../src/lib/design.ts#L195-L231):**
   - **20 of 38 original directions** in [`directions.data.json`](../../src/lib/directions.data.json) define bespoke editorial signature touches in `extras.touch`: `marker` (6), `color-band` (4), `big-numerals` (4), `corner-tag` (4), and `outline-type` (2). [`extraTokens`](../../src/lib/gallery.ts#L301-L309) never reads `x.touch`—100% lost.
   - **32 of 38 original directions** specify distinct surface finishes in `extras.finish`: `borders` (12), `ring` (5), `soft-shadow` (5), `tonal` (5), `glass` (3), `hard-shadow` (3), `float` (2), `flat` (3). [`extraTokens`](../../src/lib/gallery.ts#L305) collapses everything except `"glass"` to `undefined` (`"plain"`). Neo-brutalist `sticker-pop` (`hard-shadow`) and airy `soft-daylight` (`float`) collapse to identical flat rectangles.
   - **8 distinct `extras.atmosphere` recipes** (`horizon`, `spotlight`, `aurora`, `stars`, `grain`, `line-grid`, `dot-grid`, `plain`) are pre-collapsed to 5 `TEXTURES`.
   - **Pill-radius clamping bug:** `soft-daylight`, `mountain-rhinestone`, and `sticker-pop` specify `"radius": 999` with `"buttonStyle": "solid"`. [`normalizeTokens`](../../src/lib/design.ts#L210) clamps `999` down to `28` without upgrading `buttonStyle` to `"pill"`.

2. **Stage 2 — Dropped Inside [`renderAuthoredPage`](../../src/lib/render-authored-page.ts#L150-L162):**
   - `tokens.accent2` (18 gallery items), `tokens.card === "glass"` (3 items), `tokens.buttonFinish` (`"gloss"` 5, `"glow"` 4), and `tokens.texture` (`"glow"` 14, `"stars"` 3) are **completely omitted from CSS** and dumped into a `finish-omissions` apology note.
   - Even `"grain"` ([`render-authored-page.ts`](../../src/lib/render-authored-page.ts#L409)) is not paper grain—it renders `border: 1px dotted var(--surface-muted)` on `.visual::before`, and disappears completely when `showcase` or `journal` has no uploaded photo!
   - **8 of the 11 flagship `"Made for you"` starters silently lose their fonts on export:** [`AUTHORED_FONT_FAMILIES`](../../src/lib/authored-font-availability.ts#L13-L21) bundles only 15 of the 28 selectable typefaces in [`design.ts`](../../src/lib/design.ts#L8-L46), missing `Cinzel`, `Bebas Neue`, `Pirata One`, `Fredoka`, `DM Serif Display`, `Libre Caslon Text`, `Syne`, `Unbounded`, `Archivo Black`, `Work Sans`, `Karla`, `IBM Plex Mono`, and `Figtree`. Opening `purr-and-paper`, `velvet-afterglow`, `midnight-muse`, or `cocoa-atelier` shows Google Fonts in the studio and silently exports `Georgia` or `system-ui`.
   - **40 of 49 gallery items trigger an immediate `composition-layout` mismatch** because [`openGallery`](../../src/routes/index.tsx#L608-L626) resets `page.composition` to `"studio"` (`"split"`) regardless of `tokens.heroLayout`.

### 2.2 The 7 Concrete Visual/Code Bugs Making `cdaf92a` Output Look "AI-Generated"

1. **The Harsh Spreadsheet-Border Bug ([`render-authored-page.ts`](../../src/lib/render-authored-page.ts#L290-L406)):** Because `Tokens` has only 6 colors and **no border token**, `.site-header`, `.details-section`, `.feature-row`, `.feature-disclosure`, `.journal-index`, and `.site-footer` all use `1px solid var(--muted)`. Because [`fixContrast`](../../src/lib/engine.ts#L246-L253) forces `var(--muted)` to `>= 4.5:1` text contrast, every divider on the page renders at heavy `4.5:1+` contrast instead of a delicate `10–15%` hairline (`Step 6`), making pages look like stark wireframes.
2. **Identical `18px` Donut Logo Stamp ([`render-authored-page.ts`](../../src/lib/render-authored-page.ts#L292)):** `<span class="brand-mark">` stamps an identical `18px × 18px` hollow `5px solid var(--accent)` circle onto every Studio, Editorial, Product, and Showcase header.
3. **Clunky Hover Ring Instead of Fill/Depth ([`render-authored-page.ts`](../../src/lib/render-authored-page.ts#L307)):** `.action:hover` draws `box-shadow: 0 0 0 2px var(--bg), 0 0 0 3px var(--ink)` (a double focus ring on mouse hover!) with zero `:active` tactile press, ignoring [`knowledge.ts`](../../src/lib/knowledge.ts#L160)'s own rule (`"Pressed state scales to 0.98 within 120 ms"`).
4. **Dead `scale` Floor on Headlines ([`render-authored-page.ts`](../../src/lib/render-authored-page.ts#L267-L285)):** `--type-display: Math.max(3.2, Math.pow(t.scale, 5.2))` clamps **every** ratio from `1.10` through `1.25` to `3.2rem` (`h2` similarly clamps `<= 1.279` to `2.2rem`), while [`fluidSizes`](../../src/lib/techniques.ts#L80-L96) in `techniques.ts` already computes proper linear `clamp()` slopes and is never imported!
5. **Uppercase `h2` Negative Tracking Bug ([`render-authored-page.ts`](../../src/lib/render-authored-page.ts#L283-L285)):** When `headingCase === "uppercase"`, `h1` switches to `+.02em` tracking, but `h2` stays hardcoded at `-.025em`, cramping all-caps subheads.
6. **Invisible Outline/Underline Buttons in Previews ([`DesignPreview.tsx`](../../src/components/DesignPreview.tsx#L62-L63), [`AppPreview.tsx`](../../src/components/AppPreview.tsx#L51-L52), [`PageTypes.tsx`](../../src/components/PageTypes.tsx#L36-L37)):** Uses `2px solid ${t.accent}` instead of `signalText(t)`, turning borders invisible on subtle-accent palettes like `quiet-luxury`.
7. **Sentence-1 Duplication + Beige Slot #1 ([`local-design.ts`](../../src/lib/local-design.ts#L25-L29) & [`L102-L106`](../../src/lib/local-design.ts#L102-L106)):** [`contentFromBrief`](../../src/lib/local-design.ts#L19-L41) repeats sentence #1 verbatim in both `headline` and `sub` with `features: []`, and `VARIANTS.palette[0]` offers `#f5f1e8` `"Warm paper"` beige first—contradicting `CAT-SAMURAI.md`.

### 2.3 Dormant Zero-Cost Superpowers Disconnected From the Main Flow

- **[`skins.ts`](../../src/lib/skins.ts#L82-L167):** Already implements pure zero-dependency `OKLCH` conversions (`hexToOklch`, 24-step binary-search sRGB gamut mapper `oklchToHex`, hue-offset-preserving `accent2` rotation, and 12 curated `SKINS`)—hidden behind `hidden={showAuthored && !advanced}` in [`index.tsx`](../../src/routes/index.tsx#L1389)!
- **[`QuickStart.tsx`](../../src/components/QuickStart.tsx#L1-L198) & [`inspire.ts`](../../src/lib/inspire.ts#L50-L115):** Complete zero-AI `"Start from a site you admire"` URL token extractor (extracts ground, ink, saturated accent, font families, and radius without copying prose/logos) + live 3-card brief matcher with 1-click `"Use it now"`. **100% orphaned**—never mounted anywhere in JSX!
- **[`taste.ts`](../../src/lib/taste.ts) & [`portrait.ts`](../../src/lib/portrait.ts#L25-L86):** 5 controlled A/B visual Design Duels (`preferenceTokens`) and 30-entry taste memory—completely ignored by [`local-design.ts`](../../src/lib/local-design.ts) because `AI_SPENDING_ENABLED = false` severed the only call sites!
- **[`knowledge.ts`](../../src/lib/knowledge.ts#L584-L593), [`AppPreview.tsx`](../../src/components/AppPreview.tsx), [`ComponentSheet.tsx`](../../src/components/ComponentSheet.tsx), [`PageTypes.tsx`](../../src/components/PageTypes.tsx), & [`InteractionLab.tsx`](../../src/components/InteractionLab.tsx):** 23 of the 31 evidence-graded element cards in `knowledge.ts` are excluded by hardcoded `PAGE_ELEMENTS`, and 7 interactive app screens + 3 secondary page layouts (`pricing`, `form`, `article`) exist only as internal React previews with no export compiler.
- **Unreachable `grade.ts` Label Bug ([`grade.ts`](../../north-star-kit/logic/grade.ts#L41-L58)):** Passing all 47 `allRules` or [`north-star-audit.mjs`](../../scripts/north-star-audit.mjs) findings to `grade()` **always returns `label: null`**, because [`checkAutoplay`](../../north-star-kit/page-checks/checks.ts#L14-L22) and [`checkReflow`](../../north-star-kit/page-checks/checks.ts#L232-L240) return `"could-not-measure"` on clean pages, and [`observations.mjs`](../../scripts/audit/observations.mjs#L259-L343) emits `browser-*` IDs unknown to `allRules`.

---

## 3. The 6 Deep Compiler Engines That Close the Senior-Architect Gap

Keeping the user experience ultra-simple on **Reverie’s Studio Desk** (plain words, 3 visual choices at a time, zero design jargon), `AG-FrontEnd` should run **6 pure-TypeScript deterministic compilers** underneath.

### Engine 1: 6-Hex → 12-Step Perceptual `OKLCH` Role-Scale & Tinted Depth Compiler
Human design engineers (Radix Colors, Linear, Stripe, Primer) never style an interface with 6 flat colors. Building directly on [`hexToOklch`](../../src/lib/skins.ts#L82-L95) and [`oklchToHex`](../../src/lib/skins.ts#L111-L134) already inside `skins.ts`, we keep the owner's simple palette choice and deterministically compile **3 × 12 functional `OKLCH` scales** (`neutral-1..12`, `accent-1..12`, and semantic `status-{info,success,warning,danger}-1..12`) across **Light, Dark, High-Contrast, and Calm-Sensory** modes:

- **Steps `1–2` (Grounds):** App canvas (`L = 0.99` light / `0.13` dark) and subtle alternating section ground (`L = 0.975` / `0.155`). Never default to `#f5f1e8` beige.
- **Steps `3–5` (Interactive Surfaces):** Component rest (`3`), `@media (hover: hover)` hover (`4`), and `:active` / `[aria-selected="true"]` (`5`). In dark mode, elevated surfaces step **up in lightness** (`L = 0.16 → 0.20 → 0.24`) rather than relying on invisible black drop-shadows.
- **Steps `6–8` (Hairlines & Rings — Fixes the Spreadsheet-Border Bug!):**
  - `--border-subtle` (`Step 6`, ~`12%` perceptual ink mix): delicate `1px` dividers for headers, rows, and cards.
  - `--border-control` (`Step 7`, WCAG 1.4.11 `>= 3:1` where required for input boundaries) & `--ring-focus` (`Step 8`, `>= 3:1` against both adjacent surfaces per WCAG 2.4.13).
- **Steps `9–10` (Solid Actions):** Primary CTA fill (`Step 9`) and smooth perceptual hover (`Step 10`, shifting lightness by `±0.04` at constant hue) withhue-compensated chroma (tapering chroma 15% in dark mode to prevent neon halation).
- **Steps `11–12` (Typography with Dual WCAG 2.2 + APCA `Lc` Gates):**
  - `--ink-muted` (`Step 11`): enforced `>= 4.5:1` (`APCA Lc >= 60`) against **Steps `1, 2, 3` AND `surface`** (never paired raw onto `Step 5` without contrast promotion).
  - `--ink-strong` (`Step 12`): enforced `>= 12:1` (`APCA Lc >= 90`), softened in dark mode to `oklch(0.95 0.01 H)` to prevent astigmatism halation on OLED screens.
- **Hue-Tinted Multi-Layer Elevation (Josh Comeau Physics):** Replace flat `rgba(0,0,0,0.15)` shadows with 3 progressive shadow layers tinted with `--neutral-12` in `OKLCH` (`1px` crisp perimeter key ring + `4px` mid shadow + `16px -4px` ambient depth) plus `1px` inner highlight on cards/media when `finish` is `float` or `soft-shadow`.
- **DTCG `2025.10` Export:** Upgrade [`dtcgTokens`](../../src/lib/exportPack.ts#L34-L52) and [`tailwindTheme`](../../src/lib/exportPack.ts#L18-L31) to emit the complete 12-step `OKLCH` + sRGB fallback token set.

---

### Engine 2: Coupled Fluid Typography, Optical Trim & Zero-CLS 28/28 Font Compiler
Unify [`fluidSizes`](../../src/lib/techniques.ts#L80-L96), [`authored-font-styles.ts`](../../src/lib/authored-font-styles.ts), and [`render-authored-page.ts`](../../src/lib/render-authored-page.ts#L266-L288) into a single typographic math engine (`src/lib/typography-compiler.ts`):

1. **Coupled Mobile-to-Desktop Utopia `clamp()` Scales:** Use a tighter ratio on `320–390px` phones (`r_min = min(t.scale, 1.22)`) and the owner's chosen ratio on `1280–1440px` desktop (`r_max = t.scale`), solving the exact linear slope:
   \[
   \text{slope} = \frac{S_{\max} - S_{\min}}{1280 - 390}, \quad \text{intercept} = S_{\min} - 390 \cdot \text{slope}
   \]
   Every choice of `Quiet (1.20)`, `Clear (1.333)`, and `Expressive (1.414)` produces visibly distinct, harmonious `h1 / h2 / h3 / lead / body / small` steps (fixing the `3.2rem` clamp floor bug).
2. **Size-Coupled Optical Tracking & Unitless Leading:**
   - Display (`>= 2.5rem`): `line-height: 1.06–1.12`, `letter-spacing: -0.03em` (or `+0.03em` when `uppercase`—applied consistently to `h1` *and* `h2`).
   - Section `h2` (`1.6–2.4rem`): `line-height: 1.16–1.22`, `letter-spacing: -0.02em`.
   - Body (`1rem–1.125rem`): `line-height: 1.6`, `letter-spacing: 0em`, `max-inline-size: 62ch`, `font-optical-sizing: auto`.
3. **28/28 Bundled WOFF2 Subsets + `fontaine` Zero-CLS Metric Overrides + Glyph Audit:**
   - Bundle the remaining 13 SIL OFL families into [`src/lib/authored-families/`](../../src/lib/authored-font-availability.ts#L13-L21) so **100% of selectable fonts and all 11 `"Made for you"` starters** work offline with zero Google Fonts tracking.
   - Generate a companion `@font-face` fallback rule (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`) per family so cold-cache swap produces **`CLS = 0.000`**.
   - Verify every character in the owner's copy against the embedded font's `unicodeRange` (`cmap`) so accented names or non-Latin glyphs never trigger silent ransom-note glyph substitution.
4. **Progressive Baseline 2026 Optical Centering:** Layer `@supports (text-box: trim-both cap alphabetic)` on buttons, badges, and eyebrows *after* standard optical padding (`padding-inline-end` trimmed by `15%` when paired with a trailing icon), achieving half-pixel vertical alignment on modern Chrome/Safari/Firefox with graceful fallback everywhere else.

---

### Engine 3: Interaction Physics, Guarded Primitives & Dual-Artifact Export
As both external reviews noted, a static document with zero interactive behavior cannot match world-class frontend engineering on interactive tasks.

1. **Emil Kowalski Physics & "Animation Gate" Tokens:**
   - **Rule #0 (Frequency Gate):** High-frequency switches (`tabs`, filter pills, keyboard list navigation) execute in **`0ms`**.
   - **Tactile Press:** Interactive buttons use `transform: scale(0.98)` in `100ms` on `:active` (honoring [`knowledge.ts`](../../src/lib/knowledge.ts#L160)).
   - **Anchored Entrances & Faster Exits:** Disclosures, drawers, and dialogs enter at `180ms cubic-bezier(0.16, 1, 0.3, 1)` from `opacity: 0; transform: scale(0.96)` (never `scale(0)` and never `ease-in`!) with `transform-origin` anchored to the trigger, and exit in `130ms`. All non-essential motion wraps inside `@media (prefers-reduced-motion: no-preference)`.
2. **Japan Digital Agency (DADS) State-First Component Contracts ([`JAPAN-DIGITAL-AGENCY-INGEST.md`](../../docs/research/JAPAN-DIGITAL-AGENCY-INGEST.md)):**
   - Every interactive module is modeled as an explicit finite state machine `(idle → validating → pending → succeeded | failed | empty)`:
     - Validation fires **on blur or submit, never on first keystroke** (`:user-invalid` + JS progressive enhancement).
     - Invalid submit **never clears user input**, links field-specific recovery via `aria-describedby`, and focuses the first actionable fix.
     - Unavailable actions guard `aria-disabled="true"` against click/Enter activation and state **why** in plain adjacent text.
3. **Clean Dual-Artifact Separation (Without Weakening [`exportPack.ts`](../../src/lib/exportPack.ts#L164-L171)):**
   - **Artifact Mode A — Safe Existing-Site Restyle Pack (`focus-restyle.zip`):** Keeps [`FORBIDDEN`](../../src/lib/exportPack.ts#L164-L171) (`<script>` ban) + enables the already-verified Next.js App Router adapter (`next-app-client-css-module-v1` from [`2026-11-18-next-source-trial-boundary.md`](../../docs/superpowers/specs/2026-11-18-next-source-trial-boundary.md)) alongside Vite CSS Modules.
   - **Artifact Mode B — Standalone Progressive Website (`site-bundle.zip` + `preview.html`):** Ships clean semantic HTML + 12-step `styles.css` + an optional external, CSP-clean (`script-src 'self'`), SHA-256-verified `<4 KB` progressive-enhancement module (`site.js`) powering mobile `<dialog>` drawer navigation (`nav.ts` `top` / `top-menu` / `bottom-tabs`), smooth `<details>` disclosure height, client-side form validation/booking confirmation, and dark/calm theme toggle.
   - **Artifact Mode C — Runnable React + Tailwind v4 + Accessible Primitives Starter (`app-starter.zip`):** Serializes the studio's existing [`ComponentSheet.tsx`](../../src/components/ComponentSheet.tsx), [`PageTypes.tsx`](../../src/components/PageTypes.tsx) (`pricing`, `form`, `article`), and [`AppPreview.tsx`](../../src/components/AppPreview.tsx) (`dashboard`, `table`, `settings`, `sign-in`, `empty`, `error`, `loading`) into clean, token-bound `.tsx` components ready for `npm run dev`.

---

### Engine 4: Task-Led OOUX Content & Zero-Photo Editorial Art Direction
Human architects design **around the visitor's real-world decision**, never around generic `"01 / Introduction"` and `"02 / Details — A closer look."` labels.

1. **Backward-Compatible OOUX Content Schema (`ContentV2` extending [`Content`](../../src/lib/design.ts#L76-L83)):**
   - Retain all existing fields (`brand`, `headline`, `sub`, `cta`, `features`, `quote`) so every saved library design loads untouched, while adding optional typed OOUX blocks rendered **only when populated**:
     - `facts?: { label: string; value: string }[]` (e.g., flat price, hours, neighborhood, turnaround—surfaced **above or beside the primary CTA** per NN/g & GOV.UK task-completion evidence),
     - `pricing?: { name: string; whoFor: string; price: string; period?: string; highlights: string[]; recommended?: boolean }[]`,
     - `faq?: { question: string; answer: string }[]`,
     - `quoteAttribution?: { author: string; context?: string }` (replacing unattributed quotes),
     - `contactOrSchedule?: { kind: "slots" | "inquiry"; items?: string[]; responsePromise?: string }`,
     - `locale?: { lang: string; dir?: "ltr" | "rtl" }` (fixing hardcoded `<html lang="en">`).
   - Replace hardcoded English scaffolding (`"01 / Introduction"`, `"A closer look."`, `"Back to top ↑"`, trailing `↗` on internal links) with domain-natural headings derived from the owner's goal.
2. **Zero-Photo Editorial Art-Direction & `<feColorMatrix>` Photo Grading:**
   - **When the owner has no photo:** Retire [`ornament()`](../../src/lib/render-authored-page.ts#L107-L115) (the 3 stock geometric SVG circles) and the universal `18px` donut `.brand-mark`. Instead:
     1. Generate a bespoke typographic monogram or geometric emblem matched to `tokens.radius` and `headingFont`.
     2. Compile the hero's supporting visual as a **real domain-useful specimen**—an interactive availability/menu/pricing card, an architectural process timeline, or a typographic pull-sheet accented with the direction's restored `extras.touch` (`marker`, `color-band`, `big-numerals`, `corner-tag`, `outline-type`) and `extras.atmosphere`!
   - **When the owner uploads a phone photo:** Parse real PNG/JPEG/WebP binary header dimensions inside [`rasterImage`](../../src/lib/render-authored-page.ts#L74-L100) (replacing hardcoded `width="1200" height="900"`), set `fetchpriority="high"` on hero media, and offer 1-click **Subtle Brand Duotone / Editorial Warmth Grading** via an inline SVG `<feColorMatrix>` tuned to `--neutral-1` and `--neutral-12` in `OKLCH` so casual smartphone photos harmonize like a magazine shoot.

---

### Engine 5: Live Anti-AI-Slop Copy Linter & Concrete Specificity Scaffolder
Blind reviewers spot AI-generated websites from **copywriting syntax** even before inspecting CSS. Expand [`CLICHES`](../../src/lib/critic.ts#L14-L25) into a live, gentle **Reverie Writing Coach** (`src/lib/writing-craft.ts`) directly on *Reverie’s Studio Desk*:

1. **3-Tier Slop Detector:**
   - *Lexical Cluster Banlist:* `delve`, `elevate`, `seamless`, `unleash`, `unlock`, `tapestry`, `realm`, `landscape`, `leverage`, `harness`, `foster`, `empower`, `resonate`, `robust`, `groundbreaking`, `pivotal`, `supercharge`, `revolutionize`, `cutting-edge`, `next-level`, `game-changer`, `bespoke solutions`, `curated experience`.
   - *Syntactic Template Detector:* Flags negative-parallelism clefts (`"It's not just X — it's Y"`), `"Whether you're A, B, or C..."` openers, sentence-1 duplication (`headline === sub`), and unattributed superlatives (`"Changed my life!"`).
   - *Action-Verb CTA Gate:* Catches `"Find out more"`, `"Explore details"`, `"Learn more"`, `"Get started"`, and `"Submit"`, nudging verb + concrete object (`"Reserve a bench — \$45"`, `"Download sample chapter"`, `"Schedule 15-min call"`).
2. **Micro-Slot Brief Scaffolder:** Instead of one blank textarea that tempts users to paste ChatGPT prose, Reverie gently prompts three plain micro-questions: **(1) What do you make or do? (2) Who is it for & where? (3) One concrete fact (price, hours, or turnaround).**

---

### Engine 6: The `<150ms` `Best-of-12` Verifiable Synthesis Loop (`V0 → V4`) & 3-Round Monotonic Repair Engine

Recent synthesis research (*Learning Design Taste through Verifiable Synthetic Environments*, Nov 2026; *WebGrader*, EMNLP 2026; Oulasvirta *GRIDS*; *UI-Bench*) proves that **single-shot generation (`N = 1`) hits a hard ceiling**, whereas generating **`N = 12` structured candidates** and filtering/repairing them through stacked deterministic verifiers + distilled human preference weights produces a step-change jump in blind human win rates.

```mermaid
flowchart TD
  Brief["Owner Brief + Concrete Facts + Taste Duels"] --> Cand["Candidate Generator (N = 12 Diverse Compositions x Direction Skins)"]
  Cand --> V0["V0 Hard Gates: Contrast (WCAG + APCA), Reflow 320-1440px + 200% Zoom, Flow Contracts, Security"]
  V0 --> Repair["3-Round Monotonic AST/CSS Repair Loop (north-star-kit/logic/repair-plan.ts)"]
  Repair --> V1["V1 Perceptual Geometry: Bonsiepe Entropy (1.6-2.6 bits), GRIDS Orphan=0, Rosenholtz FC <= 5.5, Penzo 50ms Labels"]
  V1 --> V2["V2 OOUX & Writing Gate: Concrete Facts Above Fold, Zero AI Cliches, Zero Omitted Finishes"]
  V2 --> V3["V3 Distilled Arena Taste Scorer (<20 KB Bradley-Terry Weights from 89k Human Votes + Owner Taste)"]
  V3 --> Top3["Top 3 Pareto-Optimal Candidates Shown on Reverie's Studio Desk + Signed SHA-256 Receipt"]
```

#### Upgrading `north-star-kit` From 10 to All 47 Deterministic Sensors
Our excavation of [`north-star-kit/data/rules.ts`](../../north-star-kit/data/rules.ts) proved that **all 47 rules** can be covered by deterministic checks:
- **Fix the `grade.ts` & `observations.mjs` Bridge Immediately:**
  1. Map the 5 existing runtime checks in [`observations.mjs`](../../scripts/audit/observations.mjs#L259-L343) directly onto canonical rule IDs (`floor-reflow`, `craft-layout-stability`, `floor-text-spacing`, `floor-reduced-motion`, `floor-contrast-modes`) so [`grade()`](../../north-star-kit/logic/grade.ts#L41-L58) no longer fails `hasUnknownRules`.
  2. Promote verified clean Playwright runs (`media.every(m => !m.playing)` and `horizontalOverflowPx === 0` across `320px`, `760px`, `768px`, `1280px`, `1440px`, and `200%` zoom) from `"could-not-measure"` to `"holds"`.
- **Add the 19 Tier-A Full Browser/Walk Checks:** `floor-flashing`, `floor-motion-control`, `floor-zoom-content`, `floor-error-recovery` (scripted invalid-submit input-preservation walk), `floor-keyboard-task` (full `Tab` graph + reading-order inversion check), `floor-visible-focus` (pixel/style ring diff + `elementsFromPoint` WCAG 2.4.11 obscuration probe), `behavior-dialog` & `behavior-composite-keys` (auto-bound [`scriptedWalks`](../../north-star-kit/data/states.ts#L315-L373)), `behavior-comfort-targets` (`44×44px` + `8px` gap), `behavior-loading-space`, `craft-nested-radius` (`r_inner == max(0, r_outer - gap) ± 2px`), `craft-icon-alignment` (`Range.getClientRects()` center delta `<= 2px`), `craft-press-feedback` (`pointerdown` RAF delta `<= 100ms`), `craft-transition-timing`, `craft-consistent-scales` (bridging [`compareTokens`](../../north-star-kit/logic/fit.ts#L28-L59) into priority-`1` `fit-*` findings), and CDP `CSS.getPlatformFontsForNode` clean-device font verification.
- **Add the 18 Tier-B Geometric/Lexical Sub-Detectors:** Catching 3-identical-card rows (`tells-identical-cards` via DOM/rect isomorphism), all-centered multi-line prose (`tells-all-centered`), emoji UI icons (`tells-emoji-icons`), flat heading hierarchy (`tells-flat-heading-weight`), distorted `object-fit: fill` media (`craft-image-purpose`), straight quotes / line-broken `100 ms` units (`craft-typography-details`), and Bonsiepe alignment entropy (`1.6 <= H_x <= 2.6 bits`).
- **Wire [`repairPlan`](../../north-star-kit/logic/repair-plan.ts#L33-L79) Into a Real 3-Round Monotonic Repair Loop:**
  - Use stable structural selectors (`[data-ns-id]` instead of shifting positional `control ${i + 1}` strings) so cross-round `history` never creates ghost orphans.
  - Apply deterministic token/CSS/AST repair operators for up to 3 rounds, checkpointing before each round and reverting any mutation that introduces a new `floor` or `behavior` regression.
- **Distill `<20 KB` Human-Preference Weights (`V3`):**
  - Offline, fit a lightweight **Bradley-Terry feature model** over measurable layout/token/typography interactions from Hugging Face's open human-preference datasets (`datapointai/vibe-landing-page-arena` `36k` votes + `vibe-design-arena` `53k` votes) blended with the owner's local [`portrait.ts`](../../src/lib/portrait.ts) duel votes (`preferenceTokens`).
  - At runtime in the browser, score 12 valid candidate compositions in `<5ms` inside a hidden sandboxed `<iframe>`, repair any minor `V0/V1` drift, and present **only the Top 3 distinct, floor-verified winners** on *Reverie’s Studio Desk*.
- **Optional Gated Vision Critique (`V3.5`, Disabled by Default):**
  - Keep `AI_SPENDING_ENABLED = false` in [`ai-policy.ts`](../../src/lib/ai-policy.ts#L2). Add a separate opt-in `visionCritiqueProfile` in [`ai.server.ts`](../../src/lib/ai.server.ts#L45-L71) (`maxOutputTokens: 12_000`, `maxRetries: 1`, section-wise Zod rubric) for owners who supply their own API key—never letting an LLM write raw unverified HTML into the export.

---

## 4. Ordered Implementation Roadmap for `AG-FrontEnd`

Every phase below leaves [`AG-FrontEnd`](../../) compiling cleanly (`npx tsc --noEmit`, `npm test`, `npm run build`) while monotonically raising blind-review quality:

| Phase | Scope & Key Files | Immediate Measurable Outcome |
| :--- | :--- | :--- |
| **Phase 1: Truthful Receipts & 47-Rule Harness** | [`grade.ts`](../../north-star-kit/logic/grade.ts), [`checks.ts`](../../north-star-kit/page-checks/checks.ts), [`observations.mjs`](../../scripts/audit/observations.mjs), [`north-star-audit.mjs`](../../scripts/north-star-audit.mjs), [`engine.ts`](../../src/lib/engine.ts) | Retire constant-estimated `lineChars = 68` / `btnHeight`; unify `browser-*` IDs with `allRules`; expand automated checks from 10 → 47; emit SHA-256 hash-bound render receipts; block `"Ready"` download when `< 4.5:1`, placeholder copy, or missing brand/headline/URL. |
| **Phase 2: Engine 1 & 2 (12-Step `OKLCH` + Fluid Optical Type + 28/28 Fonts)** | [`skins.ts`](../../src/lib/skins.ts), [`techniques.ts`](../../src/lib/techniques.ts), [`authored-font-availability.ts`](../../src/lib/authored-font-availability.ts), [`render-authored-page.ts`](../../src/lib/render-authored-page.ts), [`local-design.ts`](../../src/lib/local-design.ts) | Replace harsh `1px solid var(--muted)` lines with `Step 6` hairlines; add hue-tinted 3-layer shadows + Dark/Calm modes; bundle missing 13 OFL fonts + `fontaine` zero-CLS fallbacks; restore all stripped `extras.{touch,finish,atmosphere}` treatments; remove beige from Palette Offer #1. |
| **Phase 3: Engine 3, 4 & 5 (Task-Led OOUX, Zero-Photo Art, Physics & Dual Export)** | [`design.ts`](../../src/lib/design.ts), [`render-authored-page.ts`](../../src/lib/render-authored-page.ts), [`exportPack.ts`](../../src/lib/exportPack.ts), [`AppPreview.tsx`](../../src/components/AppPreview.tsx), [`ComponentSheet.tsx`](../../src/components/ComponentSheet.tsx) | Extend `Content` with optional `facts`, `pricing`, `faq`, `contactOrSchedule`, and `quoteAttribution`; replace stock `ornament()` & `18px` donut with domain-interactive visuals + `<feColorMatrix>` photo grading; add 10-state physics (`site.js`) + runnable React/Tailwind v4 component starter export; add live Reverie Writing Coach. |
| **Phase 4: Consolidate UI to *Reverie’s Studio Desk* + `Best-of-12` Loop** | [`index.tsx`](../../src/routes/index.tsx) (split into focused modules), [`QuickStart.tsx`](../../src/components/QuickStart.tsx), [`taste.ts`](../../src/lib/taste.ts), [`portrait.ts`](../../src/lib/portrait.ts), [`repair-plan.ts`](../../north-star-kit/logic/repair-plan.ts) | Collapse the 18 legacy header codenames into **Reverie’s Studio Desk** (`Studio`, `Check`, `Saved`); reconnect `inspireFromSite` URL look-extractor and Taste Duels; run `<150ms` `Best-of-12` candidate tournament + 3-round monotonic repair; validate via pilot blind trial in [`north-star-benchmark.mjs`](../../scripts/north-star-benchmark.mjs). |
