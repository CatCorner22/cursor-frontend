# Filed proposal — not the working plan

This is the 1 December 2026 specification as supplied. It reviewed `CatCorner22/focus-north-star`. Decisions on it are in [the disposition](../NORTH-STAR-SPEC-DISPOSITION.md). Where this file disagrees with that disposition, the milestones, or the confirmatory design, those documents govern.

---

# Focus North Star — Technical Specification
## Closing the Gap to World-Class Frontend Design Output

**Repo reviewed:** `CatCorner22/focus-north-star` (read-only review; no changes made)
**Goal addressed:** The application must produce frontend design, UI, and UX indistinguishable from world-class human designers.
**Date:** December 1, 2026

---

## I. Executive Summary

### A. Current state, as evidenced by the repo itself

Focus is a guided design tool that walks a user through five steps — Plan, Design, Refine, Check, Download — and exports authored HTML/ZIP pages. It sits on a modern stack (React 19, TanStack Start, Tailwind v4, Radix/shadcn, AI SDK with Anthropic and OpenAI providers) and includes a genuinely unusual asset: `north-star-kit`, a deterministic, Zod-only rule engine with 47 validated design rules, a blind-review protocol, and a statistical scorer.

The repo is also unusually honest. Its own documents concede every point that matters to your goal:

1. `north-star-kit/HONEST-REPORT.md`: only 10 of 47 rules are machine-checkable; the other 37 "explicitly require a person or a scripted interaction review." It states plainly this is "not a claim about human-level design quality."
2. The root `README.md`: "no human-equivalence result has been established." Existing-site and app modes "remain style specifications pending scoped implementation."
3. `design-qa.md`: the final result is **blocked** — browser verification failed in the sandbox, and there are no implementation screenshots or rendered comparisons.
4. `roadmap.md`: launch is NO-GO on dependency advisories, legal text, and billing decisions.

### B. The central finding

The gap between where Focus is and where you want it is not a bug list. It is architectural. Three structural ceilings cap the output quality:

1. **Authoring ceiling.** The generator composes pages from a fixed decision map — six decision groups (composition, paired colors, fonts, hierarchy, spacing, control form) constrained by a deterministic registry. This produces *bounded, recognizable* output. World-class design is compositional and brand-specific; it generates novelty within a system. A parameterized template cannot cross that line, no matter how many rules validate it.
2. **Measurement ceiling.** Craft rules are negative constraints — they prevent flaws; they do not create excellence. Passing 10 checks proves a page is not broken, not that it is beautiful. Meanwhile the actual visual verification loop (render → screenshot → compare → judge) is blocked and absent from routine practice.
3. **Evaluation ceiling.** A blind-review protocol and scorer exist but are not run as a continuous, statistically powered benchmark. "Indistinguishable" is currently a hope, not an operational criterion with a number attached.

### C. The recommendation in one sentence

Convert the deterministic kit from **author** to **gate**, build a generative art-direction pipeline around it, close the rendered-verification loop in CI, and make "indistinguishable" a measured, pre-registered statistical criterion — while cutting scope sprawl so effort concentrates on the pipeline that ships.

---

## II. Inventory of What Exists Today

### A. Application surface

1. **Routes (≈25):** `/` (plan), `/stratosphere` (refine), `/quality` (check), `/target` (download), `/library`, `/progress`, `/telescope`, `/field-guide`, `/review-room`, `/critic`, `/taste`, `/proof`, `/showcase`, `/watchtower`, `/badge.$id`, `/brands`, `/reverie`, plus auth (`auth`, `reset-password`), legal (`privacy`, `terms`), share links (`/s`, `v.$token`), MCP, and a `[.well-known]` route.
2. **Components (≈50):** GardenHome, StratospherePanel, QualityWorkbench, BlindReviewRoom, ShotReview, VibeCodeSurgeonPanel, RescuePanel, InteractionLab, AppPreview, DesignPreview, BeforeAfter, FixList, and more, over the full shadcn/Radix `ui/` set.
3. **Stack:** React 19, TanStack Start/Router/Query, Tailwind v4, Vite 8, Zod 4, AI SDK (`@ai-sdk/anthropic`, `@ai-sdk/openai`), Supabase JS, Drizzle ORM + Postgres, Playwright-core, Vitest 4, jsdom, jszip.
4. **Origins:** Lovable lineage is still present (`@lovable.dev/vite-tanstack-config`, `@lovable.dev/mcp-js`, `.lovable.oauth.consent.tsx` route).

### B. Evaluation assets (the repo's real treasures)

