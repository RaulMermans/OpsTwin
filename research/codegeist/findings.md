# CG-8 findings

Source revision at execution: `90028b31c86b55695eeffd70151d1cbf7aebd951`. Integrity status: **passed** on every reported run. Models are **user-defined exploratory**. This is not historical validation and not a forecast of a live AI deployment.

Financial inputs are **illustrative scenarios** (EUR 6,500 / FTE-month, AI subscription EUR 800 / month, implementation EUR 12,000). They are not industry averages.

## Reference operation

Demand 800 requests / 30 days, 8 operating hours/day, triage capacity 1, resolution capacity 1, mean triage 12 min, mean resolution 40 min, P(triage → resolution) = 0.9, SLA 240 min.

Interventions (product catalog, same as Transformation Lab defaults):

- Human expansion: +1 triage and +1 resolution server.
- AI-assisted: 50% coverage on **triage**, 40% processing reduction, 0.25 min review overhead.
- Hybrid: 25% auto-complete at triage (structurally valid because routing 0.9 leaves a completion path). 100% auto-complete is **not** in the catalog.

## Experiment 1 — demand pressure

40 items × 5 runs. Mean cycle time (minutes):

| Demand / 30d | Baseline | Human +1/+1 | AI-assisted (triage) | Hybrid 25% | Resolution util. (baseline) |
|---:|---:|---:|---:|---:|---:|
| 100 | 63.3 | 50.2 | 81.8 | **40.7** | 0.27 |
| 300 | 101.2 | **48.4** | 128.3 | 85.6 | 0.71 |
| 500 | 292.9 | **73.3** | 309.5 | 86.9 | 0.97 |
| 800 | 319.0 | **122.3** | 254.0 | 200.6 | 0.98 |
| 1,200 | 421.3 | **121.0** | 591.9 | 287.4 | 0.98 |

80 × 8 confirmation at 800 demand (fingerprint `07f6095ebf9acbd8…`):

| Strategy | Mean cycle | 95% CI | P(improve) |
|---|---:|---|---:|
| Baseline | 733.929 | 580.4–887.5 | — |
| Human expansion | 138.353 | 95.5–181.2 | 1.00 |
| AI-assisted | 640.909 | 495.4–786.4 | 0.625 |
| Hybrid | 302.317 | 258.4–346.3 | 1.00 |

This **reproduces** the live CG-7.1 demonstration numbers. Resolution waiting (732 min) dominates cycle time. Triage utilization stays ~0.32.

### What the engine actually shows

- Additional staffing is **not** worthless at low demand, but the gain is small and AI-assisted triage can look **worse** than baseline (wide intervals; 20×2 previously manufactured an “AI hurts” story that 80×8 does not treat as a stable ranking).
- From ~500 declared requests / 30 days, resolution utilization saturates. Cycle time is mostly **resolution queue time**.
- At very high demand (1,200), speeding triage **feeds a saturated resolution stage** and mean cycle rises versus baseline (591.9 vs 421.3 at 40×5). Rankings are demand-dependent.
- Hybrid is the operational compromise when hiring is possible but expensive: it removes some work from the constrained stage instead of only accelerating the unconstrained one.

## Experiment 2 — target the constraint

Same 800-class demand unless noted. Stage waits are baseline.

| Configuration | Binding wait | Extra triage | Extra resolution | AI on triage | AI on resolution | Hybrid 25% |
|---|---|---:|---:|---:|---:|---:|
| Triage-constrained (40 min triage, 1+3 staff) | Triage wait 334 min, res wait 0 | **138.4** | 379.1 (no change) | 367.9 | 377.3 | 403.4 |
| Resolution-constrained (reference) | Res wait 287 min | **410.8 (worse)** | **130.2** | 254.0 | 338.2 | 200.6 |
| Balanced (400 demand, 2+2) | Mild res wait 17 min | 64.8 | 47.4 | 54.9 | **41.4** | 43.9 |
| Underutilized (100 demand, 3+3) | Wait 0 | 19.3 (no change) | 19.3 (no change) | 17.9 | 17.0 | **15.4** |

Adding capacity off the bottleneck does nothing, or can **increase** cycle time by sending more work into the constrained queue. Accelerating a non-binding stage is the same mistake with a different budget.

## Experiment 3 — coverage and catalog limits

Reference 800 demand, 40×5. AI coverage is catalogued at 25 / 50 / 75 / 100%. Hybrid auto-complete is catalogued at 10 / 25 / 40%. Zero-percent “assisted” and 100% hybrid auto-complete are **unsupported**.

