# North Star milestones

The proposed Core list below is the working contract for the code that followed the instruction to finish these milestones. It was not separately edited. M1 did not name a failure, because no reviewers were recruited. M2, M3a, M3b, and M3c were still built under that instruction. M3c's reviewer rerun did not happen. M4 is a design, not a study.

A later instruction put the owner's task and the supplied key facts on the first page, before any reviewer was recruited. That is not an M1 result and not an M3 change. A `Task:` line becomes `content.task`; no task is invented. The first page shows that sentence and every supplied metric, or every supplied plan when there is no metric. Later sections stay on `details.html` when they exist. The standalone file does not link to a missing page. Surface ink and muted ink stay the solved colors; a pair under 4.5:1 is named and is not replaced with black or white. The browser audit can record, for a local file, whether a script is present, whether the README refuses a WCAG 2.2 AA claim, and whether a task sentence or an answer fact is present. A missing fact is unmeasured, not a failed page that had no task. M1 is still not collected. This change does not confirm the North Star.

The product is the file a stranger can open. The studio is not the product.

An external specification dated 1 December 2026 is filed at [the design spec](research/FOCUS-NORTH-STAR-DESIGN-SPEC-2026-12-01.md). The decisions on it are in [the disposition](NORTH-STAR-SPEC-DISPOSITION.md). That specification does not open M2 or M3, does not replace this order, and does not authorize a generative pipeline.

The order differs from a “build the second page first” sequence on purpose. A three-reviewer pilot cannot prove the North Star, but it can name which limit the current file actually hits. Building a second page before that name is known spends the next change on a guess.

## Findings these milestones answer

| Finding | Milestone that answers it | What it must not become |
| --- | --- | --- |
| Core is undefined, so structural edits are not authorized | M0 | A silent rewrite of `renderAuthoredPage` |
| No held-out human comparison of the downloaded file exists | M1 | A lowered pass line that lets three people “confirm” equivalence |
| The download does not say which contrast pairs were measured | M2 | A WCAG 2.2 AA conformance claim |
| The file is one page, with no second URL | M3, only if M1 names that as the failure | An Astro or Eleventy project the owner must build |
| Export repair walks text toward black or white and skips the surface pair | M3, only if M1 names contrast | A third contrast implementation |
| Two compositions of one brief can be recolors | M3, only if M1 names sameness | A new composition family before the current five are shown to fail |

## Proposed Core

Approval is a reply that accepts this list or substitutes a written list. Until that reply, M2 and M3 stay closed.

- The product is the static files a stranger can open.
- Those files do not require client JavaScript.
- The page does not invent proof, prices, testimonials, or services.
- An existing project changes only through an explicit, reversible trial.
- A contrast or accessibility statement names the criterion and the pairs measured. Token checks are not a conformance claim.
- Reverie’s approved art is not redrawn.

Semi-core, until separately opened: the content fields, the five compositions, and the Garden plan’s unsaved default of “existing.” Peripheral, and out of this plan: route names, the Astro kit, MCP, and Telescope.

## M0 — Approve Core

Working contract: the proposed list, used because the milestones were ordered finished. It was not edited.

**Exit.** A written acceptance or a replacement list in the conversation that produced this plan.

**Not done when.** The list is only repeated in a commit message.

No product code.

## M1 — Blind comparison pilot of the current file

Not collected. See [the pilot record](../benchmark/m1-pilot/PILOT-RECORD.md). No failure was named.

This pilot uses the review room and `scripts/north-star-benchmark.mjs`. It does not replace [the blinded-comparison protocol](../north-star-kit/blind-test/PROTOCOL.md) or [the operator steps](BENCHMARK-REVIEW.md). The manifest stays `status: "draft"`. Do not set `targetReviewers` to 3. Do not mark the study `registered`. `evaluateBenchmark` will withhold confirmation. That withholding is the correct result. Inconclusive is not a verdict that the page is poor, and it is not equivalence.

### Question the pilot is allowed to answer

Which of these limits, if any, stops a reviewer on the frozen working HTML:

1. The task cannot be finished because the file has no second page or no saved state.
2. The task’s facts are on the page, and the reviewer still cannot find them.
3. Two compositions of the same words are judged to be the same structure with different colors.
4. Text is hard to read on the background or on a surface.

