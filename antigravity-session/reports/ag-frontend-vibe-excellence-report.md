# Outperforming Vibe-Coding Tools on Frontend UI & UX (`feat/north-star-art-and-science`)

**Workspace:** [`AG-FrontEnd`](../../) · **Branch:** `feat/north-star-art-and-science`  
**Zero Paid AI:** `AI_SPENDING_ENABLED = false` in [`ai-policy.ts`](../../src/lib/ai-policy.ts) · **Sub-2 ms Local Execution**

---

## 1. Why Open-Loop Vibe-Coding Tools Underperform on Frontend UI/UX

Tools like **Replit, Cursor, Lovable, v0, and Bolt** generate UI **open-loop**: an LLM predicts CSS/Tailwind tokens statistically without running a perceptual color solver, concentric geometry verifier, Fitts’s Law target check, or layout-shift browser harness before handing code to the user. That structural gap causes four recurring failure modes:

1. **Perceptual & Dark-Mode Drift:** Arbitrary `indigo-600`/`purple-600` defaults, unreadable `text-gray-400` on tinted cards, and muddy or halating dark modes.
2. **Expensive Prompt-and-Pray Repair Loops:** Users spend multiple turns and paid credits asking *"fix the contrast on the pricing card without breaking my layout"*, often regressing neighboring components.
3. **Mechanical Ergonomic Regressions:** `outline-none` stripping keyboard focus, `h-7`/`py-1` tap targets under `44px`, `transition-all` layout thrashing without `prefers-reduced-motion`, and `<div onClick>` non-controls.
4. **Session-to-Session Style Drift:** Follow-up AI edits ignore earlier token choices unless locked by deterministic CSS variables and machine-readable rule files.

---

## 2. Four Best-in-Class Capabilities Added to `AG-FrontEnd`

```mermaid
flowchart TD
  Brief["Owner Brief / Vibe-Coded JSX"] --> Solver["1. Perceptual OKLCH Solver + Light/Dark Twin (ui-self-healer.ts)"]
  Brief --> Surgeon["2. Deterministic Vibe-Code Surgeon (vibe-code-rescue.ts)"]
  Solver --> OOUX["3. OOUX Sections + Zero-JS Mobile Nav (render-authored-page.ts)"]
  Solver --> Kit["4. Runnable React 19 + Tailwind v4 + Anti-Drift Lock Kit (vibe-component-kit.ts)"]
  Surgeon --> Kit
```