| Intervention | Mean cycle |
|---|---:|
| Baseline | 319.0 |
| AI 25% | 308.8 |
| AI 50% | 254.0 |
| AI 75% | 247.9 |
| AI 100% | 301.6 |
| Hybrid 10% | 262.1 |
| Hybrid 25% | 200.6 |
| Hybrid 40% | **102.3** |
| Human +1/+1 | 122.3 |

AI coverage shows **diminishing, noisy returns** after 50% because the residual bottleneck is resolution, not triage effort. Hybrid auto-complete still improves through 40% in this range — that is the last catalog point, not an optimum. Do not invent a coverage target beyond the catalog.

## Experiment 4 — economics

Operational ranking ≠ financial ranking.

**Fixed-workload** (same 40-item exposure): ROI and payback are **withheld**. Realization 0–100% with `avoided_hiring` does not create a valid period ROI. Human expansion is classified `suitable_for_controlled_pilot_evaluation`. AI and hybrid are `dominated_by_another_modeled_strategy` on cycle time and carry the implementation outlay.

**Recurring-period**, declared demand 800 / month, 50% avoided-hiring realization (illustrative):

| Strategy | Incremental staff (12 mo) | Incremental AI (12 mo + implement.) | Decision state |
|---|---:|---:|---|
| Human +1/+1 | 156,000 | 0 | operationally beneficial, financially unattractive |
| AI-assisted | 0 | 21,600 | operationally beneficial, financially unattractive |
| Hybrid | 0 | 21,600 | operationally beneficial, financially unattractive |

Released hours are not payroll. Without a realization mechanism that actually avoids cash, AI spend is an extra cost on top of an already cheaper operational alternative (hiring) that itself fails a 12-month cash test under these inputs.

## Experiment 5 — break-even (financial-only)

Same 800 / 40×5 operational means. Financial-only sweep does **not** resimulate.

| Strategy | Parameter | Range | Result |
|---|---|---|---|
| AI-assisted | Monthly subscription | 0–5,000 | no break-even in range |
| Hybrid | Monthly subscription | 0–5,000 | no break-even in range |
| Hybrid | Realization rate | 0–1 | no break-even in range |
| AI-assisted | Implementation cost | 0–40,000 | sign change near **EUR 51** |

The implementation-cost threshold is not an investment recommendation. It says: under these operational means and a 12-month AI opex line, net benefit only crosses zero if implementation is essentially free. That is a **do not buy on cash grounds** result, not a missing feature.

## Decision matrix (declared combinations)

| Demand pressure | Staffing | Realization | Preferred under service (cycle) | Preferred under cash |
|---|---|---|---|---|
| Low, idle servers | Extra hire | any | Hybrid or AI (small processing cut) | Do nothing / withhold ROI |
| Resolution-saturated | Can hire | none | Hire at the **resolution** stage | Pilot only; ROI withheld on fixed workload |
| Resolution-saturated | Cannot hire | none | Hybrid auto-complete, not triage-only AI | AI cash still unattractive in tested range |
| Triage-saturated | Can hire | any | Hire **triage**, not resolution | Same operational targeting rule |
| Any | n/a | 50% avoided hiring, recurring | Same as operational | All modeled AI/hire packages unattractive vs baseline cash in this scenario |

## Management insights (defensible)

1. **A faster task is not a faster operation.** On the congested reference, resolution wait is the cycle-time mass. Accelerating triage is a weak or counterproductive investment.
2. **Intervention value is location-specific.** Extra resolution staff does nothing in a triage-constrained system; extra triage staff can worsen a resolution-constrained system.
3. **AI coverage is not a knob you turn to 100%.** After the assisted stage is no longer binding, more coverage does not buy proportional cycle-time reduction.
4. **The operational winner can fail the cash test.** Hiring wins cycle time and looks expensive once extra FTE is costed on a recurring basis; AI is cheaper than two extra FTE here and still does not break even in the tested subscription range.
5. **Small, short experiments lie.** 20×2 previously ranked AI worse than baseline; 80×8 on the same configuration shows a modest AI improvement and a large hiring/hybrid gap. Report intervals and workload, not a single ranking.

## Limitations

- Exploratory manual model. No holdout, no organizational history.
- Exponential processing, Poisson arrivals, two-stage topology only.
- Fixed-workload transients. Do not annualize 40-item throughput.
- Hybrid auto-complete limited to 10–40%.
- AI assistance can target triage or resolution, not arbitrary stages.
- Illustrative costs. Realization is declared, not observed.
- One seed schedule (`20261127`). Rankings with overlapping CIs (especially AI vs baseline at 40×5) are not treated as certain.

## Demonstration recommendation

Lead with **native Jira ingest** (exploratory five-ticket lab) to prove integration, then show this **800-demand 80×8** comparison for the decision. Do not present OPS-1–OPS-5 as a historically representative operation.
