# Art + Science Capabilities Added to `AG-FrontEnd` (`feat/north-star-art-and-science`)

**Workspace:** [`AG-FrontEnd`](../../) · **Branch:** `feat/north-star-art-and-science`  
**Upstream Safety:** Read-only reference clone remains untouched at `cdaf92a`.

---

## 1. How Art and Science Now Work Together in `AG-FrontEnd`

Frontend craftsmanship is neither pure formula nor unmeasured decoration—it is **perceptual and cognitive science** supporting **editorial and tonal art**:

```mermaid
flowchart LR
  subgraph Science["Science Pillar (Measured Floor & Ergonomics)"]
    S1["APCA Lc + WCAG 2.2 Contrast"]
    S2["Coupled Fluid clamp() Hierarchy"]
    S3["48px Targets + 0.98x Press Physics"]
    S4["Zero-CLS Embedded WOFF2 Fonts"]
    S5["14-Check Chromium Isolated Audit"]
  end
  subgraph Art["Art Pillar (Atmosphere, Rhythm & Voice)"]
    A1["12-Step OKLCH Tonal Undertones"]
    A2["Hue-Tinted Multi-Layer Depth"]
    A3["Complete Glass / Glow / Gloss / Stars CSS"]
    A4["Compositional & Typeface Pairing"]
    A5["Reverie Anti-Slop Human Voice Coach"]
  end
  Science --> Studio["ArtAndScienceMeter + Best-of-N Composer"]
  Art --> Studio
```

---

## 2. Capabilities Implemented in Code

### A. Perceptual Color Science & Hue-Tinted Depth ([`oklch-scale.ts`](../../src/lib/oklch-scale.ts))
- **`apcaContrast` & `absApca`:** Implements signed APCA (`0.0.98G-4g`) perceptual lightness contrast (`Lc`) with soft-black ambient flare compensation alongside WCAG 2.2 relative luminance, distinguishing light-ground vs dark-ground polarity (`|Lc| >= 75` body fluency, `|Lc| >= 60` quiet/surface copy).
- **`compileColorScale`:** Expands Focus’s 6 seed colors into a deterministic **12-step perceptual `OKLCH` Neutral & Accent role system** (`neutral[1..12]`, `accent[1..12]`):
  - Replaces the harsh `1px solid var(--muted)` wireframe dividers in [`render-authored-page.ts`](../../src/lib/render-authored-page.ts) with delicate **Step-6 hairline borders (`--border-subtle`)**, while automatically promoting borders to `--ink` under `@media (prefers-contrast: more)`.
  - Computes perceptual solid hover tokens (`--accent-hover`, `--surface-hover`) and **3-layer hue-tinted elevation shadows** (`--elevation-subtle`, `--elevation-card`) with top-rim highlights in dark mode.
