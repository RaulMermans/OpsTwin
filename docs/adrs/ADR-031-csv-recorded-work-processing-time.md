# ADR-031: Evidence-conditioned CSV processing-time estimation

- Status: accepted (owner-approved narrow scope, CE-1)
- Date: 2026-12-08

## Context

CE-0 found that CSV recorded-work durations reached the remote but never set the model. The browser hard-coded `treatWorklogsAsProcessing: false`. As a result, two CSV logs with very different handling times produced near-identical models. The calibration layer (ADR-026) already contains a conservative worklog estimator, `estimate_service_times`. It requires:

- the usage flag
- complete worklog extraction, or an approved `worklog.completeness` assumption
- no overlapping or invalid intervals
- attribution to a mapped processing stage
- complete, uncensored intervals inside the training window, so holdout intervals are excluded
- at least `min_duration_sample` (8) episodes per stage

The owner approved enabling this for CSV only if it can be done without architectural change.

## Decision

1. **CSV only, opt-in.** The browser sends `treatWorklogsAsProcessing: true` only when all of the following hold:
   - the source is CSV
   - the reviewed snapshot contains recorded-work intervals
   - the analyst ticks an explicit confirmation that recorded work is complete, active handling time, attributed to the stage in which it was logged

   The confirmation travels as an approved `worklog.completeness` assumption (unit `boolean`, value 1).
2. **Server enforcement.** `construct_baseline` (`_check_recorded_work_use`) refuses the flag:
   - for any non-CSV source, with code `unsupported_estimation`. Jira is never silently enabled, even if a browser sends the flag.
   - for CSV without the approved confirmation, with code `review_required`.
3. **No estimator change.** Completeness, overlap, invalid-interval, attribution, censoring, holdout and minimum-sample rules are unchanged. If a stage fails any of them, its approved processing-time assumption is used, exactly as before. Status residence is never used.
4. **Distinct provenance.** Estimated stages carry `origin: empirical_estimate`, `estimationMethod: worklog_episode_mean_exponential` and `sampleSize`. Assumed stages keep `approved_assumption`. The UI explains per stage why recorded work was or was not used (`recordedWorkExplanation`), using only server-returned estimates and diagnostics.

## Evidence

Two controlled fixtures:

- `docs/product-experience/fixtures/ce1-fast-recorded-work.csv`
- `docs/product-experience/fixtures/ce1-slow-recorded-work.csv`

Each has 20 cases, one per day, with identical timestamps. The slow fixture's recorded durations are exactly 6× the fast fixture's. Regression: `apps/simulation-api/tests/test_ce1_recorded_work.py`. Local results (not hosted):

| | Fast | Slow |
|---|---|---|
| Episodes per stage in the training window | 14 | 14 |
| Triage mean (estimated) | 6.357 min | 38.143 min |
| Resolution mean (estimated) | 15.500 min | 93.000 min |
| Arrival mean (Poisson MLE, identical) | 1383.0 min | 1383.0 min |
| Model fingerprint | `92e694bf73476ec1…` | `fca5f55b78a5f6a6…` |
| Baseline mean cycle, 20×5, seed 20261127 | 21.91 min | 134.14 min |
| Economics bound to experiment identity | yes | yes |

## Consequences

- CSV users with complete, active-time worklogs get processing times from their data. Everyone else keeps the previous semantics.
- A user can confirm incorrectly. The confirmation is recorded as an approved assumption in the request, and the per-stage origin is shown, so the claim is inspectable but not verified.
- Jira worklog estimation stays disabled. Enabling it needs a separate decision covering Jira worklog completeness and attribution.
- Estimates remain exploratory. Historical validation rules (ADR-026) are unchanged.
