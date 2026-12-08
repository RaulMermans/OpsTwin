# CE-2 — Impact and proof of value

**Evidence boundary (8 December 2026).** This package contains controlled synthetic and exploratory local experiments. It does not contain customer outcomes, independent installation evidence, participant observations, or a CE-1 hosted Jira session. The source branch starts from merged `master` `68bbdb43cf2c4bc667a142dc9d65ab8746fe24ea`. Results record the revision at execution. Do not describe a modeled expenditure as money saved.

## Reproduce

From the repository root, using the existing Python environment:

```bash
.venv/bin/python research/codegeist/ce2/run.py
.venv/bin/python research/codegeist/ce2/run_csv.py
.venv/bin/python research/codegeist/ce2/figures.py
.venv/bin/python -m pytest -q apps/simulation-api/tests/test_ce1_recorded_work.py -k 'confirmed_recorded_work_estimates_processing_time or recorded_work_is_not_used_without_flag_or_confirmation'
```

The first runner uses the `cg5-hybrid-support` fixture and existing multi-intervention coordinator. The CSV runner calls existing calibration and comparison functions via the CE-1 test journey helpers. Its `test_ce1_recorded_work.py` API route is a separate regression path; the CSV runner itself is local engine evidence, not an uploaded hosted file or server-signed remote result. Both CSV files are in `docs/product-experience/fixtures/`. `figures.py` derives SVGs from the JSON artifacts. The congested case and economic sweeps are canonical CG-8 artifacts, reproduced with `.venv/bin/python research/codegeist/run.py`; that command rewrites CG-8 outputs and should be run on a clean branch if comparing fingerprints.

## Case A — The unnecessary hire

**Question and declared hypothesis.** Should a support team add staff when capacity is already sufficient? Extra capacity should show limited value when queues are empty. Source: controlled synthetic fixture. Exact configuration: `cg5-hybrid-support`, fixture seed `20260327`, approved synthetic assumptions, triage capacity 4, resolution capacity 6, 20 items × 5 paired runs, base seed `20261127`. Alternatives: +1 staff at both stages; 50% AI-assisted triage with 40% processing reduction and 0.25-minute review; 25% hybrid auto-completion. See [raw result](results/unnecessary-hire.json).

| Alternative | Cycle, min | Paired cycle difference, min | Completed | SLA | Mean waiting, min |
|---|---:|---:|---:|---:|---:|
| Current | 17.610 | — | 20 | 100% | 0 |
| Add staff | 17.610 | 0.000 [0.000, 0.000] | 20 | 100% | 0 |
| AI at triage | 16.707 | −0.903 [−2.035, +0.229] | 20 | 100% | 0 |
| Hybrid | 14.139 | −3.472 [−6.203, −0.741] | 20 | 100% | 0 |

Current triage and resolution utilization are 8.5% and 6.2% on their scenario-specific horizons. Human expansion produces identical busy time and no modeled queue relief; its lower utilization is only a larger denominator. Hybrid reduces resolution visits from 14.4 to 10.4 per run. These five-run normal-approximation intervals are below the documented reliable sample size of 30. The AI interval crosses zero, so its effect is inconclusive; the hybrid interval excludes zero in this limited configuration. All 20 items complete in every alternative, so faster processing does not raise fixed-workload completions. The same-identity fixed-workload financial illustration records €0 realized cash benefit and withholds ROI for every alternative; AI releases 0.30 modeled human hours and hybrid 1.16, neither automatically cash. A manager can maintain current staffing, investigate a bounded hybrid pilot for service speed, or gather demand evidence before hiring. Rising demand could create a queue and change staffing value; the CG-8 demand sweep tests that possibility under a different model.

## Case B — The wrong AI investment

**Question and declared hypothesis.** Can AI targeted at a nonconstraining stage underperform a response to the actual queue? The archived reference has 800 requests per 30 days, 8 operating hours/day, 1 triage and 1 resolution server, 12/40-minute mean processing, 0.9 resolution routing, 240-minute SLA; 80 items × 8 paired runs, seed `20261127`. It is a user-defined exploratory model, not Jira history. Human expansion adds **one server at both stages**. The CG-8 [raw result](../results/experiment-1-confirm-80x8.json) and [targeting sweep](../results/experiment-2-bottleneck.json) are canonical.

| Alternative | Cycle, min | Paired cycle difference, min | SLA | Completed |
|---|---:|---:|---:|---:|
| Current | 733.929 | — | 27.5% | 80 |
| Add both staff | 138.353 | −595.576 [−743.206, −447.946] | 83.3% | 80 |
| AI at triage | 640.909 | −93.019 [−275.890, +89.851] | 25.8% | 80 |
| Hybrid | 302.317 | −431.612 [−620.593, −242.631] | 52.5% | 80 |

