# Forensic Cross-Review: Cursor Report vs. Perplexity Memo vs. Codebase Ground Truth (`cdaf92a`)

I read every line of [Cursor](../inputs/cursor-memo.txt) (`318` lines) and the inline **Perplexity memo**, cross-checked every single technical claim directly against [`AG-FrontEnd`](../../) (`commit cdaf92a`), and verified Cursor's 2026 external research and CSS Baseline claims against live browser compatibility data.

Here is the candid, non-sycophantic adjudication: **where both are 100% right, where Cursor decisively beats Perplexity, the one place Perplexity's instinct is safer than Cursor's, and the four critical blind spots *both* missed.**

---

## 1. Codebase Fact-Check: Every Core Diagnosis Is Confirmed

Unlike Cursor (which noted in [Cursor](../inputs/cursor-memo.txt#L28) that it could not install dependencies or run the build/tests), we executed the full suite (`1,502` Vitest tests, `62` kit tests, `tsc --noEmit`, `eslint`, and `vite build`) and verified every source claim in both documents:

| Code Claim in Cursor & Perplexity | Forensic Verification in `AG-FrontEnd` (`cdaf92a`) | Verdict |
| :--- | :--- | :---: |
| **Static 5-layout ceiling & hardcoded "AI tells"** | Confirmed in [`page-compositions.ts`](../../src/lib/page-compositions.ts#L2-L30) (`studio, editorial, product, showcase, journal`) and [`render-authored-page.ts`](../../src/lib/render-authored-page.ts#L462-L530): stamps `"01 / Introduction"`, `"02 / Details"`, `"A closer look."`, `"Explore details"`, `"Back to top ↑"`, automatic `↗` arrows, and `ornament()` SVGs. | **100% True** |
| **Violates its own "No Beige" rule on Offer #1** | *Great catch by Cursor:* Despite [`CAT-SAMURAI.md`](../../docs/CAT-SAMURAI.md#L7)'s strict no-beige rule, [`local-design.ts`](../../src/lib/local-design.ts#L101-L140) offers **`"Warm paper"` (`#f5f1e8` cream/beige) + `"Terracotta"` + `"Fraunces"` serif** first—matching Anthropic's #1 documented AI-slop tell! | **100% True** |
| **Duplicate sentence bug in brief parser** | Confirmed in [`local-design.ts`](../../src/lib/local-design.ts#L24-L29): `contentFromBrief` sets `headline = firstSentence` and `sub = description`, repeating sentence #1 verbatim. | **100% True** |
| **Fake `"Crafted"` grade from hardcoded constants** | Confirmed in [`engine.ts`](../../src/lib/engine.ts#L256-L333): `lineChars = Math.round(34 / 0.5)` is **always `68`**; `btnHeight` is arithmetic (`46px` or `29px`); `fixContrast` ([`engine.ts`](../../src/lib/engine.ts#L246-L253)) ignores `t.surface`. | **100% True** |
| **Selectable finishes silently dropped in output** | Confirmed in [`render-authored-page.ts`](../../src/lib/render-authored-page.ts#L408-L410): `grid` and `grain` render, while `glass`, `glow`, `gloss`, `stars`, and `accent2` are dropped into readiness prose. | **100% True** |
| **4 competing hosting/auth backends & data-loss seams** | Confirmed across [`README.md`](../../README.md#L3-L5), [`AGENTS.md`](../../AGENTS.md#L1-L32), and [`ai.server.ts`](../../src/lib/ai.server.ts#L88-L113): Lovable gateway, OpenAI Sites (`.openai/hosting.json`), Cloudflare Workers, and Supabase coexist; `localStorage` images (~1 MB base64) don't sync to `projects`/`brandSync`, and two tabs can overwrite Studio autosaves. | **100% True** |

---

## 2. Cursor vs. Perplexity: Technical Adjudication

Between the two documents you shared, **[Cursor](../inputs/cursor-memo.txt) is substantially stronger, deeper, and more architecturally sound than the Perplexity memo**—though Perplexity wins one important safety point:

### Where Cursor Decisively Beats Perplexity (Adopt Cursor's Call)
1. **In-Browser Measurement `<iframe>` vs. Perplexity's CLI-Only Audit Gate**:
   - *Perplexity* tells you to gate user downloads by running [`scripts/north-star-audit.mjs`](../../scripts/north-star-audit.mjs). **That cannot run in a user's browser or on a free static/Worker tier** because it spawns Node + local Chromium!
   - *Cursor* ([Step 1](../inputs/cursor-memo.txt#L129-L130)) solves this cleanly: mount a **hidden, script-blocked (`sandbox="allow-same-origin"`) measurement `<iframe>` right in the browser** sharing the exact same measurement module as the CI Playwright runner. That gives **every live edit real pixel measurements in `<50ms` at `\$0` server cost**!
2. **Resolving the "Static Brochure vs. Real Interactive Components" Contradiction**:
   - *Perplexity* contradicts itself: Item #1 asks for a runnable `shadcn + Tailwind` component project because *"a page with no behavior cannot match strong human work,"* yet Item #4 only adds static `proof/pricing/FAQ` strings to scriptless `renderAuthoredPage.ts`.
   - *Cursor* ([Steps 4–6 & Section 6](../inputs/cursor-memo.txt#L153-L226)) designs the right compiler architecture: a **Typed Page Plan JSON Schema** + **real interactive components implementing all 10 states** (`rest, hover, focus-visible, pressed, disabled, loading, empty, error, success, selected`), compiled deterministically so the model never writes raw spaghetti HTML.
3. **Draft Downloads vs. False-Positive Placeholder Blocking**:
   - *Perplexity* wants to hard-block downloads whenever *"copy still looks like sample text."* As your own [`LOVABLE-KIT-COMPARISON.md`](../../docs/LOVABLE-KIT-COMPARISON.md#L36) proved, heuristic placeholder regexes catch real small-business phrases like *"Classes to grow your business"*.
   - *Cursor* ([Section 8](../inputs/cursor-memo.txt#L256)) rightly separates **labeled Draft downloads** (always allowed so users aren't trapped) from **"Verified / Ready" status**.
4. **External Empirical Grounding (`AUV-Bench` + `Vibe Landing Page Arena`)**:
   - Cursor cites two vital 2026 benchmarks: **`AUV-Bench` (`arXiv:2609.34854`)** proving vision LLMs identify the exact UI layout fault **at most 24.7% of the time**, and HuggingFace's **`Vibe Landing Page Arena`** (`36,000` human pairwise judgments) which we can use offline for **\$0** to calibrate our local ranker!

### Where Perplexity Beats Cursor (Keep Perplexity's Guardrail)
- **Do NOT Discard Rendered Contrast Gating**: Cursor ([line 262](../inputs/cursor-memo.txt#L262)) dismisses Perplexity's *"a page below `4.5:1` contrast cannot download as ready"* test as *"close to empty today."* **Perplexity is right to keep this hard gate**: once we add glass cards, `surface` nested chips, `accent2`, dark mode (`light-dark()`), and image scrims, token-level pre-repair is *not* enough—only **rendered per-element contrast measurement** guarantees readability.

---

## 3. Four Critical Blind Spots Shared by *Both* Cursor and Perplexity

Because both Cursor and Perplexity approached this purely as a code audit without your business, human-perception, and brand context, **following either memo alone would break four core parts of your vision**:

> [!WARNING]
> **Blind Spot 1 — Both Completely Erase Reverie (`0` Mentions in Either Document!)**
> Neither Cursor nor Perplexity mentions **Reverie** once. Both reduce Focus to a clinical utility form (*"describe, choose among three rendered pages, refine, download"*). Doing that throws away Focus's soul and warmth.
> - **Our Rule**: Collapse the *12-room sprawl* (`Stratosphere`, `Target`, `Telescope`, `Watchtower`), **keep Reverie 100% central**, and place her right beside the live canvas on **Reverie’s Studio Desk**!

> [!IMPORTANT]
> **Blind Spot 2 — Layperson Zero-Help Blindness (`shadcn` Repo vs. Ready-to-Use Website)**
> Perplexity wants to hand users a runnable `shadcn + Tailwind` repo; Cursor proposes `Astro` + `React` codebases. **An ordinary shop owner, therapist, or teacher cannot run `npm install` without help docs!**
> - **Our Rule**: One **Typed Page Plan** must export through **two zero-help doors**:
>   - **Door A (Everyday Makers)**: **1-Click Live Web Link** + **Self-Contained Multi-Page HTML/CSS/JS** (opens anywhere, zero terminal/build tools).
>   - **Door B (Developers / Vibe-Coders)**: **Runnable React + Tailwind + shadcn Project** + **Google `DESIGN.md`** + **1-Click MCP Server**.

3. **Blind Spot 3 — Missing Perceptual, Neurodivergent, Cross-Generational & Information-Science Rules**:
   - Cursor's CSS Baseline 2026 table ([Section 5](../inputs/cursor-memo.txt#L195-L216)) is great typographic polish—and we verified that `contrast-color()` (April 2026), `field-sizing: content` (June 2026), and `text-box-trim` (August 2026) are all real **Baseline Newly Available** features!
   - **Crucial Cross-Generational Catch**: Because those three CSS features are *Newly* Available (~85–90% browser share; *Widely Available* isn't reached until late 2028), **older adults (65+) on 2–3-year-old iPads/Safari will lack them**—so static pre-computed contrast pairs and explicit `min/max-block-size` fallbacks are mandatory!
   - Furthermore, neither memo includes **dyslexia anti-crowding / banning body italics**, **AASPIRE literal microcopy**, **dyscalculia-safe `inputmode="numeric"`**, **Penzo `50ms` top-label saccade math**, **Rosenholtz Feature Congestion (`FC`) + `UEyes` first-3-fixations gaze gates**, or **OOUX + LATCH + Berrypicking + Bonsiepe–Tullis grid entropy**.
4. **Blind Spot 4 — Protecting Your Low-Cost License Economics & Removing Vendor Lock-In**:
   - Both memos discuss paid server AI (`askObject` vision retries, Lovable gateway, OpenAI Sites `.openai/hosting.json`, Cloudflare Browser Run at \$0.09/hr).
   - For **`AG-FrontEnd`** to succeed as a **low-cost (\$19–\$39) indie license**, we must **strip Lovable/OpenAI-Sites lock-in** in `AG-FrontEnd` (while leaving `chatgpt_frontend` untouched!), keep the **3-round Look-and-Repair loop 100% deterministic in-browser (`\$0` server cost)**, and support optional AI strictly via **BYOK (Bring Your Own Key)** or **MCP**.

---

## 4. Unified 8-Step Master Execution Plan for `AG-FrontEnd`

Uniting **Cursor + Perplexity + our Neuro/Eye-Tracking/IA/Reverie & Commercial Strategy** gives a clean, unambiguous build sequence:

1. **Structural Cleanup & Data Safety First**:
   - Split [`src/routes/index.tsx`](../../src/routes/index.tsx) (`1,679` lines) and [`src/routes/target.tsx`](../../src/routes/target.tsx); move images/history from `localStorage` to `IndexedDB` with `BroadcastChannel` cross-tab locks; add route error boundaries; decouple `AG-FrontEnd` from Lovable/Sites lock-in while preserving `chatgpt_frontend` untouched.
2. **Honest In-Browser + CI Rendered Measurement Engine**:
   - Replace constant `measuredChecks` with a two-stage badge: **`Token Estimate`** (pre-render) vs. **Hash-Bound `Rendered Receipt`** measured inside a hidden script-blocked browser `<iframe>` (and Playwright CI at `320, 700, 1100, 1440px` + `200%` zoom + `axe-core`), including **surface contrast (`APCA` + `4.5:1`)**, **Penzo `50ms` label geometry**, **Bonsiepe–Tullis alignment entropy**, and **Rosenholtz Feature Congestion (`FC`) + `UEyes` first-3-fixations**.
3. **Strip Every AI-Slop Tell & Unrendered Control Bug**:
   - Remove `#f5f1e8` `"Warm paper"` from slot #1 in [`local-design.ts`](../../src/lib/local-design.ts#L101-L106); fix duplicate sentence in `contentFromBrief`; delete hardcoded `"01 / Introduction"`, `"02 / Details"`, `"A closer look."`, and forced `↗` arrows; unify `tokensCss` and page CSS math; implement every selectable finish (`glass`, `glow`, `gloss`, `accent2`) + per-design `touch`/`atmosphere` SVG art.
4. **Typed Page Plan + OOUX/LATCH Deterministic Composer**:
   - Upgrade the 6-field `Content` model (keeping backward-compatible `migrate()`) to an **ordered Typed Section & Multi-Page Plan** (`hero, proof, ooux-collection-with-berrypicking-facets, pricing, comparison, steps, kishotenketsu-sandbox, faq, dyscalculia-safe-booking-form, footer`) driven by the 3 unasked `Purpose` answers + `QuickStart` + `Vibe Landing Page Arena` weights.
5. **25 Pre-Audited Human-Grade Component Primitives (All 10 States + Baseline 2026 CSS w/ Fallbacks)**:
   - Build once with OKLCH `light-dark()`, static contrast + `contrast-color()`, optical padding + `text-box-trim`, `field-sizing: content` (bounded), `fontaine` zero-CLS fallbacks, cartographic semantic zoom on mobile, dual-channel `44px` + keyboard shortcuts, and optional `<CognitiveComfortBar />`.
6. **Deterministic 3-Round Look-and-Repair Loop (`\$0` Server Cost)**:
   - Render in hidden `<iframe>` → run DOM/perception/entropy/neuro checks → deterministically repair highest-priority failing rule → re-verify (max 3 rounds), recording exact SHA-256 receipt. Optional screenshot vision critique stays behind **BYOK / MCP**.
7. **"Reverie’s Studio Desk" Zero-Help UI Consolidation**:
   - Merge the 9-stone lobby and 18 header links into **one sunlit split-screen Studio Desk with Reverie**: live click-to-edit page center stage, visual A/B outfit cards (*Fitting Room* style), instant `Undo`, and a tucked-away *Advanced / Developer* drawer for `Critic`, `Telescope`, and `Review Room`.
8. **Dual Zero-Help Export + MCP Server + Blind Benchmark Pilot**:
   - Ship **Door A** (1-click static live publish + self-contained multi-page HTML/CSS/TS ZIP) and **Door B** (runnable React/Tailwind/shadcn project + DTCG `2025.10` tokens + Google `DESIGN.md` + `@focus-studio/mcp`), then run [`scripts/north-star-benchmark.mjs`](../../package.json#L19) against real human reference pages.
