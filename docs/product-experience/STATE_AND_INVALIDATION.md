# State ownership and invalidation

Preserve CG-8: `afterSourceModeChange` discards snapshot, mapping, approvals, experiment, economics; in-flight work ignored via `sourceEpoch`.

PX-2.1: `invalidateRequest` clears `requestId` and stops `running` even when there is not yet any evidence (first-run). Financial edits cancel in-flight economics with no prior result. Sensitivity follows operational invalidation. Failed Jira reimport drops the current snapshot and marks the constructed baseline outdated. CSV file replace and mapping edits bump `sourceEpoch`.

## Objects

| Object | Owner | Invalidated by | Does not invalidate |
|---|---|---|---|
| Preferences | User | Explicit edit | Evidence, numbers |
| Source mode | User | Switch | (switch discards dependents) |
| Original evidence / snapshot | Import | New import, source switch, failed import | Financial prefs |
| Mapping | User | Source switch, new snapshot | Financial |
| Approved assumptions | User | Source switch; material assumption edit changes fingerprint | Presentation |
| Baseline construct | Server | Assumption/mapping/source | Financial-only |
| Scenario config | User | Edit (marks experiment stale) | |
| Execution / experiment | Server | Operational config, baseline fingerprint, execution params | Financial prefs, decision *display* (marks decision stale) |
| Financial assumptions | User | Edit | Experiment (reuse ops) |
| Economics | Server | Financial edit, stale experiment | |
| User decision | User | Stale fingerprints | Underlying evidence |

## Invariants

1. Presentation preferences never change numbers.
2. Financial-only changes reuse signed operational evidence (`afterFinancialChange` today).
3. Operational assumption change invalidates simulation and economics.
4. Source switch prevents cross-source contamination.
5. Guided/Advanced never resets analytical state.
6. User decision never mutates evidence.
7. Incomplete ≠ stale ≠ failed ≠ success.
8. Missing required evidence identities are unverifiable (fail closed).
9. A draft configuration is not an executed baseline; outdated baselines cannot run experiments.
10. Ranked net benefit is not financial attractiveness.

## PX-1 file ownership (no engine)

- `labState.js` — preference + decision session objects; keep `afterSourceModeChange`.
- `App.jsx` — five-space nav, Guided presentation.
- `insights.js` — Level 1 copy classification-first (presentation of existing fields).
- `decision.jsx` — three-concept split; no new formulas.
- `apps/web` — only if explicitly in PX-1; default Codegeist surface is Forge UI.

Backend: none for PX-1 unless copy needs an existing field already returned.
