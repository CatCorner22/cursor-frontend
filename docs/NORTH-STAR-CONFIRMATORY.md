# Confirmatory study design

Design only. This is not a completed study, and it does not confirm the North Star.

The draft pilot is recorded in [the M1 record](../benchmark/m1-pilot/PILOT-RECORD.md). It produced no reviewer variance because no reviewers were recruited. A statistician has not replaced the margins below. Until that happens, these remain the builder-chosen draft values already stored by `createBenchmarkPlan()`.

## Freeze

- Candidate artifacts are the standalone HTML files from `renderAuthoredPage`, after the export-contrast and second-file changes, regenerated and hashed before recruitment.
- Human references are pages from at least three independent makers who did not build the candidate, using [the held-out briefs](../benchmark/m1-pilot/briefs.json) and the same static constraint.
- The same artifact hash cannot stand for both groups. Reviewer URLs must be public `https` addresses, not this repository.
- M1's three reviewers, had they existed, would not be reused.

## Fixed plan

| Input | Value |
| --- | --- |
| Status | Remains `draft` until an external preregistration reference and time are recorded |
| Reviewers | 30, fixed before the first rating. Do not add people after seeing a comparison |
| Tasks | The five held-out tasks. `data-investigation` stays out |
| Human creators | At least 3 |
| Quality margin | 0.5 points on the 1–7 scale |
| Task margin | 5 percentage points |
| Attribution margin | 10 percentage points, two-sided |
| Quality floor | 5 |
| Task floor | 90% |
| Stopping rule | Stop at the fixed count. An interval that includes zero is insufficient evidence, not equivalence |

`evaluateBenchmark` stays the scorer. It will withhold confirmation while the manifest is a draft, while a human page is missing, or while the reviewer count is short. That withholding is required.

Recruitment, exclusions, and missing answers are recorded by the organizer. The kit cannot prove that the people were independent or that the registration happened on time.
