# AG-FrontEnd: Code, UX & North-Star Architecture Review

> [!NOTE]
> **Repository Isolation & Baseline Verification**
> - **Source repository**: `CatCorner22/chatgpt_frontend` (commit `cdaf92a`, left **100% untouched** in a write-protected read-only clone).
> - **New repository**: Copied cleanly to [`/home/antigravity/AG-FrontEnd`](../../) with `origin` set to `https://github.com/CatCorner22/AG-FrontEnd.git`.
> - **Live verification executed on an isolated build copy**:
>   - `npx tsc --noEmit` (strict TypeScript + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`): **0 errors**
>   - `npm run lint`: **0 errors, 12 warnings**
>   - `npm test` (Vitest main suite): **119 test files, 1,502 tests passing**
>   - `npm test --prefix north-star-kit` + `typecheck`: **5 test files, 62 tests passing, 0 TS errors**
>   - `npm run build` (Vite 8 + TanStack Start SSR + Nitro Worker): **Succeeded in 2.71s**

---

## 1. Executive Verdict: What You Have vs. Where the Ceiling Is

Your codebase (**Focus**, ~44,400 LOC across `src/` plus the standalone `north-star-kit/` package) is **not** typical vibe-coded throwaway code. Underneath, it contains two genuinely rare assets that most AI builders completely lack:

1. **Epistemic & Engineering Discipline**: Every token is normalized and contrast-checked (`4.5:1` WCAG luminance floor, OKLCH hue-preserving gamut-mapped skins, lossless Unicode copy blocks, SHA-256 export receipts, SSRF + DNS-over-HTTPS guards, and **1,564 passing tests**).
2. **Evidence-Graded UX Pedagogy**: [`knowledge.ts`](../../src/lib/knowledge.ts#L1-L609) (43 `A`/`B`/`C`-graded cards citing WCAG 2.2, COGA, Fitts's Law, Hick–Hyman, Baymard, NN/g) and [`north-star-kit/`](../../north-star-kit/index.ts#L1-L20) (47 rules, component state matrices, neuro-inclusive reading/interruption models, and a reviewer-clustered blind-benchmark scorer) encode real senior-level HCI knowledge.

**However, there is a fundamental architectural gap between what Focus *teaches/checks* and what Focus *actually builds*:**

Today, Focus **cannot synthesize bespoke UI/UX code, multi-page websites, or interactive applications**. Paid AI is hard-disabled in source ([`AI_SPENDING_ENABLED = false`](../../src/lib/ai-policy.ts#L2)), and even if re-enabled, its server functions ([`design.functions.ts`](../../src/lib/design.functions.ts#L58-L148)) only ask an LLM for a **15-field `Tokens` JSON object** and a **6-field `Content` JSON object**—never components, layouts, workflows, or application architecture.

```mermaid
flowchart LR
  subgraph Entry["1. User Entry (20+ Routes)"]
    G["Garden Path / Reverie"]
    S["Studio 8-Lens Exam"]
    ST["Stratosphere Workshop"]
  end

  subgraph Core["2. Deterministic Constraint Core"]
    M["Keyword Matcher & 49 Presets\n(local-design.ts / gallery.ts)"]
    E["Forward-Only Rule Engine\n(engine.ts + OKLCH skins.ts)"]
    T["Fixed State Model\n15 Tokens + 6 Content Fields"]
    G --> M
    S --> E
    ST --> E
    M --> T
    E --> T
  end

  subgraph Outputs["3. Current Deliverable Ceiling"]
    O1["Static 1-Page HTML String\n(render-authored-page.ts)\nWebsite ONLY · 5 Fixed Skeletons"]
    O2["Markdown / CSS Prompt Packs\n(exportPack.ts / target.ts)\nDelegates coding to external AI"]
    O3["2-File Toy TSX+CSS Patch\n(source-trial.ts)\nFails on real React components"]
    T --> O1
    T --> O2
    T --> O3
  end

  subgraph QA["4. Verification Layer"]
    C["Regex HTML/CSS Critic\n(critic.ts)"]
    NS["North Star Kit\n10 DOM Checks + 37 Manual Rules"]
    O1 --> C
    O1 --> NS
  end
```

### Summary Scorecard Against Your Goals

| Goal Dimension | Current Score | Honest Diagnosis |
| :--- | :---: | :--- |
| **1. Easy to Use (Vibe Coding UX)** | **5.5 / 10** | Calm "Cat Samurai" aesthetic & plain English, **but** fragmented across 20+ routes/metaphors and AI brief generation is hard-paused. |
| **2. Intuitive Deliverables (UI/UX)** | **6.4 / 10** | Static single-page HTML has strong accessibility & tap targets, **but** zero stateful app UX, zero multi-page IA, and 1 action link. |
| **3. Easy-to-Understand Deliverables** | **6.2 / 10** | Clean semantic HTML5 & `UNDO`/`START-HERE` guides, **but** 6-field brochure schema forces all products into 5 rigid layouts. |
| **4. Educational Deliverables** | **8.4 / 10** | Best-in-class HCI cards, Reverie Field Guide, and causal decision map—though 27 of 35 element cards never make it into exports. |
| **5. Reliable & Stable** | **8.6 / 10** | 1,564 tests, strict TS, strong input/network hardening—marred by a hardcoded OpenAI Sites production lockout and 1,679-LOC god-routes. |
| **6. Indistinguishable from Best Human Coders/Architects** | **4.2 / 10** | Senior engineers immediately spot template string concatenation, 60% dead CSS, base64 bloat, 3 divergent styling engines, and zero component architecture. |

---

## 2. Deep-Dive Findings by Goal

### 2.1 App Ease of Use ("Vibe Coding" Experience)

#### What Already Works Well
- **Distinctive, Calm Visual Identity**: Following [`CAT-SAMURAI.md`](../../docs/CAT-SAMURAI.md#L1-L23), [`src/styles.css`](../../src/styles.css#L258-L276) establishes a crisp mint-mist/forest/coral aesthetic (`#f8fcfb` ground, no beige surfaces, `44px` coarse-pointer targets, `prefers-reduced-motion`).
- **Guided Decision Narrowing**: [`STEPS`](../../src/lib/design.ts#L93-L154) asks 8 non-jargon questions (*"Which voice should the words have?"*, *"How much space between things?"*), while [`RULES`](../../src/lib/engine.ts#L47-L188) narrows incompatible choices forward-only (e.g., blocking underline buttons for phone-first audiences at [`engine.ts#L151-L159`](../../src/lib/engine.ts#L151-L159)).
- **Instant Safe Exploration**: [`SKINS`](../../src/lib/skins.ts#L14-L167) rotates hues in OKLCH space with 24-step binary-search sRGB gamut mapping and automatic contrast repair, with durable Undo/Redo.

#### Where Vibe Coding Breaks Down
1. **"Vibe" Input Currently Produces Near-Empty Copy**: Because [`AI_SPENDING_ENABLED = false`](../../src/lib/ai-policy.ts#L2), entering a rich product prompt falls back to [`createLocalDirections()`](../../src/lib/local-design.ts#L44-L88), which runs keyword matching over 49 static presets and calls [`contentFromBrief()`](../../src/lib/local-design.ts#L19-L41)—setting `brand: "Untitled project"`, `headline` to your first raw sentence, `features: []`, and `quote: ""`. Meanwhile, [`QuickStart.tsx`](../../src/components/QuickStart.tsx#L28-L197)—which already implements live-as-you-type visual matching and *"Start from a site you admire"* (`inspireFromSite` URL palette/font extraction)—is **orphaned dead code** ([`index.tsx#L70`](../../src/routes/index.tsx#L70) only imports `type OpenMode`).
2. **The Default-Goal Trap Hides Working HTML Exports**: [`GARDEN_DEFAULTS`](../../src/lib/garden-preferences.ts#L11-L16) sets `goal: "existing"` by default, and Studio seeds fresh sessions from that preference ([`index.tsx#L198`](../../src/routes/index.tsx#L198)). Unless a first-time user notices and switches `<IntegrationChoice />` to *"A new site or app"*, reaching the final stage sets `showAuthored = false` ([`index.tsx#L1303`](../../src/routes/index.tsx#L1303)) and **hides the working HTML page builder completely**.
3. **Severe Navigation & Metaphor Sprawl + Dead-End Bounces**: [`AppHeader.tsx`](../../src/components/AppHeader.tsx#L65-L91) exposes **16 menu links** across 4 product eras (*Garden Path*, *Vision*, *Stratosphere*, *Target*, *Telescope*, *Horizon*, *Quality Lab*, *Blind Review Room*, *Taste*, *Critic*, *Brands*, *Watchtower*, *Proof*, *Field Guide*, *Walkthrough*), plus a legacy 4-step `<Journey />` bar whose steps match neither Garden's 9 stops nor Studio's 5 stages. Clicking Garden Stop 3, 5, or 6 before creating a Studio draft bounces the user into `<StratosphereStart />` (*"Bring a design to the workshop"*, [`StratospherePanel.tsx#L47-L74`](../../src/components/StratospherePanel.tsx#L47-L74)).
4. **Disclaimers & Manual Confirmation Fatigue**: Across `InteractionLab`, `Telescope`, `Target`, `AppPreview`, and `GardenHome`, users hit walls warning what the tool *cannot* do ([`InteractionLab.tsx#L132-L133`](../../src/components/InteractionLab.tsx#L132-L133)), and `<ExportReceipt />` ([`ExportReceipt.tsx#L7-L16`](../../src/components/ExportReceipt.tsx#L7-L16)) keeps work marked unsaved after downloading until the user manually clicks *"I've saved the file"*.

---

### 2.2 Deliverable Quality: Websites, Apps & Architect-Grade Code

#### What Deliverables Actually Ship Today
1. **Working Single-Page Static HTML/CSS** ([`renderAuthoredPage`](../../src/lib/render-authored-page.ts#L118-L606)): Only enabled when `integration === "new"` and `experience !== "app"` ([`src/routes/index.tsx#L1303`](../../src/routes/index.tsx#L1303)).
2. **External AI Prompt & Token Packs** ([`exportPack.ts`](../../src/lib/exportPack.ts#L230-L396), [`target.ts`](../../src/lib/target.ts#L259-L363)): `DESIGN.md`, `tokens.css`, `tailwind-theme.css`, `.cursorrules`, `AGENTS.md`, or scoped `[data-focus-restyle]` CSS bridges.
3. **Scoped 2-File Source Trial** ([`source-trial.ts`](../../src/lib/source-trial.ts#L92-L161)): Patches one toy `.tsx` file + one flat `.module.css` file.

#### Seven Specific Reasons a Senior Human Frontend Architect Would Spot Current Output Immediately

1. **Zero Application Architecture When "App" Is Selected**:
   - Selecting `experience === "app"` **disables** working code export ([`src/routes/index.tsx#L1303`](../../src/routes/index.tsx#L1303)). [`AppPreview.tsx`](../../src/components/AppPreview.tsx#L18-L259) is an internal preview with inline styles and 3 hardcoded names (`"Jordan Lee"`, `"Morgan Chen"`, `"Alex Rivera"`).
   - Worse, [`buildPrescription()`](../../src/lib/design.ts#L466-L470) only exports cards listed in [`PAGE_ELEMENTS`](../../src/lib/knowledge.ts#L584-L593) (`header`, `nav`, `heading`, `body-text`, `button-primary`, `link`, `card`, `quote`). **27 of the 35 element cards in `knowledge.ts`**—including `form-field`, `table`, `tabs`, `dialog`, `select`, `search`, `empty-state`, `loading`, `alert`, `toast`, `pagination`, and `pricing`—are **dead data in exports and never reach `DESIGN.md`**, even for apps!
2. **Three Divergent Styling Engines (What You Preview Is Not What You Export)**:
   - **Studio Preview** ([`DesignPreview.tsx#L26-L79`](../../src/components/DesignPreview.tsx#L26-L79)): Uses React inline styles, `14px` base font size, `em` math, frosted glass (`backdropFilter: "blur(14px)"`), `accent2` gradient bars, `glow`/`gloss` buttons, and `stars`/`glow` backgrounds.
   - **Spec Pack CSS** ([`design.ts#L249-L270`](../../src/lib/design.ts#L249-L270)): Emits `--color-bg`, `--text-h1: scale^4 rem`, `--space-unit: {1.5, 1, 0.7}rem`.
   - **Working HTML Export** ([`render-authored-page.ts#L150-L162`](../../src/lib/render-authored-page.ts#L150-L162), [`#L258-L268`](../../src/lib/render-authored-page.ts#L258-L268)): Emits different variable names (`--bg`, `--type-display: max(3.2, scale^5.2)rem`, `--space: {1.25, 1, 0.85}`), **drops** `accent2`, `glass`, `glow`, `gloss`, and `stars`, and renders `"grain"` texture as `border: 1px dotted var(--surface-muted)` ([`#L409`](../../src/lib/render-authored-page.ts#L409))!
3. **60% Dead CSS Shipped in Every Exported Page**:
   - [`renderAuthoredPage()`](../../src/lib/render-authored-page.ts#L315-L437) concatenates the CSS rules for **all five** compositions (`.studio`, `.editorial`, `.product`, `.showcase`, `.journal`) into every single `styles.css` and switches layout via `<body class="${composition}">`. No human engineer writes dead rules for four unused site architectures into a production stylesheet.
4. **Base64 Data-URI Bloat Instead of Real Asset Pipeline**:
   - Even in the multi-file `focus-working-page.zip`, WOFF2 fonts are base64-inlined inside `styles.css` ([`authored-font-styles.ts#L49-L56`](../../src/lib/authored-font-styles.ts#L49-L56)) and uploaded images are base64-inlined directly inside `index.html` `<img src="data:image/...">` ([`render-authored-page.ts#L469`](../../src/lib/render-authored-page.ts#L469)), defeating browser caching, preload headers, and responsive `srcset`/`<picture>`.
   - Furthermore, only 15 of the 28 allowed font families have bundled WOFF2 files ([`authored-font-availability.ts#L1-L21`](../../src/lib/authored-font-availability.ts#L1-L21)), and only upright Latin subsets (`400`/`600`, no italics) are included.
5. **6-Field Brochure Schema & Self-Contradicting Quote Markup**:
   - [`Content`](../../src/lib/design.ts#L76-L83) has no quote author/attribution field, so [`render-authored-page.ts#L503`](../../src/lib/render-authored-page.ts#L503) outputs an anonymous `<blockquote><p>...</p></blockquote>`—directly violating Focus's own [`quote` card floor](../../src/lib/knowledge.ts#L332) (*"Floor: Marked up as a quote with attribution. Avoid: anonymous praise"*).
   - Exported HTML also hardcodes English labels (`"01 / Introduction"`, `"02 / Details"`, `"A closer look."`, `"Explore details"`, `"Back to top ↑"`) and `<meta name="generator" content="Focus authored page">`.
6. **Hardcoded Low-Contrast Colors Inside Studio Specimens**:
   - [`ComponentSheet.tsx#L55`](../../src/components/ComponentSheet.tsx#L55) (`#b42318`) and [`PageTypes.tsx#L160`](../../src/components/PageTypes.tsx#L160) (`#c62828`) hardcode dark-red error colors instead of deriving surface-safe error tokens. On dark Gallery presets like `Velvet & Ink` (`#0e0b0d`), `#b42318` error text at [`ComponentSheet.tsx#L161`](../../src/components/ComponentSheet.tsx#L161) drops to **2.91:1 contrast**, failing Focus's own 4.5:1 floor.
7. **Source Trial Rejects Real-World React Code**:
   - [`source-trial-analysis.ts`](../../src/lib/source-trial-analysis.ts#L150-L280) rejects any `.tsx` file with imported components (`<Button />`), fragments (`<>`), `.map()` loops, conditionals, multiple returns, or `@media` queries in `.module.css`, and mutates JSX via string concatenation (`className={styles.page + " focusTrial_<hash>"}` at [`source-trial.ts#L138`](../../src/lib/source-trial.ts#L138)).

---

### 2.3 Codebase Stability, Platform Debt & Concrete Bugs

> [!WARNING]
> **Critical Portability Trap (`P0`) in `AG-FrontEnd` Right Now**
> [`vite.config.ts#L24`](../../vite.config.ts#L24) hardcodes `define: { "import.meta.env.VITE_FOCUS_HOSTED": JSON.stringify("true") }`.
> In `npm run dev`, [`HostedBoundary.tsx#L30-L35`](../../src/components/HostedBoundary.tsx#L30-L35) allows a local preview session. **In any production build (`npm run build`) deployed outside OpenAI's internal Sites proxy**, `/api/hosted/session` lacks the `oai-authenticated-user-id` header and **locks out the entire app** behind a broken `/signin-with-chatgpt` screen ([`HostedBoundary.tsx#L172-L175`](../../src/components/HostedBoundary.tsx#L172-L175)).

#### Multi-Platform Accretion ("Four-Layer Heritage")
The repo carries simultaneously active adapters from three previous platforms:
1. **Lovable layer**: `@lovable.dev/vite-tanstack-config`, `@lovable.dev/mcp-js`, [`lovable-error-reporting.ts`](../../src/lib/lovable-error-reporting.ts), `https://ai.gateway.lovable.dev/v1` in [`ai.server.ts#L107`](../../src/lib/ai.server.ts#L107), and `twitter:site: "@Lovable"` in [`__root.tsx#L97`](../../src/routes/__root.tsx#L97).
2. **Supabase cloud layer**: Optional RLS tables (`projects`, `shares`, `brand_builds`, `vision_links`, `watched_sites`) alongside Drizzle schema files.
3. **OpenAI Sites layer**: `.openai/hosting.json`, R2 `BUCKET` snapshot storage ([`hosted.server.ts`](../../src/lib/hosted.server.ts#L1-L343)), and `scripts/build-sites.mjs`.

#### File Size Hotspots, Dormant Primitives & Verified State Bugs
- **Monolithic files**: [`src/styles.css`](../../src/styles.css) (2,119 lines), [`src/routes/index.tsx`](../../src/routes/index.tsx) (1,679 lines), [`src/routes/target.tsx`](../../src/routes/target.tsx) (1,035 lines), [`src/lib/stratosphere.ts`](../../src/lib/stratosphere.ts) (1,009 lines), [`src/lib/telescope.ts`](../../src/lib/telescope.ts) (855 lines).
- **35 of 46 `src/components/ui/*.tsx` primitives are completely unused** (including `dropdown-menu.tsx`, `table.tsx`, `tabs.tsx`, `form.tsx`, `select.tsx`, and 744-line `sidebar.tsx`—ironically while [`AppHeader.tsx#L61-L92`](../../src/components/AppHeader.tsx#L61-L92) hand-rolls `<details>` dropdowns that never close on outside click). Yet those unused Radix/shadcn primitives are a ready-made foundation for compiling real application deliverables.
- **`HostedBoundary` Focus-Collapse Jolt & Header-Trust Risk**: Every `window` `focus`/`visibilitychange` event in [`HostedBoundary.tsx#L144-L149`](../../src/components/HostedBoundary.tsx#L144-L149) sets `state.kind = "checking"` and hides `{children}` (`display: none` + `inert` at [`#L272`](../../src/components/HostedBoundary.tsx#L272)), resetting scroll position and active input focus when alt-tabbing back. Server-side [`hosted.server.ts#L39-L52`](../../src/lib/hosted.server.ts#L39-L52) also trusts raw `oai-authenticated-user-id` headers without cryptographic verification (safe *only* behind OpenAI's edge proxy).
- **Build/Test & Hook Bugs**: Latest commit `cdaf92a` added `dedupe: ["zod"]` to [`vite.config.ts#L22`](../../vite.config.ts#L22) but omitted it from [`vitest.config.ts#L15-L17`](../../vitest.config.ts#L15-L17). [`LaunchPanel.tsx#L84`](../../src/components/LaunchPanel.tsx#L84) omits `tokens` and `artifact` from `useEffect` dependencies; [`BlindReviewRoom.tsx#L59`](../../src/components/BlindReviewRoom.tsx#L59) mutates `fileRead.current` in unmount cleanup.
- **State identity & multi-tab gaps**: 13+ `localStorage` keys span `refraction:*` and `focus:*` with zero `storage` event listeners. Changing `nav` or `purpose.experience` does not update `workHash()` / `hasUnsavedWork()`; changing `page.composition` with identical tokens does not create a recoverable version in `library.ts`; `normalizeTokens()` clamps `radius` to `0..28` ([`design.ts#L210`](../../src/lib/design.ts#L210)), silently altering `soft-daylight`'s `radius: 999`.

#### Five Disconnected Quality Evaluators & Verification Paradoxes
1. **`engine.ts` Pre-Render Grader**: [`measuredChecks()`](../../src/lib/engine.ts#L256-L305) hardcodes `lineChars = Math.round(34 / 0.5) = 68` ([`#L257-L258`](../../src/lib/engine.ts#L257-L258)), so *"Line length"* (`45..75`) is a tautology that always passes.
2. **`critic.ts` Regex Scanner + The `Inter` Launch Deadlock**: [`analyzePage()`](../../src/lib/critic.ts#L88-L250) runs regexes over raw HTML/CSS strings—performing **zero contrast calculation**, discarding its CSS target-size scan with `void small;` ([`#L485`](../../src/lib/critic.ts#L485)), failing client-rendered React SPAs (`0 main headings`), and missing `oklch()` colors. Worse, 4 Gallery Originals use `"bodyFont": "Inter"`, creating a **mathematical Catch-22 in `LaunchPanel`**: keeping `Inter` fails `critic.ts`'s `m:generic` check ([`#L222-L230`](../../src/lib/critic.ts#L222-L230)), while removing `Inter` fails `rx:Body font: Inter` in [`launch.ts#L132-L133`](../../src/lib/launch.ts#L132-L133)!
3. **`north-star-kit` Grading Deadlock**: Only 10 of 47 rules have automated DOM checks ([`page-checks/index.ts#L18-L29`](../../north-star-kit/page-checks/index.ts#L18-L29)), and two floor checks (`checkAutoplay` and `checkReflow`) only ever return `fails` or `could-not-measure`—never `holds`—so `grade(findings, allRules)` **always returns `{ label: null, complete: false }`** unless callers inject manual/synthetic `holds`.
4. **`/quality` Workbench CSS Stripping**: [`inertMarkup()`](../../src/lib/quality-markup.ts#L7-L14) strips `<style>` tags, so [`QualityWorkbench.tsx#L34-L60`](../../src/components/QualityWorkbench.tsx#L34-L60) runs only **3 of the 10** checks in-browser.
5. **Over-Conservative Blind Benchmark Math**: [`evaluateBenchmark()`](../../north-star-kit/blind-test/evaluate.ts#L75-L103) uses simultaneous 15-endpoint Bonferroni Hoeffding bounds—requiring **>= 5,118 independent reviewers** to pass task non-inferiority (`-0.05`) even when true difference is `0.0` (making the 30-reviewer pilot protocol mathematically incapable of confirming parity).

---

## 3. Strategic Blueprint for `AG-FrontEnd`: Reaching Best-Human Parity

To make `AG-FrontEnd` **effortless to vibe-code** while producing **intuitive, educational, rock-solid websites AND full applications indistinguishable from top human engineers and architects**, do **not** throw away Focus's deterministic rule engine or `north-star-kit`. Instead, promote them from *"static brochure/prompt helpers"* into **the compiler & verification backbone of a true UI/UX synthesis engine**:

```mermaid
flowchart TD
  V["1. Natural Vibe + Purpose Brief\nPlain conversation + Reverie smart defaults"] --> IA["2. Architectural & UX Planner\nModels user journeys, domain entities,\nnavigation tree, states & educational cues"]
  IA --> DS["3. Deterministic Design-System Compiler\nReuse Focus OKLCH tokens, 4.5:1 floors,\nfluid type scale, WOFF2 assets & COGA rules"]
  DS --> GEN["4. Idiomatic Code Synthesizer\nGenerates modular React/TS + accessible\nRadix/Tailwind components (or clean MPA HTML)"]
  GEN --> LOOP["5. Headless Playwright + North-Star Gate\nRenders at 320/768/1280px & 200% zoom,\nruns DOM/a11y/keyboard/state walks"]
  LOOP -- "Any floor or UX failure" --> GEN
  LOOP -- "All gates green" --> SHIP["6. Deliverable + Interactive Architecture Guide\nDeployable repo/app + 'Why This UX Works' walkthrough"]
```

### Phase 1: Clean Foundation & Unified "Calm Surface" Studio (Immediate)
1. **Remove Hosting & Vendor Lock-In**: Make `VITE_FOCUS_HOSTED` opt-in via environment variable in [`vite.config.ts`](../../vite.config.ts#L24), strip legacy `@lovable.dev` telemetry/branding where unneeded, and configure clean provider-agnostic AI keys (`GEMINI_API_KEY` / `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`).
2. **Collapse 20+ Routes into 3 Intuitive Modes**:
   - **Create** (Natural-language vibe + Reverie's guided choices on one live canvas)
   - **Refine** (Direct visual manipulation + Stratosphere causal controls + OKLCH Skins)
   - **Verify & Ship** (Automated browser/accessibility/UX proof + 1-click export/deploy)
   - Move researcher-only harnesses (`Blind Review Room`, `Telescope` receipt diffs) into an optional Developer/Research drawer.
3. **Fix Immediate Fidelity & Data Bugs**: Unify the 3 CSS variable contracts into one canonical token compiler; ship all 35 relevant [`knowledge.ts`](../../src/lib/knowledge.ts#L19-L580) cards dynamically; add `quoteAttribution` to `Content`; tree-shake unused composition CSS; emit real binary `.woff2`/image files in ZIP exports; fix dark-surface error colors in `ComponentSheet` and `PageTypes`.

### Phase 2: From 6-Field Brochure to Real Application & Multi-Page UX Architecture
1. **Replace `Content` with a Typed UX & Domain Graph**: Model **Routes/Views**, **Primary User Tasks**, **Data Entities**, **Interactive Controls** (validated forms, filterable/sortable tables, dialogs, tabs, onboarding checklists), and **Complete State Coverage** (`empty`, `loading` with reserved geometry, `error` with input-preserving recovery, `success`, `disabled` with reason).
2. **Ship Idiomatic Component Architecture**: Instead of concatenating one giant HTML string or handing off prose rules, generate a clean, human-architected project structure (`tokens.css`, typed domain schemas, reusable accessible primitives, clean route modules, zero dead CSS, zero inline style soup) that a Staff Frontend Engineer would be proud to own in Git.

### Phase 3: Embedded Educational Layer Inside Every Deliverable
- Turn your educational vision into a signature differentiator: every generated app or website can include a toggleable **"UX & Architecture X-Ray" (`?xray=1` or companion guide)** that annotates *both*:
  1. **For the end-user of the deliverable**: progressive disclosure, plain-language microcopy, inline contextual guidance, and crystal-clear state transitions that make complex workflows self-explanatory.
  2. **For the builder/learner**: live callouts tied to [`knowledge.ts`](../../src/lib/knowledge.ts) and [`north-star-kit`](../../north-star-kit/index.ts) explaining *why* each layout, hierarchy ratio, contrast pair, and state recovery pattern was chosen.

### Phase 4: Closed-Loop Headless Browser Critic & Real-Repo Codemods
1. **Automate the Remaining 37 `north-star-kit` Rules**: Pair [`scripts/north-star-audit.mjs`](../../scripts/north-star-audit.mjs) with Playwright interaction walks (keyboard Tab order, Escape modal return, `320px` reflow, `200%` zoom, form error recovery, dark/light contrast) in an automatic **Generate → Render → Audit → Narrow Repair** loop *before* presenting deliverables to the user.
2. **Upgrade Source Trial to Real React/Tailwind/shadcn Projects**: Replace the 2-file CSS-module string patcher with AST-safe theme & component-variant adapters capable of upgrading real Next.js/Vite component trees while running the project's own build and Playwright task suite.