- **DTCG Token Export ([`exportPack.ts`](../../src/lib/exportPack.ts#L33-L63)):** Exports all 12 neutral and accent steps plus semantic border and hover tokens inside `design-tokens.json`.

### B. Coupled Fluid Optical Typography, Zero-CLS Fonts & Complete Finish Delivery ([`render-authored-page.ts`](../../src/lib/render-authored-page.ts), [`authored-font-styles.ts`](../../src/lib/authored-font-styles.ts))
- **`coupledFluidTypography` ([`art-and-science.ts`](../../src/lib/art-and-science.ts#L148-L173)):** Replaces the static `3.2rem` clamp floor (which previously made scales `1.10–1.25` produce identical `h1` sizes) with coupled mobile-to-desktop Utopia `clamp()` slopes so `Quiet (1.20)`, `Clear (1.333)`, and `Expressive (1.414)` render distinct, balanced hierarchies from `320px` to `1440px`.
- **Optical & Motion Details:** Fixes uppercase `h2` tracking (`+0.02em`), enables `font-optical-sizing: auto`, adds progressive `@supports (text-box: trim-both cap alphabetic)` optical centering on buttons and eyebrows, and adds `110ms cubic-bezier(0.16, 1, 0.3, 1)` `:active { transform: scale(0.98) }` tactile press feedback (disabled under `prefers-reduced-motion: reduce`).
- **Zero Dropped Studio Finishes:** Renders `accent2`, `card: "glass"` (`@supports (backdrop-filter: blur(1px))` with opaque high-contrast/forced-colors fallbacks), `buttonFinish: "glow" | "gloss"`, and `texture: "glow" | "stars" | "grain" | "grid"` directly in pure CSS without external `url()` dependencies—retiring the old `finish-omissions` / `authored-omissions` fallback warnings in [`render-authored-page.ts`](../../src/lib/render-authored-page.ts) and [`stratosphere.ts`](../../src/lib/stratosphere.ts).
- **Real Browser CLS & Mobile Hierarchy Fixes:**
  - Switched inline base64 embedded WOFF2 `@font-face` rules in [`authored-font-styles.ts`](../../src/lib/authored-font-styles.ts#L49-L56) from `font-display: swap` to `font-display: optional`, so embedded `data:font/woff2` faces load within the zero-network initial block window with guaranteed `CLS = 0` (`browser-bounded-layout-shift` holds across all 5 compositions and 6 Chromium scenarios).
  - Scaled `.journal .section-heading h2` fluidly (`clamp(1.5rem, 3.2vw, 2rem)`) so `h1` maintains clear hierarchy over `h2` at `320px`.
  - Fixed invisible `outline` and `underline` button borders in [`DesignPreview.tsx`](../../src/components/DesignPreview.tsx#L62-L63), [`AppPreview.tsx`](../../src/components/AppPreview.tsx#L51-L52), and [`PageTypes.tsx`](../../src/components/PageTypes.tsx#L36-L37) via `signalText(t)`.

### C. Unified Art & Science Evaluator, Anti-Slop Writing Coach & Taste-Steered `Best-of-N` Ranking ([`art-and-science.ts`](../../src/lib/art-and-science.ts), [`local-design.ts`](../../src/lib/local-design.ts), [`ArtAndScienceMeter.tsx`](../../src/components/ArtAndScienceMeter.tsx))
- **`evaluateArtAndScience` & `auditCopyVoice`:** Scores 5 **Science** dimensions (APCA/WCAG contrast across all 5 pairs including `muted/surface`, fluid hierarchy, Fitts’s Law targets, information scent, sensory calm) and 5 **Art** dimensions (`OKLCH` tonal undertone coherence, typeface pairing, compositional sync, shape/material craft, and cliché-free human copy voice—detecting 26 stock LLM marketing words, `"Not just X—it's Y"` clefts, repeated opening sentences, and vague CTAs).
- **Cat Samurai Palette & Local Taste Wiring:** Replaced `#f5f1e8` `"Warm paper"` beige in [`local-design.ts`](../../src/lib/local-design.ts#L110-L115) with Cat Samurai **`"Crisp mist"`** (`#f6faf9`), reconnected saved Design Duels ([`portrait.ts`](../../src/lib/portrait.ts)) and Taste Memory ([`taste.ts`](../../src/lib/taste.ts)) into [`index.tsx`](../../src/routes/index.tsx), auto-synced initial `page.composition` with `tokens.heroLayout` when opening Gallery/Direction items, and added `composeBestOfNCandidates` (`N = 12 → Top 3`).
- **`ArtAndScienceMeter` in [`AuthoredPageEditor.tsx`](../../src/components/AuthoredPageEditor.tsx#L493-L499):** Calm progressive-disclosure studio lens offering live Science & Art breakdowns plus 1-click fixes (`Trim repeated opening sentence` and `Use matching composition`).

### D. Expanded Deterministic Browser Verification ([`north-star-kit`](../../north-star-kit), [`browser-engine.mjs`](../../scripts/browser-engine.mjs))
- Expanded injected standalone Chromium checks in [`checks.ts`](../../north-star-kit/page-checks/checks.ts) and [`MANIFEST.json`](../../north-star-kit/MANIFEST.json) by **+40% (10 → 14 checks)**:
  1. [`checkNestedRadius`](../../north-star-kit/page-checks/checks.ts#L822) (`craft-nested-radius`): Verifies concentric parent/child corner radii (`r_inner ≈ max(0, r_outer - inset)`).
  2. [`checkEmojiIcons`](../../north-star-kit/page-checks/checks.ts#L922) (`tells-emoji-icons`): Flags emoji graphemes used as structural control or heading icons.
  3. [`checkCenteredProse`](../../north-star-kit/page-checks/checks.ts#L989) (`tells-all-centered`): Flags multi-sentence centered reading passages lacking a consistent left return-sweep edge.
  4. [`checkHeadingHierarchy`](../../north-star-kit/page-checks/checks.ts#L1059) (`tells-flat-heading-weight`): Measures rendered `h1` vs `h2` computed size and weight hierarchy.
- Added automatic Chromium / Google Chrome executable discovery in [`browser-engine.mjs`](../../scripts/browser-engine.mjs#L6-L18) so `npm run test:audit` and [`north-star-audit.mjs`](../../scripts/north-star-audit.mjs) run cleanly across environments without manual binary configuration.

---

## 3. Honest Boundaries & Remaining Human Verification

Per [`NORTH-STAR-REVIEW.md`](../../docs/NORTH-STAR-REVIEW.md), automated checks and unit tests verify specific geometric, perceptual, and behavioral invariants—never overall human taste or domain truth:
- **Verified deterministically:** TypeScript (`0` errors in app and `north-star-kit`), ESLint/Prettier (`0` errors), Vitest (`120` test files, `1,509` tests), `north-star-kit` (`62` tests), Node/Chromium isolated-world audit suite (`44/44` passing across all `6` scenarios and `14` planted defects), production Vite + Nitro build, and rendered 5-composition Chromium audits (`0` failures, `CLS = 0`).
- **Still open for next phases:** Bundling the remaining 13 non-Originals display/body fonts into `assets/vendor-fonts/`, multi-section OOUX content blocks (`pricing`, `faq`, `schedule`), runnable React/Tailwind component-starter export, and blind human evaluation via [`north-star-benchmark.mjs`](../../scripts/north-star-benchmark.mjs).
