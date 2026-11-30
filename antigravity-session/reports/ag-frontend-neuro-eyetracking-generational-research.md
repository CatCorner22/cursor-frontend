# Deep Research Blueprint: Neurodivergence, Eye-Tracking Physics, Cross-Generational UX & Full North-Star Parity

This blueprint extends our earlier architectural review and craft research by synthesizing peer-reviewed human-computer interaction (HCI), ocular psychophysics, eye-tracking datasets, and clinical accessibility studies—and mapping every finding directly onto [`AG-FrontEnd`](../../) so its generated websites and apps are **indistinguishable from world-class human frontend engineers and UX architects**.

---

## Baseline Audit: What `AG-FrontEnd` Already Has vs. The Missing Compiler Layer

Before adding anything new, here is what [`AG-FrontEnd`](../../) already encodes—and why deliverables can still fall short of senior human work today:

- **[`north-star-kit/data/neuro.ts`](../../north-star-kit/data/neuro.ts#L9-L339)** defines 4 thoughtful preference questions (`reading-comfort`, `density`, `predictability`, `interruptions`) and 17 WCAG 2.2 / W3C COGA rules. However, **12 of those 17 rules use `check: { kind: "person" }`** (manual human-inspection prompts), and [`checkRegistry`](../../north-star-kit/page-checks/index.ts#L18-L29) automates only 10 DOM checks total.
- **[`src/lib/engine.ts`](../../src/lib/engine.ts#L48-L63)** handles older adults with only two token rules (`older-no-compact` and `older-airy`), without addressing ocular lens yellowing, signifier borders, motor tremor tolerances, or dual-channel speed for younger users sharing the same app.
- **The Core Gap**: None of the neuro-inclusive, eye-tracking, dyscalculia, or cross-generational rules currently **compile into the HTML/CSS/React deliverables** emitted by [`renderAuthoredPage`](../../src/lib/render-authored-page.ts#L118-L120), [`exportPack.ts`](../../src/lib/exportPack.ts), or [`appDesign.ts`](../../src/lib/appDesign.ts).

> [!IMPORTANT]
> **From Checklist Prose to Deterministic Compilers**: World-class human frontend architects do not treat neurodivergence or cross-generational usability as an after-the-fact audit checklist. They bake perceptual math, saccade geometry, externalized working memory, and adaptive comfort tokens directly into their component primitives.

---

## 1. Empirical Neurodivergence Engineering (Beyond Generic Checklists)

Roughly **15–20% of global users** are neurodivergent (dyslexia, ADHD, autism, dyscalculia, dyspraxia, or sensory processing differences). Research shows several popular "accessibility" tropes are myths, while specific typographic, structural, and linguistic rules produce dramatic measurable gains for *everyone*.

### A. Dyslexia (~10–15% of readers) — Eye-Tracking Evidence vs. Font Myths
*Primary sources: Luz Rello & Ricardo Baeza-Yates, ASSETS 2013 (eye-tracking study, $n = 48$ dyslexic readers across 12 typefaces) & Universal Access in the Information Society 2017; Marco Zorzi et al., PNAS 2012 (visual crowding); Rello & Bigham, W4A 2017 (background halation).*

| Empirical Finding | Quantitative Evidence | Compiler Rule for `AG-FrontEnd` Deliverables |
| :--- | :--- | :--- |
| **Specialist "dyslexia fonts" (`OpenDyslexic`) are not a silver bullet** | Controlled eye-tracking (*Rello & Baeza-Yates, 2013; Wery & Diliberto, Annals of Dyslexia 2017*) found **no statistically significant reading-speed or fixation-duration improvement** from weighted-bottom fonts over clean sans-serifs (`Helvetica`, `Verdana`, `Arial`) or monospaced faces, and many readers disliked their aesthetic stigma. | Default to clean humanist/grotesque sans-serifs with **open apertures and distinct mirror-pair glyphs** (`I` vs `l` vs `1`, `b` vs `d`, `p` vs `q` — e.g., `Plus Jakarta Sans`, `Source Sans 3`, `Atkinson Hyperlegible`, `Lexend`). Never force novelty dyslexia fonts as the default. |
| **Italics severely degrade dyslexic eye fixations** | In Rello's 12-font eye-tracking matrix, **italic styles (`Arial Italic`) produced the longest fixation durations and highest regression rates** of every tested font. | **Ban `font-style: italic` on body paragraphs and UI instructions** (`>= 12 words`). Compile emphasis as `font-weight: 600` or left-border callouts instead. |
| **Extra letter/word spacing cures "visual crowding"** | *Zorzi et al. (PNAS, 2012)* proved that subtly widening inter-letter (`+0.04em` to `+0.12em`) and inter-word (`+0.10em` to `+0.16em`) spacing **doubled reading accuracy** and boosted speed by **>20%** without any training. | Build a `"Spacious Reading"` CSS token preset (`letter-spacing: 0.035em; word-spacing: 0.08em; line-height: 1.65; max-width: 60ch; font-size: 1.125rem`) and enforce WCAG 1.4.12 resilience (`checkTextSpacingOverflow`) in [`scripts/north-star-audit.mjs`](../../scripts/north-star-audit.mjs). |
| **Pure `#FFFFFF` + `#000000` triggers scotopic glare / halation** | Stark `21:1` black-on-pure-white causes letter "swimming" (Irlen/scotopic visual stress). Soft off-white grounds (`L ≈ 0.965–0.985`) shorten fixation duration for both dyslexic and neurotypical readers (*Rello & Bigham, 2017*). | Keep **Focus's own studio chrome** crisp cool-mist (`#f8fcfb`, strictly honoring [`CAT-SAMURAI.md`](../../docs/CAT-SAMURAI.md#L7-L12)'s **no-beige rule**), and set deliverable light-mode surfaces to crisp cool-white/slate-tint (`OKLCH L = 0.98, C <= 0.01`) with deep charcoal ink (`L = 0.18`, contrast `~14.5:1`) rather than vibrating `#000` on `#FFF`. |

### B. Autism / ASD — The AASPIRE Empirical Guidelines
*Primary source: Dora Raymaker et al., "Development of guidelines for inclusive web-based systems for autistic adults" (Autism in Adulthood, 2019, `PMC6485264`, validated with $n = 170$ autistic adults → **97% rated easy to use, 95% easy to understand**).*

1. **Sensory & Chromatic Calm**: Hyper-reactive visual cortices experience pain or cognitive shutdown from neon saturation (`OKLCH C > 0.22`), background patterns behind text, and peripheral motion. Every deliverable palette should include a **`Calm Sensory` token mode** that caps accent chroma (`C <= 0.10`), strips decorative background grain/grid textures ([`engine.ts`](../../src/lib/engine.ts#L117-L133)), and disables non-essential transitions.
2. **Pragmatic & Literal Microcopy**: Autistic readers process text literally. Marketing idioms (*"Kick the tires"*, *"Magic link"*, *"Drop us a line"*) and unexplained data collection create friction and distrust:
   - **Rule**: Pair every non-obvious input with a plain **pragmatic reason** (*"Phone number — used only to text appointment updates, never for marketing"*).
   - **Rule**: Provide **explicit escape options** on closed-choice questions (`"Not sure yet"`, `"Not applicable"`, `"Prefer not to say"`) so literal thinkers are never forced into an inaccurate binary answer.
3. **Predictable Action Commitments**: Before clicking any primary button, state **exact next-step consequences** directly below or inside the CTA cluster (*"Continue to review — nothing will be charged or published yet"*). Prefer **visible radio cards** over closed dropdown menus whenever choices are `<= 5`.

### C. ADHD & Executive Function — Working-Memory & Exogenous Attention Math
*Primary sources: Nelson Cowan, Behavioral and Brain Sciences 2001 (true working-memory capacity = $4 \pm 1$ chunks); W3C COGA `Making Content Usable` (2025/2026); IJIMAI 2026 ADHD Web Adaptation Study.*

1. **Exogenous Attention Shield**: Moving badges, unread red-dot pulses, delayed newsletter modals, and floating chat widgets trigger involuntary superior-colliculus saccades that wipe out task context. `AG-FrontEnd` deliverables must **ban timed/scroll-triggered popups** and suppress non-critical toast notifications while focus is inside a `<form>` or checkout flow.
2. **Externalized Working Memory (`<= 4` Chunks Rule)**: Never force users to remember information from a previous screen or scrolled-away header:
   - Keep a **persistent compact choice summary** visible across multi-step flows.
   - **Keystroke-level local draft persistence** with honest status (`"Saved to this device just now"`) + one-click `"Clear draft"`.
   - Break forms exceeding 5 fields into logical **2–4 field visual fieldsets** with visible step milestones (leveraging Hull's **Goal-Gradient Effect** without artificial time pressure).

### D. Dyscalculia & Numeracy Anxiety (~5% of Adults)
*Primary source: UK Government Digital Service (GOV.UK) Dyscalculia & Numeracy Accessibility Research (2022–2025).*

1. **Ban `<input type="number">` for Non-Quantity Identifiers**: Credit cards, phone numbers, postal/ZIP codes, SSNs, and 6-digit OTPs are *identifiers*, not quantities. `<input type="number">` adds accidental scroll-wheel mutation, strips leading zeros, and rejects spaces. Compile these as:
   ```html
   <input type="text" inputmode="numeric" pattern="[0-9 ]*" autocomplete="one-time-code" />
   ```
   and **strip spaces/hyphens in code** so users with dyscalculia can type `482 910` in readable 3-digit chunks without validation errors.
2. **Do the Math & Timezone Translation in the UI**: Never display raw `"11/04/2026"` (ambiguous US/EU month-day order!) or force mental subtraction. Always render **`"Wednesday, Nov 4, 2026 (in 6 days)"`** and pre-calculate unit/annual deltas (**`"\$39/month (\$468/year — saves \$108 vs. monthly)"`**) alongside a simple proportional visual bar.

### E. Resolving Conflicting Neurotypes: The `<CognitiveComfortBar />` Architecture
Different neurodivergent profiles have **genuinely opposite sensory optima** (e.g., low-vision or stimulation-seeking ADHD users benefit from crisp high contrast, whereas hyper-sensory autistic or Irlen/migraine users need muted low-arousal contrast).

> [!TIP]
> **World-Class Architectural Solution**: Ship every `AG-FrontEnd` multi-page site and app with a zero-dependency **`data-comfort` CSS Custom Property Layer** (`standard | spacious | calm | high-contrast`) wired automatically to OS preferences (`prefers-reduced-motion`, `prefers-contrast: more`, `forced-colors: active`) **plus** an optional, unobtrusive `<CognitiveComfortBar />` disclosure in the header/footer so any visitor can tailor spacing, motion, and contrast in 1 click without layout shift.

---

## 2. Quantitative Eye-Tracking Data & Computational Gaze Gates

Human master designers arrange hierarchy around **foveal vision ($~2^\circ$ visual angle)** and **saccade latency ($20\text{–}200\text{ms}$)**. Four landmark eye-tracking datasets give `AG-FrontEnd` hard mathematical rules and an automated Playwright audit gate.

### Key Empirical Eye-Tracking Benchmarks

| Study & Dataset | Measured Eye-Tracking Result | Direct Rule for `AG-FrontEnd` |
| :--- | :--- | :--- |
| **Kate Meyer (NN/g Weak Signifiers Eye-Tracking Study)** | Interfaces with weak clickability signifiers (ghost/text-only CTAs, borderless inputs, un-underlined links) caused **+22% longer task time** and **+25% more wasted fixations** ($p < 0.005$). Only **50%** of users shifted gaze from a heading to a flat CTA vs. **86%** when strong signifiers were present. | Primary CTAs must have solid high-contrast fills + subtle crisp edge/elevation; secondary interactive controls need `>= 3:1` border/surface contrast (`WCAG 1.4.11`); inline prose links must maintain persistent underlines (`text-underline-offset: 0.18em`). |
| **Matteo Penzo (UXmatters Form Label Eye-Tracking)** | **Top-aligned regular-weight labels** (`4–6px` above input): **50ms saccade** (label + input captured in **1 single foveal fixation**).<br>• Bold top labels + heavy dark input borders: **80ms (+60% slower)**.<br>• Right-aligned left column labels: **170–240ms**.<br>• Left-aligned left column labels: **500ms (10× slower!)**. | Standardize all generated vertical forms on **top-aligned medium-weight (`500`) labels**, `5px` label-to-input gap, `18px` inter-field gap, and `1px` calm input borders (`OKLCH` neutral border `>= 3:1` on focus/hover) so borders never visually out-shout labels. |
| **Nielsen & Pernice (NN/g Text Scanning Patterns, >1,500 eye-tracked readers)** | The famous **F-Pattern is a failure state** caused by unchunked prose walls—users drop the right half of lines and miss critical rules. Well-architected pages induce the **Layer-Cake Pattern** (scanning subheadings then diving into relevant sections) and **Spotted Pattern**. | Enforce a subheading, bullet group, or visual break every `<= 90 words`; keep prose width `55–68ch`; **front-load the first 2–3 words (`~11–15 chars`)** of every heading, bullet, and button with high-information-scent verbs/nouns (*"Download tax receipt"*, not *"Click here if you want to download..."*). |
| **Ruth Rosenholtz (`Feature Congestion`, *Journal of Vision* 2007) + `UEyes` Dataset (*Jiang et al., CHI 2023 / `arXiv:2402.05202`*, 1,980 UIs, ~20K eye-tracked scanpaths)** | Perceived clutter and visual search latency spike **exponentially** once multi-scale covariance of color, luminance contrast, and edge orientation crosses `FC > 6.5` (web UI mean `FC = 5.90, SD = 1.70`). `UEyes` proves web/app viewers exhibit strong **top-left + upper-center initial fixation bias** during the first `1,000ms` (first 3 fixations). | Build a **Computational Clutter & First-3-Fixations Gate** directly into [`scripts/north-star-audit.mjs`](../../scripts/north-star-audit.mjs) (detailed below). |

### How to Build the Automated Gaze & Clutter Gate in `AG-FrontEnd`
Because [`AG-FrontEnd`](../../) already runs headless Chromium in [`scripts/north-star-audit.mjs`](../../scripts/north-star-audit.mjs), we can capture the rendered `1440×900` desktop and `390×844` mobile frames into a lightweight Node/Canvas pixel buffer (`<60ms` per screenshot, zero external API needed) and compute:
1. **Rosenholtz Feature Congestion Score (`FC`)**: Multi-scale Gaussian pyramid (`3 scales`) in perceptual `OKLab` space measuring local covariance of lightness (`L`), opponent chroma (`a, b`), and Sobel edge orientation. **Gate**: Flag any calm/editorial screen with `FC > 5.5` (or dense dashboard `FC > 6.8`) and highlight the exact congested bounding box in Focus's critic!
2. **Predictive First-3-Fixations Scanpath (`UEyes`-Calibrated Saliency + Inhibition-of-Return)**: Combine center-surround luminance/chroma contrast, typographic scale weight, and `UEyes` web spatial priors to predict Fixations `#1`, `#2`, and `#3`. **Gate**: Verify automatically that:
   - **Fixation #1** lands on the primary `<h1>` value proposition or task title,
   - **Fixation #2** lands on the primary input, key proof visual, or price/summary,
   - **Fixation #3** lands on the primary CTA button—**not** on a decorative badge, nav link, or closed `<select>` dropdown!

---

## 3. Cross-Generational Intuitiveness (Ages 12 to 85+ on One Unified UI)

*Primary sources: Nielsen Norman Group Usability for Senior Citizens & Young Adults longitudinal studies; Amouzadeh et al., "User experience heuristics and guidelines for older adults," Aging Clinical and Experimental Research (Aug 2025 systematic review of 132 empirical studies, `PMC12350549`).*

### Why Interfaces Break Across Generations
Between ages **25 and 60**, average web task speed shifts by **~0.8% per year**; adults **65+** take **43% longer** and hit **2×+ error rates** on trend-chasing flat websites—while **Gen Z / Alpha (ages 12–28)** abandon clunky, slow, verbose "enterprise" forms within **seconds** (`<400ms` Doherty latency expectation) and exhibit extreme **banner blindness** toward anything styled like a promo card.

The physiological and mental-model causes are completely solvable simultaneously:
- **Ocular Aging (60+)**: *Senile miosis* shrinks pupil diameter so a 60-year-old retina receives **~33% of the light** of a 20-year-old's, while *crystalline lens yellowing* absorbs short-wavelength blue/violet light (making trendy pale-blue/slate-grey `3:1` UI borders and `12px` muted text nearly invisible).
- **Motor Kinematics (Both Thumb-On-The-Go Youth & 65+ Tremor)**: Hover-dependent mega-menus, tiny `28px` icon buttons, swipe-only mobile gestures, and drag-only reordering punish *both* a 22-year-old walking one-handed with groceries and a 76-year-old with mild essential tremor!

### The "Dual-Channel" Architecture (Zero Patronizing "Senior Mode")
World-class human product teams (Apple, GOV.UK, Stripe, Wise) never segregate users into a stigmatizing "elderly view." Instead, they pair an **Unmistakable Visible Floor** with an **Instant Power Ceiling**:

| UX Dimension | Channel 1: Unmistakable Visible Floor (Protects 65+, Novices, Tired/Mobile Users) | Channel 2: Instant Power Ceiling (Delights Gen Z, Engineers, Daily Pros) |
| :--- | :--- | :--- |
| **Navigation & Discovery** | Persistent top/side labels (`<= 5–6` top-level items), **Icon + Explicit Text Label** (never unlabeled icons), clear `"Back to [Step]"` breadcrumb links. | Global `⌘K` / `Ctrl+K` command palette ([`cmdk`](../../package.json#L73) is already installed in `AG-FrontEnd`!), `/` quick-filter, instant `<80ms` client transitions. |
| **Interactive Signifiers & Hit Targets** | `44–48px` minimum hit area with `>= 8px` gap between adjacent targets; tactile `1px` button/input borders; `APCA Lc >= 75` body ink (`16–18px` base). | Full keyboard navigation (`Tab`, arrow roving tabindex, `⌘Enter` submit), smart clipboard paste (pasting a 6-digit OTP or full address auto-fills cleanly). |
| **Gestures & Manipulation** | **Zero gesture-only or hover-only actions**: every swipe-to-archive, drag-to-sort, or hover action row also renders an explicit accessible `"Move"` / `"More"` button. | Smooth touch swipe/drag with spring physics (`vaul` / CSS transforms) and instant `⌘Z` + visible `"Undo"` pill for fearless speed. |
| **Trust & Error Safety** | Reassuring microcopy right beside actions (*"Free to reschedule up to 24h before"*), inline recovery on blur (never clearing typed fields), reversible soft-deletes. | Optimistic UI state updates (`<100ms` perceived feedback) so fast users never wait on network spinners for routine toggles. |

---

## 4. Everything Else Needed for True World-Class Human Parity

Beyond visual craft (Turn 3) and perceptual/cognitive science above, senior human frontend engineers and software architects consistently build **four invisible structural layers** that almost no vibe-coding tool generates today:

1. **Global Script, RTL & `+35%` Text-Expansion Resilience (i18n/L10n)**:
   - English UI labels expand by **+30% to +40%** in German, Spanish, French, and Portuguese (`"Save"` → `"Speichern"`, `"Views"` → `"Visualizaciones"`). AI-generated fixed-width pills and navbar grids shatter immediately under translation or browser auto-translate.
   - **Human Architect Standard**: Use **CSS Logical Properties** everywhere (`padding-inline`, `margin-inline-start`, `inset-inline-end`, `text-align: start`) so Arabic/Hebrew `dir="rtl"` works with zero layout rewrites; add CJK-safe wrapping (`overflow-wrap: break-word; word-break: keep-all` for Korean); and follow **W3C Personal Names Around the World** (single `"Full name"` + optional `"What should we call you?"` instead of rigid ASCII-only `First` / `Last` regexes that reject `"Ng"`, `"O'Connor"`, `"María José"`, or mononyms, paired with WCAG 1.3.5 `autocomplete` tokens).
2. **Core Web Vitals & Zero-Jank Runtime Discipline (`CLS = 0.000`, `INP < 100ms`)**:
   - **Zero Layout Shift on Validation**: Amateur forms insert error text dynamically and push the `"Submit"` button down `24px` right as the user clicks—causing missed clicks! Senior engineers reserve vertical helper/error slots or animate smoothly without shifting action targets, pair web fonts with `size-adjust` fallback metrics, and enforce `aspect-ratio` on all media.
   - **URL-Synchronized State**: Tabs, filters, search queries, drawers, and wizard steps sync cleanly to URL search params (`?step=2&view=list`) so **Browser Back, Refresh, and Copy-Link** work deterministically.
   - **Semantic HTML5 Before ARIA**: Native `<dialog>` (focus-trapping + `Esc` + top-layer backdrop), `<search>`, `<fieldset>` + `<legend>`, and `<output aria-live="polite">` before heavy JS wrappers.
3. **Self-Teaching ("Educational") Interfaces**:
   - Your North Star specifically calls for deliverables that are **educational** as well as intuitive. World-class apps teach through **progressive inline context**:
     - *Interactive Empty States*: Never show a dead `"No items found"` box—explain what lives here in 1 plain sentence, show a realistic ghost preview or **"Load sample example"** button, and provide 1 primary creation CTA.
     - *Click-Accessible Plain-Language Explainers*: Replace hover-only `title` tooltips (which fail on mobile, keyboard, and 65+ tremor) with clickable/focusable `<Popover>` micro-cards that define domain terms in 1 sentence + concrete example.
4. **Offline, Slow-3G & Idempotent Submission Armor**:
   - Double-clicking `"Pay"` or `"Book"` on a spotty train Wi-Fi connection must **never** double-submit (idempotency lock + inline `"Confirming..."` button state that preserves button width via CSS grid stacking so the button doesn't shrink!). If offline, preserve all typed inputs and banner calmly: *"Connection paused — your answers are saved on this device and ready to retry."*

```mermaid
flowchart LR
  Intent["User Vibe Prompt\nin AG-FrontEnd"] --> Compiler["Perceptual & Cohort Compiler\n(engine.ts + neuro.ts + tokens)"]
  Compiler --> Primitives["Human-Grade Primitives\n• 50ms Top-Label Forms\n• Dyscalculia-Safe Inputs\n• Dual-Channel Controls\n• data-comfort Token Layer"]
  Primitives --> Output["Exported Site / App\n(renderAuthoredPage / exportPack)"]
  Output --> Gate["Playwright Perception & Stress Gate\n• Rosenholtz Clutter (FC <= 5.5)\n• UEyes First-3-Fixations Check\n• 200% Zoom + WCAG 1.4.12 Spacing\n• +35% i18n + RTL + 75yo Vision/Motor Sim"]
  Gate -- "Auto-Repair Loop" --> Compiler
```

---

## 5. Six New Rare & High-Leverage Assets to Add to `AG-FrontEnd`

Complementing the 8 craft assets from our previous report, these **6 perception, cognitive, and cross-generational assets** will give [`AG-FrontEnd`](../../) capabilities no commercial vibe-coding platform currently ships:

1. **`north-star-kit/perception/` — Rosenholtz Feature Congestion + `UEyes` First-3-Fixations Scorer**:
   - Pure TypeScript/Canvas ~350-line visual perception analyzer calibrated against the open **UEyes dataset** (`1,980` eye-tracked UIs) and Rosenholtz (2007). Outputs a deterministic **Visual Clutter Score (`FC`)** and **Predicted Gaze Scanpath (`1 → 2 → 3`)** inside both [`InteractionLab.tsx`](../../src/components/InteractionLab.tsx) and [`scripts/north-star-audit.mjs`](../../scripts/north-star-audit.mjs).
2. **AASPIRE + GOV.UK + ISO 24495-1 Pragmatic Microcopy & Idiom Linter**:
   - Curated offline dictionary of ~400 ambiguous tech idioms, dark-pattern urgency phrases, unlabeled icon names, and cryptic error strings mapped to **literal, calm, cross-generational replacements** (catching *"Oops! Something went wrong"* or *"Magic link sent"* before export).
3. **Inclusive & Dyscalculia-Safe Form Primitives Library (`src/deliverable-primitives/forms/`)**:
   - Production-ready, zero-Tell components: `<NumericIdentifierField />` (space-grouping tolerant `inputmode="numeric"`), `<HumanDateAndRelative />` (unambiguous month name + relative day delta), `<PrecomputedPriceSummary />`, `<UniversalPersonName />`, and `<ZeroShiftFieldError />` (`50ms` Penzo saccade geometry baked in).
4. **Shippable `<CognitiveComfortBar />` (`<2 KB` CSS Custom Property Switchboard)**:
   - Optional self-contained preference widget + CSS token sheet (`Standard`, `Spacious Reading`, `Calm Sensory`, `High Contrast`) that `AG-FrontEnd` can bundle into any generated customer website or web app.
5. **Automated Pseudo-Localization (`+35%`), CJK/RTL & WCAG 1.4.12 Stress Harness**:
   - Playwright audit module that mutates text nodes (`"Book now"` → `"[Ɓööķ ñöŵ +35% !!!]"`), flips `dir="rtl"`, injects WCAG 1.4.12 dyslexia spacing overrides, and zooms to `200%` at `320px` & `1440px`—catching every clipped label, overlapping badge, or broken flex row automatically.
6. **Synthetic Cross-Cohort Persona Simulator (`Age-75 Ocular/Motor` + `Gen-Z Keyboard/Thumb` + `ADHD Interruption`)**:
   - Browser test runner profile in [`scripts/north-star-audit.mjs`](../../scripts/north-star-audit.mjs) that applies an SVG ocular lens-yellowing + 33%-luminance contrast matrix, tests `±6px` pointer jitter around every control, verifies 100% keyboard/paste completion without mouse hover, and fails if any mid-task popup steals focus.