### 1. Bounded 3-Round CEGAR UI Self-Healer & Perceptual Light ↔ Dark Twin ([`ui-self-healer.ts`](../../src/lib/ui-self-healer.ts))
- **[`solvePerceptualContrast`](../../src/lib/ui-self-healer.ts#L45) & [`solveDualGroundContrast`](../../src/lib/ui-self-healer.ts#L83):** Uses 28-step `OKLCH` lightness bisection while preserving brand hue $H$ and clamping sRGB chroma—closing the `muted/surface` contrast gap without turning colors gray like linear RGB mixing.
- **[`synthesizePolarityTwin`](../../src/lib/ui-self-healer.ts#L109):** Synthesizes a paired Light ↔ Dark palette in `< 1 ms` with **Hunt-effect chroma damping (`0.88x`)**, **Bezold–Brücke blue-violet hue stabilization**, anti-halation dark grounds (`L = 0.165` ground, `L = 0.215` card), and verified `>= 4.5:1` WCAG + `|Lc| >= 60/75` APCA across every Gallery direction.
- **[`healVibeDesign`](../../src/lib/ui-self-healer.ts#L208):** Runs a bounded 3-round **Counterexample-Guided Autonomous Repair (`CEGAR`)** loop (Round 1: 7-pair `OKLCH` contrast & surface polarity/undertone harmony; Round 2: Fitts’s Law button enclosure, older-adult/phone spacing, word-shape casing, fluid scale floor, and 1-signature-finish calm; Round 3: `composition` ↔ `heroLayout` sync & verbatim lead deduplication) with fixed-point idempotence and an auditable `RepairStep[]` receipt in [`ArtAndScienceMeter.tsx`](../../src/components/ArtAndScienceMeter.tsx#L156).

### 2. Local Vibe-Code Surgeon for Replit / Cursor / Lovable Markup ([`vibe-code-rescue.ts`](../../src/lib/vibe-code-rescue.ts), [`VibeCodeSurgeonPanel.tsx`](../../src/components/VibeCodeSurgeonPanel.tsx))
- Live inside `/quality` ([`QualityWorkbench.tsx`](../../src/components/QualityWorkbench.tsx#L517)): paste raw JSX, TSX, or Tailwind HTML from any AI generator.
- **[`detectVibeDefects`](../../src/lib/vibe-code-rescue.ts#L89) & [`auditAndRescueVibeCode`](../../src/lib/vibe-code-rescue.ts#L334):** Diagnoses **12 signature vibe-coding UI/UX defects** with line numbers and deterministically rewrites mechanical failures in `< 5 ms` (restoring `:focus-visible` outlines, upgrading compact controls to `min-h-11` + `active:scale-[0.98]`, stepping nested `rounded-3xl` → `rounded-xl` concentrically, replacing `transition-all` with compositor-safe `motion-reduce` transitions, left-aligning long prose to `65ch`, stripping structural emojis, and generating paired Light/Dark `focus-vibe-tokens.css`), while honestly flagging `<div onClick>` semantics and stock marketing copy for human review.

### 3. OOUX Structured Sections (`metrics`, `plans`, `faqs`) & Zero-JS Mobile Navigation ([`render-authored-page.ts`](../../src/lib/render-authored-page.ts), [`ContentEditor.tsx`](../../src/components/ContentEditor.tsx))
- Extends [`Content`](../../src/lib/design.ts#L76) backward-compatibly with optional verified **Key Facts (`metrics`)**, **Options & Rates (`plans`)**, and **Common Questions (`faqs`)** native `<details>` disclosures—rendering a section **only** when real owner words exist and keeping legacy [`contentHandoffJson`](../../src/lib/content-handoff.ts#L4) output byte-for-byte identical.
- Adds a responsive, zero-JS `<details class="mobile-nav">` disclosure menu at `<= 680px` when multiple sections exist (`48px` tap targets, `forced-colors` border safety, and **measured `CLS = 0`** across all 5 compositions and 6 Chromium scenarios).

### 4. Runnable React 19 + Tailwind v4 Component Kit + Vibe-Coding Anti-Drift Lockfiles ([`vibe-component-kit.ts`](../../src/lib/vibe-component-kit.ts))
- One-click **`Download React + Tailwind kit`** in [`AuthoredPageEditor.tsx`](../../src/components/AuthoredPageEditor.tsx#L454) exports `focus-react-kit.zip`—a validated Vite + React 19 + TypeScript + Tailwind v4 starter containing:
  - Paired Light + Dark perceptual `OKLCH` CSS variables (`src/styles/tokens.css`), `ThemePolaritySwitch.tsx`, Escape-safe `SiteHeader.tsx` mobile drawer with focus restoration, and modular `PageSections.tsx`.
  - Strict data/view separation (`src/data/page-content.ts` with Unicode-escaped untrusted text and zero `dangerouslySetInnerHTML`).
  - **`DESIGN-LOCK.json`**, **`CLAUDE.md`**, and **`.cursor/rules/focus-ui-lock.mdc`** so opening the kit inside Cursor, Claude Code, or Replit keeps future AI edits bound to Focus’s perceptual tokens, concentric radii, and `44px+` target floors.

---

## 3. Candid Competitive Matrix: Where Focus Wins vs. Where Full-Stack IDEs Still Lead

> [!IMPORTANT]
> Per [`NORTH-STAR-REVIEW.md`](../../docs/NORTH-STAR-REVIEW.md), Focus claims superiority **only** on deterministic, measured frontend craft invariants—not on arbitrary backend/full-stack synthesis or unmeasured human taste.

| Capability | Replit / Lovable / Bolt | Cursor / Claude Code (Unassisted) | `AG-FrontEnd` (`feat/north-star-art-and-science`) |
| :--- | :--- | :--- | :--- |
| **7-Pair Perceptual Contrast (`OKLCH` + `APCA Lc` + `WCAG 2.2`)** | Unverified LLM guesses; frequent `gray-400` failures | Only if manually prompted & checked | **Best-in-class:** `< 1 ms` `OKLCH` bisection solver across ground, card, muted & CTA |
| **Light ↔ Dark Polarity Twin** | Ad-hoc dark classes; frequent halation or muddy grays | Manual token authoring | **Best-in-class:** `< 1 ms` Hunt-damped, Bezold–Brücke stabilized twin across all palettes |
| **Closed-Loop UI Self-Repair** | Multi-turn paid prompt retries (\$\$ + regressions) | Requires external linter/test loop | **Best-in-class:** Bounded 3-round deterministic `CEGAR` healer + step-by-step receipt |
| **Rehabilitating Existing Vibe-Coded JSX/Tailwind** | Re-prompts LLM; often rewrites working logic | Manual file-by-file prompting | **Best-in-class:** Local `< 5 ms` Vibe-Code Surgeon repairs 9/12 mechanical defects offline |
| **First-Load Font `CLS` & 6-Scenario Browser Proof** | Unmeasured (`swap` shifts, `320px` overflow) | Manual Playwright setup required | **Best-in-class:** `font-display: optional` embedded WOFF2 (`CLS = 0`) + 14-check Chromium runner |
| **Arbitrary Multi-Route Backend, Auth & DB Logic** | **Leads** (full-stack cloud sandboxes & DBs) | **Leads** (full repo editing & terminal) | **Out of scope by design** — Focus exports the locked React/Tailwind UI foundation *into* Cursor/Replit |
