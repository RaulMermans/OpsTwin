# CE-2 completion report — engineering and research handoff

Date: 8 December 2026. Start `origin/master` `68bbdb43cf2c4bc667a142dc9d65ab8746fe24ea`; branch `codex/ce2-impact-proof-of-value`. This report was prepared before the CE-2 commit; the branch tip records the final revision. PR #25 was already merged; it was not re-merged. Local working tree was clean before CE-2.

## Release and hosted checks

GitHub CI run [48098244159](https://github.com/RaulMermans/OpsTwin/actions/runs/48098244159) for the master SHA concluded success. Combined status reports Vercel success. Vercel production deployment `dpl_5kDtDvsf36bVQCGzKDprQUcgGQua` is READY, aliased to `ops-twin.vercel.app`, and reports the same SHA. This establishes deployed Git provenance, **not** endpoint compatibility or the installed Forge UI version. Direct health probing could not resolve the host in this sandbox. `forge whoami` failed because the Secret Service was inaccessible; development/production versions and installation identities could not be rechecked. The last documented production installation is 2.0.0, which predates CE-1. No deployment was performed. The CE-1 hosted acceptance, current decision freshness, CSV upload, Jira/manual journeys and independent install are NOT RUN here. The owner previously generated a Sharing link on 7 December; its exact URL is unavailable to this workspace and has not been reconstructed. A single consolidated owner session remains in [LIVE_ACCEPTANCE.md](../../../docs/competitive-excellence/LIVE_ACCEPTANCE.md).

Official [Codegeist rules](https://codegeist2026.devpost.com/rules) were rechecked 8 December: deadline 22 December 2026 at 12:00 pm PST, Forge app and installation link required, public YouTube demonstration under five minutes, and setup instructions. Apps for Business Teams remains an appropriate intended category. Existing Core and the external remote must remain disclosed. Privacy notice in [PRIVACY.md](../../../docs/codegeist/PRIVACY.md) is OpsTwin-specific and warns against confidential data in public GitHub issues. Console privacy/support fields remain owner-dependent.

## Case findings

Case A: [controlled result](results/unnecessary-hire.json) reproduces 17.610-minute current/hire equality at 20×5 with no wait, 8.5%/6.2% baseline utilization and all 20 items completed. Hybrid 14.139 minutes has paired interval [−6.203, −0.741]; AI 16.707 has interval [−2.035, +0.229] and is inconclusive. No staffing cash saving is established.

Case B: [archived CG-8 80×8 result](../results/experiment-1-confirm-80x8.json) gives current/hire/AI/hybrid 733.929/138.353/640.909/302.317 minutes. The +1/+1 staffing and hybrid paired intervals exclude zero; triage AI interval [−275.890, +89.851] crosses zero. Baseline resolution wait is 732.5 minutes per visit and resolution utilization 99.1%, versus triage 32.4%. The shorter [targeting sweep](../results/experiment-2-bottleneck.json) tests triage-only versus resolution-only capacity and AI at both stages. Its results are kept separate from 80×8.

Case C: [controlled CSV result](results/csv-evidence.json) uses the actual CE-1 fast/slow files. Both arrive at 1383.001-minute intervals; confirmed work estimates triage 6.357/38.143 and resolution 15.500/93.000 minutes. Current cycle changes 21.912→134.144 minutes. Different source, model and operational identities are recorded. With confirmation off or only seven cases, the model uses explicitly approved 8/20-minute assumptions. These local runs do not establish changed investment ranking or hosted upload/export behavior.

Operational sensitivity and financial sensitivity reuse the bounded CG-8 experiments. Demand pressure makes resolution capacity increasingly relevant over the tested 100–1200 range; no precise threshold is claimed. AI coverage does not give proportional system benefit. Fixed-workload ROI is withheld. In the recurring-period illustration, incremental +1/+1 staffing is €156,000 and AI/hybrid packages €21,600 over 12 months; realizable cash and net benefit are withheld by the busy-hours feasibility guard. No positive cash return is defensible from these results. Maintaining the current operation or investigating a bounded pilot remains a human choice.

## Product and participant evidence

CE-1 source and local tests show six objective-specific metric orders and editable suggestions, one Guided/Advanced state, selectable decisions, and identity-bound freshness. CE-2 did not execute a six-objective same-experiment session or four-choice export, so these are **PARTIAL PASS** locally, not hosted behavioral validation. The CE-0 regression establishes an immediately recorded decision can remain current locally and becomes stale on changed evidence. No first-time participants were recruited; user validation and before/after decision reasoning are **NOT RUN**. The ready-to-run participant script and separate heuristic review are in [protocol.md](protocol.md). Potential impact and adoption constraints are in [limitations.md](limitations.md).

## Verification run in this workspace

Both CE-2 runners and `figures.py` completed, Python compilation passed, `git diff --check` passed, two selected CE-1 calibration tests passed, and the Forge lab-state Node test passed. `pnpm lint`, `pnpm typecheck`, and the standalone web production build passed. Full `pnpm verify` stopped at its Node child-process portability probe, where `spawnSync` returned exit 0 with empty stdout under this sandbox. `pnpm test` stalled after the first 20 Python test dots and was interrupted; the same sandbox stalls the CE-1 API `TestClient` capture, while direct engine calls finish. `pnpm build` stopped when the isolated Python build tried to fetch `setuptools` from PyPI, which DNS could not resolve. `pnpm package:source` failed with sandbox `spawnSync git EPERM`. These are **unverified gates**, not passing tests. No production code was changed.

## Status board

| Gate | Status | Evidence / remaining condition |
|---|---|---|
| canonical_release_status | PARTIAL PASS | Git/CI/Vercel SHA; Forge version unknown |
| ce1_hosted_acceptance_status | NOT RUN | Owner session required |
| unnecessary_hire_case_status | PASS | Reproduced local controlled case |
| wrong_ai_investment_case_status | PASS | Archived CG-8 matched evidence |
| user_data_case_status | PARTIAL PASS | Local source-derived model change; hosted journey pending |
| csv_processing_estimation_status | PASS | Local confirmed estimator and provenance |
| negative_control_status | PASS | Off flag and seven-case fallback; missing confirmation API test |
| statistical_integrity_status | PASS | Paired intervals and inconclusive result disclosed |
| operational_sensitivity_status | PASS | Existing CG-8 bounded sweeps |
| financial_sensitivity_status | PARTIAL PASS | CG-8 costs/realization plus direct fixed-workload economics for A/C; no separate A/C cost sweep |
| financial_integrity_status | PASS | Cash withheld and period distinctions preserved |
| personalization_status | PARTIAL PASS | Source/local UI only; six-objective journey not run |
| human_ownership_status | PARTIAL PASS | Source/local tests; hosted choices not run |
| decision_freshness_status | PARTIAL PASS | Local regression; deployed Forge version unknown |
| actual_user_validation_status | NOT RUN | No recruited participants |
| decision_usefulness_status | NOT RUN | No before/after human reasoning |
| impact_assessment_status | PASS | Explicit qualitative hypotheses and constraints |
| claim_register_status | PASS | Canonical register updated |
| reproducibility_status | PASS | Scripts, exact seeds, raw artifacts, limitations |
| impact_graphics_status | PASS | Four result-driven figures plus labeled conceptual ownership flow |
| privacy_status | PARTIAL PASS | Notice reviewed; console fields not verified |
| independent_installation_status | NOT RUN | Sharing link/site access needed |
| ce3_storytelling_handoff_status | PASS | Evidence-backed handoff prepared |
| competition_release_readiness_status | BLOCKED | Forge/hosted/independent install and public video pending |
| overall_status | PARTIAL PASS | Research handoff ready; empirical human and hosted gates open |

## Remaining owner actions

1. Authenticate to the existing Forge app, deploy the compatible CE-1 UI to development, run the consolidated acceptance, then production if it passes. Record both versions and exports. Preserve the app registration, installation and HMAC secret.
2. Provide the exact Sharing link generated on 7 December, after confirming Jira is selected, and test installation on an independent authorized site. No signature reconstruction or new registration.
3. Confirm privacy/support console URLs and perform three to five consented first-time participant sessions using [protocol.md](protocol.md). Return anonymized observations and before/after reasoning.
4. CE-3 can then capture actual hosted footage and final narrative. Do not submit to Devpost or Marketplace as part of CE-2.