1. `north-star-kit/`: 47 rule records with provenance; 10 standalone DOM/CSSOM checks; good/flawed fixtures with one named defect each; grade, repair-round, and receipt functions; token/pixel comparison; isolation tests; `MANIFEST.json`; `SOURCES.md`; `HONEST-REPORT.md`.
2. `north-star-kit/blind-test/`: `PROTOCOL.md`, `benchmark.ts`, `evaluate.ts`, `reviewer.ts`, `score.ts` — a complete blind-comparison scaffold with a "bounded statistical scorer."
3. Scripts: `test:browser`, `audit:browser`, `test:authored`, `benchmark`, `build:sites`, plus audit isolation infrastructure (`scripts/audit/isolated-realm.mjs`).
4. `benchmark/m1-pilot/` and `docs/BENCHMARK-REVIEW.md`.

### C. Process debt

1. **Two lockfiles** (`bun.lock` and `package-lock.json`) with a `bunfig.toml` — pick one runtime.
2. **Committed session artifacts**: `.openai/`, `antigravity-session/` — agent scratch state does not belong in the repo.
3. **~40 dated release-note documents** in `docs/` interleaved with living guides (BRAND, FOCUS-TECHNICAL-GUIDE, AUDIT-RUNNER). Release history should move to a changelog or `docs/releases/`.
4. Dual persistence stacks (Supabase client + Drizzle/Postgres) for what the README describes as a per-user-storage hosted edition — clarify which owns what.
5. Open dependency advisories (roadmap notes picomatch 4.x has no patched release) — part of the NO-GO verdict.

---

## III. Operational Definition of the Goal

"Indistinguishable from world-class human designers" is unmeasurable as stated. Spec it as a falsifiable criterion.

### A. The primary metric: blind discrimination at chance level

1. **Test design:** Pair each generated page against a matched, professionally designed reference page (same industry, same page type). Show both to naive reviewers with no labels. Ask: "Which one was made by a human designer, which by software?" — plus a forced preference rating on a defined rubric.
2. **Pass criterion (pre-registered):** Discrimination accuracy statistically indistinguishable from 50% chance (binomial test, two-sided, α = 0.05) across ≥ 30 reviewers × ≥ 20 page pairs, with no single pair category (industry × page-type) falling significantly below chance. Preference ratings of generated pages must fall within 0.5 SD of reference pages on the rubric mean.
3. **Secondary gates:** automated craft checks (the 10), accessibility conformance, scripted interaction pass rate, and perceptual metrics (Section VI.C) — all green at every viewport tier (mobile, tablet, desktop).

### B. The rubric reviewers score against

Define and freeze a weighted rubric — the same rubric drives both human review and the automated self-critique loop:

| Dimension | Weight | What it measures |
|---|---|---|
| Visual hierarchy | 20% | Is importance legible instantly; eye-path intentionality |
| Typography | 15% | Pairing fitness, scale rhythm, line length, optical alignment |
| Color | 15% | Palette intent, contrast, restraint, brand fit |
| Spacing & alignment | 15% | Grid discipline, rhythm, whitespace confidence |
| Content & copy | 15% | Headlines, microcopy, voice — real, specific, no lorem-ipsum energy |
| Feel & polish | 10% | Motion, detail, "expensiveness," absence of template smell |
| Usability heuristics | 10% | Affordances, states, predictability |

Weights are a starting proposal; calibrate them against reference pages scored by design-trained humans before freezing.

### C. Why this definition matters

Every later section's acceptance criteria hang off this metric. It converts "world-class" from an adjective into a build/measure/iterate loop — the only way the claim ever becomes defensible instead of aspirational. The repo already contains the scoring machinery (`blind-test/score.ts`); this spec makes it the heartbeat of the project rather than a curiosity.

---

## IV. Gap Analysis Against the Goal

### A. Authoring: parameterization vs. generation

1. **Today:** Refine exposes six decision groups with a deterministic control registry. Output pages share an authored renderer, so every export carries a family resemblance. A world-class designer never emits a family resemblance; they emit brand truth.
2. **Consequence:** Blind reviewers will spot the generator by its repeated anatomy. This is the single largest barrier to the 50%-chance criterion.
3. **Fix direction (Section V):** an art-direction pipeline where an LLM, grounded in a curated reference corpus and a real brief, makes and defends design decisions at the *concept* level (mood, grid strategy, type personality, motion language), then generates token-constrained code, then critiques its own rendered output against the rubric and iterates.

### B. Measurement: rules prevent flaws, not mediocrity