### Question the pilot is forbidden to answer

Whether Focus pages are indistinguishable from work by a careful human. That question stays with a later preregistered study. The draft margins in the kit (0.5 points, 5 percentage points, attribution within 10 points, floors of 5 and 90%) are not decision rules for this pilot.

### Artifacts

- Candidate: the standalone working HTML from `renderAuthoredPage`, one frozen file per sample. Not the studio, not the Astro kit, not the ZIP. The ZIP contains `README.txt` and may contain `focus-project.json`. Those identify the origin.
- Reviewers receive a hosted copy or a renamed single file. They do not receive the ZIP.
- Record SHA-256 of the studio file and of the file reviewers open. If those hashes differ, the difference is a masking edit and is listed.
- Known origin clue to remove from the reviewer copy, and to record: `<meta name="generator" content="Focus authored page">`. Do not change layout or copy while removing it.
- `kind` is `interactive` only when the reviewer can open the page. A screenshot forces task outcome to not-tested. Do not use a screenshot and then claim task success.

### Five held-out tasks

Use five of the six tasks already defined by `createBenchmarkPlan()`. Leave `data-investigation` out of this pilot. The current file has no filterable table, so that task cannot separate “bad layout” from “no table.”

| Task id | Viewport | What the reviewer is asked to do | What a static file can honestly score |
| --- | --- | --- | --- |
| `service-booking` | 390×844 | Find the stated price and the stated appointment time | Saying the price and the time. A booked confirmation is out of scope, because neither side may add a server |
| `editorial-reading` | 1280×900 | Find the central claim and open the supporting source | The claim is visible, and the source is a real link |
| `product-comparison` | 390×844 | Choose the item that meets the written constraint | The reviewer names the item. A cart is out of scope |
| `workspace-action` | 1280×900 | Find the overdue task and its owner | Finding the record. Changing its priority is recorded as blocked, not as success |
| `form-recovery` | 390×844 | Say which field failed and which entered value is still visible | Reading the error. A second submission is recorded as blocked |

The kit’s original success lines ask for a confirmation, a cart, a changed record, and a resubmit. Those lines are not the pilot’s go/no-go rules. Using them unchanged would score “no server” as “bad craft.” Both the candidate and the human reference are held to the static column above. Write that constraint into the brief both makers receive.

Supplied facts are written before either page is made and are not copied from the gallery. The same facts go to both makers. No maker receives permission to add a testimonial, a price, or a service that is not in the brief.

### Samples

For each of the five tasks, the organizer file gets two samples:

- `group: "spec"` — one Focus composition, chosen before any rating by a rule written down first. The default rule is the composition the studio already recommends for that task family. If it recommends none, use Editorial for `editorial-reading` and Product for the other four.
- `group: "human"` — one page from an independent maker who did not build the candidate, working from the same brief, the same facts, and the same static constraint.

A second Focus composition is not the human sample. Placing it in `group: "human"` invalidates the pilot.

That second composition is still exported. It is scored only in the structure probe below. It is not part of the human comparison.

Three independent makers cover the five human pages. One person does not make every human page. Nobody makes both groups of a pair. Record permission and provenance. The kit cannot check that the people are independent. The organizer can.

### Reviewers

Three reviewers who have not built or seen the pages. One panel of intended users, or one panel of practicing designers. Do not mix them and then average them. Do not treat one person as representative of a disability group.

Each reviewer sees one page at a time, in an order the organizer counterbalances. Primary ratings are locked before any side-by-side talk. The review room’s six scores, the task outcome, and the origin guess are all kept. Origin is recorded and is not a pass rule.

### Structure probe

After the primary bundle is saved, the same three reviewers see the two Focus compositions of one brief, not labeled as Focus. Ask only whether the pages differ in structure or only in color. This answer cannot revise the primary scores. If all three say “color only” on at least three of the five briefs, the named failure is sameness.

### Stop rules

Apply these after the fixed three reviews, not before, and not by recruiting a fourth person because the first three were inconvenient.