Baseline resolution utilization is 99.1%, triage 32.4%; resolution stage waiting averages 732.5 minutes per resolution visit. The stage wait is not the same denominator as system mean waiting (685.8 minutes per item). These measurements jointly identify resolution queue pressure; utilization alone does not. Adding capacity at both stages and hybrid auto-completion show modeled improvements. Triage AI is **inconclusive** on paired cycle time, despite a lower point estimate. CG-8's 40×5 targeting sweep shows resolution-only extra staff changes cycle 319.0→130.2 minutes, while triage-only extra staff changes it to 410.8 in the resolution-constrained configuration; these are separate, shorter experiments and should not be combined with the 80×8 intervals. In a triage-constrained model, extra resolution staff has no observed effect. The supported decision is to investigate resolution capacity or a carefully measured hybrid pilot, while collecting real handling and demand evidence. This is not a causal estimate of an actual AI product.

## Case C — Your data changes the model

**Question and declared hypothesis.** With identical arrival timestamps and approved capacity assumptions, sixfold recorded active-work durations should change estimated handling times and modeled outcomes. The controlled files [fast](../../../docs/product-experience/fixtures/ce1-fast-recorded-work.csv) and [slow](../../../docs/product-experience/fixtures/ce1-slow-recorded-work.csv) have 20 cases and 80 events each. The analyst-confirmed worklog path yields 14 complete training episodes per stage. Both models remain exploratory. See [CSV evidence](results/csv-evidence.json).

| Evidence | Fast | Slow |
|---|---:|---:|
| Mean arrival interval | 1383.001 min | 1383.001 min |
| Estimated triage handling | 6.357 min | 38.143 min |
| Estimated resolution handling | 15.500 min | 93.000 min |
| Current cycle, 20×5 | 21.912 min | 134.144 min |
| Model fingerprint | `92e694bf…` | `fca5f55b…` |

The source snapshot, model, and experiment fingerprints all differ. Both handling parameters report `empirical_estimate`, `worklog_episode_mean_exponential`, sample size 14. The local comparison also changes alternative means, but the sparse arrival rate does **not** establish a changed investment ranking. The direct fixed-workload economic evaluations bind to each experiment identity and have different evaluation identities; both record €0 realized cash benefit and withheld ROI under the declared no-realization assumption. With the recorded-work flag off, both slow-file handling values remain explicitly approved assumptions (8 and 20 minutes). With only seven cases and the flag confirmed, the same approved assumptions are used because the estimator lacks eight training episodes per stage. The separate API regression rejects the flag without confirmation (`review_required`). No fabricated estimate is promoted. The full upload, mapping, decision, economics, export and hosted identities still require the owner-operated session in `docs/competitive-excellence/LIVE_ACCEPTANCE.md`.

## Sensitivity and financial interpretation

The [CG-8 demand sweep](../findings.md) tests 100, 300, 500, 800 and 1,200 declared requests per 30 days at 40×5. Resolution utilization rises from 0.27 to about 0.97 by 500. Staffing's modeled cycle-time advantage grows with pressure, but the finite workload and low replication count do not identify a precise demand threshold. The [coverage sweep](../results/experiment-3-coverage.json) tests 25/50/75/100% AI coverage and 10/25/40% hybrid auto-completion. More triage AI coverage is not proportional to system cycle improvement. No optimum beyond tested catalog points is claimed.

The [CG-8 economics](../results/experiment-4-economics.json) use illustrative €6,500/FTE-month, €800 AI/month and €12,000 implementation. Fixed-workload ROI and payback are withheld. In its separate recurring-period illustration (800 declared requests/month, 12 months, 50% avoided-hiring realization), +1/+1 staff costs €156,000 and either AI package costs €21,600 incremental. The baseline's modeled period processing exceeds available paid hours, so **realizable cash benefit and net benefit are withheld**, even though the engine classifies the interventions as operationally beneficial and financially unattractive. Released time is not payroll saving. No customer expenditure was avoided. Changing subscription, implementation or realization in the [break-even exploration](../results/experiment-5-breakeven.json) does not make hybrid cash-positive in the tested range. A bounded pilot might be justified for service evidence; keeping the current operation can be appropriate when expenditure cannot be realized.

## Figures and evidence discipline

- [Spare capacity](figures/unnecessary-hire.svg)
- [Wrong stage](figures/wrong-ai-investment.svg)
- [CSV lineage](figures/your-data-changes-the-model.svg)
- [Operational versus cash value](figures/operational-versus-cash.svg)
- [Human decision flow](figures/human-decision-ownership.svg)

The first four figures derive from raw results; the fifth is a clearly labeled conceptual flow, not an observed participant decision. They are stored outside the Forge source package. See [protocol](protocol.md), [limitations](limitations.md), [claim register](../../../docs/codegeist/CLAIM_REGISTER.md), and [handoff](ce3-handoff.md).