1. **Today:** 10 measurable checks of 47 rules; the rest await human review that the process admits hasn't happened (`design-qa.md`: blocked, no screenshots).
2. **Consequence:** Quality regressions and improvements are invisible. The team cannot tell whether a change made output better or worse in the dimension that matters — perceived design quality.
3. **Fix direction (Section VI):** render every candidate page in CI, screenshot at three breakpoints, run scripted interaction suites, compute perceptual metrics, and store per-commit evidence.

### C. Evaluation: machinery without a flywheel

1. **Today:** The blind-test protocol and scorer exist; `benchmark/m1-pilot/` exists; but nothing in the repo shows a recurring benchmark with tracked scores over time.
2. **Consequence:** No feedback signal steering the product toward the goal; no way to demonstrate progress to yourself, reviewers, or eventually customers.
3. **Fix direction (Section VII):** a standing evaluation harness that runs on every generation-pipeline change and publishes a dated scorecard (the repo's "honest reporting" culture is a genuine asset here — keep it).

### D. Content: design quality is inseparable from copy quality

1. **Today:** Exports feature "five compositions, owner imagery and real action destinations" — a strong start — but rubric-level content quality (headline voice, microcopy) has no owner in the pipeline.
2. **Consequence:** Reviewers forgive mediocre layouts wrapped in brilliant copy far more than brilliant layouts wrapping generic copy. World-class perception is 50% words.
3. **Fix direction (Section V.D):** a copy-generation stage with its own critique loop, tied to the brief, not filler.

### E. Scope: breadth is starving depth

1. **Today:** ~25 routes, ~50 components, ~40 dated docs, and side modules (VibeCodeSurgeon, Watchtower, Taste, Proof, Showcase, badges) surround a core pipeline that has not yet reached its own bar.
2. **Consequence:** Each module demands maintenance (the roadmap's launch blockers list grows every stage) while the sole goal — output quality — remains open.
3. **Fix direction (Section VIII, Phase 0):** freeze everything that does not feed the generation→evaluation loop; feature-flag or archive the rest.

### F. Accessibility and interaction: admitted holes

1. **Today:** `HONEST-REPORT.md` states snapshot checks "cannot establish keyboard behavior, screen-reader support, temporal behavior"; 37 rules await scripted or human review; the roadmap shows only "sampled accessibility."
2. **Consequence:** "Indistinguishable from world-class" includes interaction feel. A gorgeous page that fails keyboard traversal fails blind review with any reviewer who tries to use it.
3. **Fix direction (Section VI.B):** scripted interaction suites in Playwright covering the state sheet and scripted walks the kit already specifies, plus axe-core in CI.

---

## V. Recommended Architecture: The Generative Design Pipeline

### A. Principle: deterministic kit as gate, generative model as author

Keep `north-star-kit` exactly what it is good at — ground truth, validation, receipts, grading — and move authorship to a staged generative pipeline. The kit never authorizes; it verifies.

### B. Stage 1 — Brief intake (exists partially: Plan)

1. Expand the brief schema (`schemas.ts` already has one) to capture: business, audience (reading level, accessibility needs — the repo already encodes neuroRules and preference questions), brand constraints, competitor landscape, and page inventory.
2. Output: a typed `DesignBrief` the whole pipeline consumes. No stage downstream may freelance past the brief.

### C. Stage 2 — Concept / art direction (new; the missing soul)

1. Input: brief + reference corpus (Section VII.A).
2. An LLM produces a **Concept Dossier**: 2–3 competing directions, each containing mood, layout strategy (which archetype and why — asymmetric editorial? centered luxury? dense dashboard?), type personality with pairing rationale, palette with intent (not just hexes), motion language, and imagery direction.
3. The user (or an auto-select agent scored by rubric simulation) picks or merges. The dossier persists with the design — this is your audit trail for *why* the design looks the way it does, which is precisely what separates authored from generated.

### D. Stage 3 — Token-locked generation

1. Convert the chosen dossier into a **design-token contract** (typed, versioned): scale, spacing rhythm, color roles, radii, shadow language, motion durations/easings.
2. Generate page code per composition with the LLM, but **constrain generation to the token contract** — the model chooses arrangement, not primitives. This preserves novelty while guaranteeing internal coherence.
3. Generate **real copy** in this stage as a first-class artifact with its own brief-derived voice, then critique-and-revise it once before assembly (world-class pages read like a person wrote them; run a dedicated copy pass).

### E. Stage 4 — Self-critique and repair loop (new; closes the quality loop)

1. Render the candidate headlessly (Playwright). Feed screenshots (vision model) + computed styles + rubric into a critic prompt: score each rubric dimension, list the five highest-leverage defects with exact fixes.
2. Apply fixes programmatically; re-render; re-score. Cap at 3–5 iterations; log every round (the kit's "repair rounds" concept extends naturally here).
3. If a dimension stays red after the cap, escalate to the user as a flagged decision — honest reporting, consistent with the repo's existing culture.

### F. Stage 5 — Gate and export (exists: Check + Download)

1. Run the full deterministic gate: 10 automated checks, scripted interaction suites, accessibility audit, perceptual metrics, responsive rendering.
2. Emit the existing receipts (keep this — receipts are a differentiator) augmented with the Concept Dossier and critique history.

### G. Relationship to the existing decision-map Refine panel

The six decision groups become *editing affordances over the Concept Dossier and token contract* rather than the primary author. Users still hand-steer; the pipeline is no longer capped by what the registry enumerates.

---

## VI. Evaluation System Upgrades

### A. Continuous rendered verification in CI (unblocks the "blocked" state)

1. Headless Chromium via the already-present `playwright-core`: every candidate page renders at 390px / 768px / 1440px; screenshots stored per commit; layout-shift and overflow detection asserted.
2. This directly retires the `design-qa.md` blocker class: no release may be "final" without rendered artifacts, and the CI environment must actually launch a browser — worth solving once, permanently, even if it means CI container adjustments.

### B. Scripted interaction coverage for the 37 human-review rules

1. The kit already ships `stateSheet` and `scriptedWalks` (driver-neutral). Implement driver bindings: keyboard traversals per component, focus visibility, dialog/focus-trap behavior, form validation states, hover/press/disabled affordances, reduced-motion behavior, no unexpected context changes.
2. Target: convert at least 15 of the 37 to scripted-observable within Phase 1; keep honest labeling of what remains human-only (the MANIFEST pattern is ideal for tracking this).
3. Add `axe-core` runs in the same harness for the accessibility floor.

### C. Perceptual metrics computed from the rendered DOM

Automate what craft designers eyeball, as trend lines rather than pass/fail:

1. Typographic rhythm: distribution of font sizes vs. a modular scale fit.
2. Vertical rhythm: line-height multiples and spacing-token adherence.
3. Alignment: distribution of left edges per section (edge-discovery histogram).
4. Density: ink-to-whitespace ratio per viewport.
5. Color discipline: hue count, contrast compliance ratio, neutral-vs-accent proportion.
6. Track per-page and corpus-wide; regressions beyond tolerance fail the build.

### D. The standing blind benchmark (the goal's scoreboard)

1. Formalize `m1-pilot` into a recurring harness: N generated pages vs. N matched reference pages per cycle; recruit reviewers (paid panel or design-community volunteers); run `blind-test/score.ts`; publish a dated scorecard in the repo.
2. Pre-register the pass criterion (Section III.A) before the first formal run — the repo's honesty norms make this a natural fit and it makes eventual claims credible.
3. Longitudinal tracking: the only proof "closer to the goal" exists is a rising curve over cycles.

---

## VII. Supporting Assets

### A. Reference corpus (grounding for generation and evaluation)

1. Curate 50–100 exemplary pages across industries (award winners, agency portfolios, respected product marketing pages), cleared for licensing (screenshots + structural analysis only where necessary; the repo already maintains `LICENSE-NOTES.md` and `SOURCES.md` discipline).
2. Store per-reference: structural breakdown, token extraction, rubric scores from design-trained annotators. This corpus serves three purposes: LLM grounding (few-shot + retrieval at Stage 2), critic calibration, and blind-test pairing.

### B. Model routing and cost control

1. The AI SDK multi-provider setup is right. Route by role: a strong reasoning model for concept dossiers; a fast model for token-constrained codegen rounds; a vision model for critique; a cheap model for copy passes. Cap tokens and iterations per stage with the budget-aware settings the AI SDK provides.
2. Determinism policy: seed and log every generation (design IDs already exist via receipts); any blind-test candidate must be reproducible from its logged inputs.

### C. Documentation restructuring

1. Split `docs/`: living guides stay; dated release notes move to `docs/releases/YYYY/`; delete or archive superseded ones. Keep BRAND.md, FOCUS-TECHNICAL-GUIDE.md, AUDIT-RUNNER.md as canonical.
2. Add one canonical document this repo lacks: `DESIGN-RUBRIC.md` (Section III.B) and `EVALUATION-PROTOCOL.md` (Section III.A/D) — the two documents that define the goal operationally.

---

## VIII. Phased Plan with Acceptance Criteria

### Phase 0 — Hygiene and focus (1–2 weeks)

1. Choose one package manager/lockfile (Bun or npm); delete the other and the stray config.
2. Remove `.openai/`, `antigravity-session/` from tracking (add to `.gitignore`); archive dated release docs; resolve or formally accept remaining dependency advisories.
3. Decide the persistence story: one of Supabase or Drizzle/Postgres owns hosted state.
4. Freeze non-core modules behind flags or an `experiments/` area; the core loop (brief → dossier → generate → gate → export → evaluate) gets all capacity.
5. **Accept:** single lockfile; no session state in git; CI green; a written scope statement of what is frozen.

### Phase 1 — Close the measurement loop (3–4 weeks)

1. Playwright rendering in CI at three breakpoints with screenshot artifacts.
2. Implement scripted interaction suites for the state sheet and scripted walks; axe-core integrated.
3. Perceptual metrics v1 (typographic scale, spacing rhythm, alignment histogram, contrast).
4. **Accept:** every export candidate has rendered screenshots + interaction transcript + metric set attached to its receipt; the design-qa "blocked" class is impossible by construction.

### Phase 2 — Reference corpus and rubric calibration (3–4 weeks, overlaps Phase 1)

1. Corpus of ≥ 50 references annotated and token-extracted.
2. Rubric weights calibrated against design-trained human scores.
3. First formal blind benchmark run on *current* output — establishing the honest baseline (expect it well below the target; that number is the project's true north from here on).
4. **Accept:** `EVALUATION-PROTOCOL.md` pre-registered; baseline scorecard published.

### Phase 3 — Generative pipeline MVP (6–10 weeks)

1. Stage 2 (Concept Dossier) and Stage 3 (token-locked generation) for the landing-page composition set, with the copy pass.
2. Self-critique loop (Stage 4) wired to rendered screenshots and the rubric.
3. Refine panel re-pointed at dossiers/tokens as editing affordances.
4. **Accept:** generated pages pass the full gate; blind benchmark score materially above Phase 2 baseline; zero increase in gate failure rate.

### Phase 4 — Iterate to the criterion (ongoing)

1. Expand page archetypes (pricing, product, article, forms), responsive depth, motion language, imagery art direction.
2. Run the blind benchmark every cycle; attack the worst-scoring pair categories.
3. **Accept (the goal):** pre-registered criterion met — discrimination at chance across the required reviewer × pair matrix, preference parity, all gates green.

### Phase 5 — Complete the deferred promises (post-goal)

1. Existing-site restyle (currently "style specifications pending") and app-mode output, now fed by the same pipeline.
2. Design-system export (tokens + components) as a first-class deliverable.

---

## IX. Risks and Open Questions

### A. Risks

1. **Honesty vs. marketing tension:** the repo's blunt self-assessments are right; resist any pressure to soften evidence before the criterion is actually met. The receipts-first culture is a moat.
2. **Reviewer panel availability:** the blind benchmark needs recurring human reviewers; budget for a paid panel or cultivate a volunteer community early.
3. **LLM variance:** generative stages need logging, seeding, and version pinning or the benchmark becomes noise.
4. **Cost per design:** the critique loop multiplies model calls; instrument cost per export from day one of Phase 3.
5. **Corpus licensing:** resolve reference-image rights before Phase 2 starts; the existing LICENSE-NOTES discipline suggests this will be handled well.

### B. Open questions for you (Blake)

1. Scope of "frontend design": is the near-term target marketing/landing pages (where the pipeline starts) with apps later — confirm the ordering?
2. Reviewer recruitment: in-house, paid panel, or community? This decides benchmark cadence.
3. Hosted vs. portable priority: which edition is the proving ground for the goal?

---

## X. Summary of Concrete Changes Requested

| # | Change | Why |
|---|---|---|
| 1 | Shift north-star-kit from author-side to gate-side; build the LLM art-direction pipeline around it | Parameterized decision maps cannot reach world-class novelty |
| 2 | Playwright rendering + screenshots + interaction suites in CI | Retire the "blocked, no screenshots" class forever; cover the 37 human-review rules |
| 3 | Pre-registered blind benchmark run every cycle, published scorecards | Turn "indistinguishable" into a measured number with a curve |
| 4 | Curated, licensed reference corpus with annotations | Grounds generation and calibrates critics and reviewers |
| 5 | Dedicated copy-generation stage with critique | Perceived design quality is inseparable from writing quality |
| 6 | Repo hygiene: one lockfile, no session dirs, docs split, advisories resolved | Credibility and maintainability of everything above |
| 7 | Freeze non-core modules; concentrate on brief→dossier→generate→gate→export→evaluate | The goal is output quality; breadth is starving it |

*End of specification.*