| Result | Named failure | Next milestone |
| --- | --- | --- |
| On two or more briefs, two of three reviewers cannot find a fact that is on the page | Facts are present and not findable | M3 composition, not a new page |
| All three call the pair a recolor on three or more briefs | Sameness | M3 composition |
| Two of three are blocked on `workspace-action` or `form-recovery` because nothing can be changed or resubmitted, and the findable facts were found | The file is one static document | M3 second page |
| Two of three describe text as hard to read on the page ground or on a card | Contrast | M3 export repair, which needs a separate Core approval |
| None of the above | The pilot did not name a failure | Stop. Do not build M3 to fill the time |

A blocked booking or a blocked resubmit is expected. It counts toward the “one static document” row only when the reviewer could still find the facts.

### Exit

A private organizer manifest, five reviewer-facing files with recorded hashes, three primary answer bundles, and one page that states the named failure or states that none was named. No group comparison is inspected before the third bundle is saved.

## M2 — Say what the file measured

Done in the generated README and readiness notes. The sentence says the check is not a WCAG 2.2 AA conformance claim.

Closed until M0 is approved.

Change the generated README and readiness notes so they name the pairs `fixContrast` actually repairs (ink on background, muted on background, button text on accent) and the pairs it does not (ink on surface, non-text 3:1, focus not obscured, target-size exceptions). Remove any sentence that can be read as a WCAG 2.2 AA conformance claim.

**Exit.** A test asserts the README names those pairs and does not contain a conformance claim. Preview and ZIP use the same sentences.

**Reversal.** Restore the previous README text.

## M3 — One change, chosen by M1

All three code changes were built under the finish instruction, against this milestone's own "exactly one" rule. The reviewer rerun for M3c was not run.

Closed until M0 is approved and M1 has named exactly one failure. If M1 names more than one, do the one that blocked the task. Do not do all three.

### M3a — Second page

Only for the named failure “one static document.”

Add one more HTML file from `renderAuthoredPage`, sharing `styles.css`, with links both ways. No script. No new fields. No invented sections. The standalone one-file download remains available and still has no second page. The ZIP gains the second file.

**Exit.** A test builds both files from one content object, checks that both link to the same stylesheet, and checks that neither file contains a script or a fact that was not in the content object.

**Reversal.** Delete the second file and the test.

This is not a generator migration. Astro and Eleventy stay peripheral until a third page is required and this renderer cannot share a frame without copying it.

### M3b — Export contrast

Only for the named failure “contrast,” and only after a further explicit approval. This is Core-adjacent: it changes colors in the file the owner downloads.

Use the existing `solvePerceptualContrast` / `solveDualGroundContrast` path at export time. Do not write a third solver. Disclose each changed field in the readiness note that already reports token adjustments. Keep the studio’s `fixContrast` behavior unchanged in this milestone so the blast radius stays on the export.

**Exit.** A test shows a surface pair that fails 4.5:1 before export and passes after, the hue of a chromatic ink moves less than the black-or-white snap it replaced, and the readiness note lists the field.

**Reversal.** Call `fixContrast` again from `renderAuthoredPage`.

### M3c — Composition, not a new family

Only for “facts not findable” or “sameness.”

Change which of the five compositions is chosen for that task, or change the arrangement inside the one composition the probe rejected. Do not add a sixth composition in this milestone.

**Exit.** The same brief, rendered two ways, is not described as a recolor by the original three reviewers on a rerun of the structure probe only. Primary scores from M1 are not edited.

## M4 — Confirmatory study, design only

Written in [the confirmatory design](NORTH-STAR-CONFIRMATORY.md). No one was recruited.

Closed until one M3 change has an exported file.

Do not run a 30-person study inside this milestone. Write the preregistration inputs the kit already requires: recruitment, fixed sample size, stopping rule, and the unchanged draft margins, or margins a statistician replaces in writing. Freeze hashes. M1’s three reviewers do not become the confirmatory panel.

**Exit.** A draft manifest whose `samples` point at frozen files, plus a one-page note of what M1 changed in the file. Confirmation remains blocked until a later study is actually run.

## Out of scope

Hosting, a custom domain, Eleventy, replacing the download with the Astro kit, server-paid generation, new studio routes, invented testimonials, and any sentence of the form “meets WCAG 2.2 AA.”

## Order

```text
M0 approval
  -> M1 pilot (no product code)
    -> stop, if no failure is named
    -> M2 wording, then exactly one of M3a / M3b / M3c
      -> M4 confirmatory design
```

M1 can proceed before M0 because it does not change the product. M2 and M3 cannot.
