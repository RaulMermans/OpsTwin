# OpsTwin Scratchpad

## CE-4 — 2026-12-09

- Branch `release/ce4-codegeist-final` from verified master `3aab810`; tag `checkpoint/ce4-start`. Report `docs/competitive-excellence/CE-4_REPORT.md`.
- Forge CLI authenticated. Development **3.17.0**, production **2.1.0** on existing app `73670daa-…`. Vercel `dpl_76ABu5poPc73qBvRzxPEhWHarVv8`. HMAC/scopes/remote unchanged.
- Hosted OPS: synthetic 17.6/17.6/16.7/14.1, fresh export `stale=false`; congested 80×8 12.2 h / 138.4 / 10.7 h inconclusive / 302.3. CSV fast 6.4/15.5 → 21.5 min. CSV slow reconstruct and Jira construct incomplete.
- Sharing URL retrieved from console, not reconstructed, **not** committed. Independent install NOT RUN. Distribution privacy/support still the personal homepage.
- Local narrated film `artifacts/ce4-submission.mp4` 282.733 s (espeak-ng + hosted stills). YouTube/Devpost NOT RUN. No CE-5.
- Ultimate cut `artifacts/OPSTWIN_ULTIMATE_CODEGEIST.mp4` ffprobe 269.8 s, 1920×1080, 30 fps, Kokoro two-voice, original score, −15.4 LUFS / −1.8 dBTP. Hero is exploratory 80×8 only. Decision screen is the separate synthetic demonstration and is labeled as such. New continuous hosted recording was not captured: headless profile was logged out.

## CE-1 — 2026-12-08

- Branch `feat/ce1-product-design-excellence` from master `55ec15d`; tag `ce1-start-checkpoint`. Report `docs/competitive-excellence/CE-1_REPORT.md`; owner session at top of `LIVE_ACCEPTANCE.md`.
- Preflight `ffb179a`: package excludes 2 rendered MP4s (manifest `excludedPresentationMedia`); ADR-031 CSV recorded work (opt-in `worklog.completeness=1`, CSV only, server `_check_recorded_work_use`; fixtures `ce1-*-recorded-work.csv`, slow/fast cycle 134.1/21.9 min); PRIVACY.md narrowed.
- UI redesign: `ui.jsx` components, ADS-token `styles.css` (light/dark), App/results/decision rewritten. Engine/economics payloads unchanged. Constructed CSV evidence keeps the reviewed snapshot client-side (server drops it).
- Design bench: `scripts/forge-preview-remote.py` + `VITE_PREVIEW_REMOTE=http://127.0.0.1:8768 npm run preview:local`. Not hosted evidence.
- axe 4.12 WCAG 2.2 AA rules: 0 violations at 1440/760/390, light/dark, CSV. 390 px scrollWidth = 390.
- Gates: `pnpm verify` 0, `verify:forge` 131, isolation OK.
- NOT done: forge login/deploy, hosted screenshots, Sharing link (not recoverable, ask owner), console privacy/support fields, independent install. CE-2 not started.

## CE-0 — 2026-12-08

- Branch `fix/ce0-live-product-acceptance` from `6c4669a`; tag `checkpoint/ce0-start`. Report `docs/competitive-excellence/CE-0_REPORT.md`.
- Fixed: decision bound `experimentId` label but freshness compared `experimentIdentity` hash → every decision stale (`decisionEvidenceBinding`). Export `baseline.approved` read the Jira/CSV checkbox for all sources → now `assumptionsApprovedForConstructedModel` from `boundDraft`. Synthetic My Operation showed the Jira draft (2/3, 8/20).
- CSV local: fixtures differ only in arrival (42.3 vs 720 min); work minutes unused (`treatWorklogsAsProcessing:false`, min 8 episodes). Owner decision pending.
- Privacy URL = personal homepage (not an OpsTwin policy) → `docs/codegeist/PRIVACY.md` drafted. Sharing: Jira unticked, no link as of 7 Dec screenshot.
- No Forge/Atlassian session: hosted journeys, deploy, independent install NOT RUN. Owner session: `docs/competitive-excellence/LIVE_ACCEPTANCE.md`. CE-1 not started.

## PX-2.1 — 2026-12-07

- Branch `feat/px2.1-real-data-experience` from `origin/master` `0c81cf6` (PR #21). Checkpoint `checkpoint/px2-complete`. No Forge deploy, no HMAC change.
- CSV: local file picker / DnD / paste, RFC parser, mapping, activity catalog, consent, pseudonymous case ids. Resolver `minimizeCsvText` before remote. Backend keeps `ALLOWED_COLUMNS` only.
- Excel deferred. Jira 40-case limit unchanged, coverage copy added. Lifecycle: `invalidateRequest` for first-run, finance-without-economics, sensitivity, failed Jira reimport, CSV replace.
- Fixtures `docs/product-experience/fixtures/px21-*.csv`. Local fingerprints `ee65fb1c…` vs `c1399162…`; emails not in minimized CSV.
- Follow-up merged as PR #23. Canonical `33d8cb5`. Forge production **2.0.0** install `edb5513d-7bcd-4130-a790-c2356b2f0b4c`. Vercel `dpl_BmvJ14bDoW2DFLD3iurBtj9zNouc`. Sharing link still owner console. Devpost not submitted.

## PX-2 — 2026-12-07

- Branch `feat/px2-decision-intelligence-release` SHA `39dbcd9`. PR https://github.com/RaulMermans/OpsTwin/pull/20. Checkpoints: `checkpoint/px1-complete` (PX-1), `checkpoint/px0-start` (CG-8).
- Integrity RC: completed baseline required to execute; stale economics not attractive; in-flight requestIds cleared on material change; demand ≠ canonical item count; export uses `economicEvaluationIdentity`. `pnpm verify:forge` 116 tests.
- Forge development **3.14.0** deployed 2026-12-07 (pre-RC). Redeploy after this commit. Install `b1bb872d-ce8d-4b4a-ba6b-d61fcd61b815`. HMAC/Vercel unchanged. Production/Sharing not deployed. Live journeys still need owner click-through (Forge iframe).
- Integrity: financial attractiveness ≠ rank; decision stale fail-closed; outdated baseline cannot execute; source-specific My Operation; Decision Workspace A–G; JSON export without tokens.
- `pnpm verify:forge`: 115 tests + Custom UI production build. `pnpm verify` exit 0 this session.
- Live Jira journeys, participants, Forge production, Sharing link, Devpost: NOT RUN / owner-gated.
- Do not treat PX-2 as competition-submitted.

## PX-1 — 2026-12-07

- Branch `feat/px0-human-centered-product-experience` (local). Not pushed. No Forge production, no prototype publish.
- Jira Custom UI: five spaces, Guided/Advanced same state, `px.preferences.v1` / `px.decision.v1`, objective suggestions, paired “Improved in N of M runs”, economics identity binding, `view.theme.enable()`, CG-8 source-switch unchanged. Default experiment volume still 20×5; 80×8 is an Advanced opt-in.
- Standalone: inconclusive leaders no longer “reduced more on average”; landing names Jira as BYOD lab. Engine/calibration/economics not rewritten.
- Verify: `pnpm verify:forge` 109 tests + UI build. Guided copy vitest 13 passed. Live Jira iframe not clicked (no host session in this agent). Local FORGE_PREVIEW UI: objective persist across mode, blocked Lab explains without constructing, Advanced reveals CG-1 details. Screenshots timed out (hidden browser). Actual user validation NOT RUN.
- Fallback: `checkpoint/px0-start` / CG-8.

## PX-0 — 2026-12-07

- Branch `feat/px0-human-centered-product-experience` from checkpoint `checkpoint/px0-start` (`5a7ef4e` CG-8). Not pushed. Production apps not rewritten.
- Docs: `docs/product-experience/`. Prototype: `prototypes/px-0/index.html` (recorded 80×8 only).
- Live audit: standalone default comparison inconclusive (48% / CI crosses 0) with mixed “reduced on average” copy. Jira Overview still labeled CG-7; default source synthetic. Custom UI not in host a11y tree.
- Owner review before PX-1. Actual user validation NOT RUN.
- Deadline unchanged: 22 Dec 2026 12:00 PT.

## Codegeist CG-8 — 2026-12-03

- Feature freeze. Source-switch UI: `afterSourceModeChange` discards snapshot, mapping, approvals, experiment, economics; in-flight import/construct ignored via `sourceEpoch`. Tiny metrics use scientific notation. Not Forge-deployed.
- Official rules: https://codegeist2026.devpost.com/rules — deadline **22 Dec 2026 12:00 PT**; video <5 min; category Apps for Business Teams; install link required; existing projects OK if Forge-updated in period. Not Runs on Atlassian. Not submitted.
- Research: `.venv/bin/python research/codegeist/run.py` on SHA `90028b3`. 80×8 @ 800 demand reproduces 733.929 / 138.353 / 640.909 / 302.317. Constraint targeting and coverage diminishing returns in `research/codegeist/findings.md`.
- Owner-gated: Forge production, Sharing link, second site, YouTube, Devpost.
- Local: lab-state tests 16 passed. Full `pnpm verify` / live Jira source-switch still pending this session.



## Codegeist CG-7.1 Jira BYOD closure — 2026-12-03 (live PASS)

- Feature freeze. No CG-8. GitHub `origin/master` `b6e7949` (PR #16). Local `feat/codegeist-cg7.1-release-blockers` `5bd30fb`. Production alias `dpl_Dj9mmT6tyyDB1khSv9knABAjKnGQ` SHA `b6e7949` → https://ops-twin.vercel.app (health 200). Forge development **3.13.0**, install `b1bb872d-ce8d-4b4a-ba6b-d61fcd61b815`. HMAC unchanged.
- OPS-1–OPS-5 native JSM transitions (labels kept): Closed / In Progress / Waiting for customer / In Progress after Resolved / Escalated. No new issues, no backdating.
- Jira 30d import: 5 cases, 25 events, window `2026-11-03T17:11:58.622Z → 2026-12-03T17:11:58.622Z`, lifecycle_coverage warning, authorization_coverage pass, synthetic origin, request types unclassified.
- Source-linked exploratory model fingerprint `9945ad61394e6a04e57b284cd538ce6c8466b96737ed5bb93ccc01bb072474c8`. Holdout `failed (empty_system_generative)`. Hybrid incompatible (`routing=1`). Assumptions 8640/8/20/2/3/routing=1 approved. Unused catalog `unknown` no longer blocks mapping.
- Jira 20×5 human+AI (hybrid omitted): cycle 27.553 / 27.553 / 25.978, integrity passed. Economics fixed-workload, realization none: AI opex 352 EUR, implementation 12000, net −12000, ROI/payback withheld. Break-even AI subscription: `no_break_even_in_range`, ops reused. Decision brief: bounded pilot; exploratory, not historical.
- Manual 400/30d/2+3/8+20/p=0.7 fingerprint `b73a57fd0184ef03967781a0271d37c0971b8e265738136db0bd3111ce7dd41b`. 20×5 cycle 24.181 / 23.631 / 21.637 / 15.734, integrity passed.
- Synthetic `cg5-hybrid-support` fingerprint `5fd67b9a486b82cb75c608a98526d86e9356d1c5ae34616ada1e170c8e9eb243`. 20×5 cycle 17.610 / 17.610 / 16.707 / 14.139, integrity passed.
- CSV re-validate in this session did not replace the Jira snapshot (construct returned the Jira fingerprint again). Prior live CSV on this RC: `e9f56ad4…`, 20×5 28.346 / 28.058 / 29.412.
- Do not claim historical validity or multi-tenant readiness. Last 80×8 manual demonstration remains 733.929 / 138.353 / 640.909 / 302.317.

## Codegeist CG-7.1 Jira BYOD closure — 2026-12-03 (blocked on owner auth)

- Feature freeze. No CG-8. Uncommitted RC on `feat/codegeist-cg7.1-release-blockers` (parent `554cfa5`). Not committed, not pushed.
- GitHub `origin/master` is `5562db6` (PR #15, includes `554cfa5`). Production alias `dpl_DAVYtm42kdaEqsSf7e8av85Ha6f1` → `https://ops-twin.vercel.app` (health 200). Reported `dpl_9EmPTgBV…` / `23abc0c` is READY but not the live alias. Git auto-deploy from current master, not from stale `6ed94d1`.
- Forge development still **3.12.0**; install `b1bb872d-ce8d-4b4a-ba6b-d61fcd61b815`. Custom UI not upgraded.
- Diagnosed Jira construct refusal: unused JSM catalog statuses left `unknown` were treated as relevant, so mapping failed as insufficient evidence / unsupported topology even with approved assumptions. Arrival UI fell back to 60 minutes when snapshot was dropped after a failed construct. Request types missed `vp-origin` unless the field name was exactly "Request Type".
- Source fixes (uncommitted): observed-only mapping relevance; no silent 60-minute arrival; explicit assumption approval; reviewed snapshot kept for demand; routing assumption; Poisson-inadequate arrivals may use an approved assumption on the exploratory path; `vp-origin` request-type detection.
- Live iframe clicks did not reach Custom UI controls. OPS-1–OPS-5 transitions not exercised (need owner authorization). Jira BYOD journey, live regressions, commit, PR, preview, Forge upgrade not done.
- Local: `pnpm verify` 355 pytest; `pnpm verify:forge` 101 tests + UI build.
- Manual 80×8 demonstration numbers remain the last live experiment; not re-run this session.

## Codegeist CG-7.1 live acceptance — 2026-12-03

- Feature freeze. Live Playwright on OPS as raulmermans@gmail.com. CG-8 not started.
- Fixes: SLA/worklog point-interval duration check, Jira assumption-exploratory completeness, empty-mapping payload. GitHub `origin/master` remains `6ed94d1` until this branch is merged.
- Production alias `dpl_9EmPTgBV1rPJBQvvq6auhCsrpTBP` → `https://ops-twin.vercel.app` (health 200, unauth transform 401 `FIT_INVALID`). Earlier reported `dpl_4PYB627…` is READY but not the live alias. HMAC not dumped; FIT still rejects unsigned calls.
- Forge development **3.12.0** (deploy log); CLI lists major **3**, install `b1bb872d-ce8d-4b4a-ba6b-d61fcd61b815` Up-to-date.
- Jira 30d import: 5 cases, 15 events, window `2026-11-03T08:02:21.822Z → 2026-12-03T08:02:21.822Z`, unclassified types, lifecycle_coverage fail, authorization_coverage pass, synthetic origin preserved. Mapping inspect first failed (`intervals[1].durationMinutes` vs SLA point intervals); fixed and remapped. Source-linked construct returned insufficient evidence (no fingerprint). Transform not run. Do not claim a Jira experiment.
- CSV template: fingerprint `e9f56ad46b00292041fb18216f8d105b25a030c5101d708fe837ac0148f91116`, validation failed (`empty_system_generative`). 20×5 cycle 28.346 / 28.058 / 29.412, hybrid omitted, integrity passed. Economics completed (no fixture-identity error). ROI withheld (fixed workload).
- Synthetic `cg5-hybrid-support`: fingerprint `5fd67b9a486b82cb75c608a98526d86e9356d1c5ae34616ada1e170c8e9eb243`. 20×5 cycle 17.610 / 17.610 / 16.707 / 14.139, integrity passed. Economics then implementation 15000 recalc. Break-even AI-assisted: no break-even in range, ops reused.
- Manual 800/30d/1+1/12+40/p=0.9: fingerprint `07f6095ebf9acbd88fe73b65201e4d932f4628d77b064ea7363423301f7d451c`. 80×8 cycle 733.929 / 138.353 / 640.909 / 302.317, integrity passed. Economics 12000→18000 recalc. Break-even AI-assisted: no break-even in range. No fixture-identity error.
- Recovery: invalid CSV `Row 2 has an invalid UTC timestamp.`; retry with template succeeded earlier. Expired evidence not reproduced. Second site not installed.
- `pnpm verify` 354 pytest, exit 0. `pnpm verify:forge` 99 tests + UI build.

## Codegeist CG-7.1 — reconstruct fix 2026-11-28

- Jira/CSV transform failed after FIT accept: compact reconstruction dumps `exclude_none`, diagnostic `ParameterEstimate.value` is null, reconstruct raised uncaught `ValidationError`. Same fingerprint as live Jira exploratory model (`2a5324ff72a5a001…`). Manual path reconstructs from spec, so it worked.
- Fix: `value` defaults to `None`; transform catches reconstruct `ValidationError` as 422; Forge transform/economics resolvers wrap uncaught errors; Custom UI execution selects include 80×8. Resolver `timeoutSeconds` is invalid for queue/project pages — not used.
- Local: `test_csv_baseline_token_completes_remote_transform` 200 complete; `test_cg7_byod.py` 15 passed; Forge 98 tests + UI build.
- Hosted: production `dpl_4PYB627CiNLCVPgTHhwDNC7yr32E` aliased to `https://ops-twin.vercel.app`. `GET /api/simulation/health` 200. Unauth transform 401 `FIT_INVALID`. HMAC unchanged. Forge development **3.11.0**. Live Custom UI click of Jira transform not re-captured (iframe). Not pushed.
- GitHub `origin/master` remains PR #13 `6ed94d1`. CG-8 not started.

## Codegeist CG-7.1 live acceptance — 2026-11-28 (final)

- Branch `feat/codegeist-cg7.1-release-blockers`. Local HEAD will move past `515711e` with fail-closed project GET + non-synthetic economics fixture omission. Do not treat browser `sourceMode` as permission. Project GET ≠ issue-level access (`docs/integrations/atlassian/SECURITY.md`).
- GitHub `origin/master` is PR #13 `6ed94d1` (includes `515711e`). Not pushed from this working tree until authorized.
- Production alias: `dpl_68NFGnTRqs5sL2QgT4J11DpDErWV` → `https://ops-twin.vercel.app`. Previous RC `dpl_Fg2pyDcFU7KUBVr4P6VnAFZ1Wb39` READY. HMAC unchanged. Health 200. Unauth construct 401 `FIT_INVALID`.
- Forge CLI major 3, install `b1bb872d-ce8d-4b4a-ba6b-d61fcd61b815` Up-to-date. Sprint notes 3.9.0 vs docs commit 3.8.0: 3.9.0 is the compact-`experimentId` deploy.
- OPS lab: five `[OpsTwin synthetic]` Get IT help issues. Import 5 cases, window `2026-10-29T09:10:24.437Z → 2026-11-28T09:10:24.437Z`, request types unclassified, lifecycle_coverage fail (no status-change histories), authorization_coverage pass. Exploratory Jira model `2a5324ff72a5a001bdd61a4cd03f04d514f7d2f89189ffbd18190720895e193b`, validation `empty_system_generative`.
- Jira multi-scenario invoke: Forge unexpected error after FIT accept (`transform` 09:15:33Z). Not presented as a completed Jira experiment.
- Manual 800/30d/1+1/12+40/p=0.9: fingerprint `07f6095ebf9acbd88fe73b65201e4d932f4628d77b064ea7363423301f7d451c`. 40×5 human+hybrid: cycle 319.044 / 122.289 / hybrid 200.588, integrity passed. Economics blocked on synthetic fixture identity until Forge upgrade of this commit.
- CSV template: fingerprint `e9f56ad46b00292041fb18216f8d105b25a030c5101d708fe837ac0148f91116`, validation failed (`empty_system_generative`). Not an empirically validated forecast.
- `pnpm verify:forge` 97 tests + UI build. `pnpm verify` not re-run (no Core/Python edits). CG-8 not started.

## Codegeist CG-7.1 checkpoint — 2026-11-28

- Branch `feat/codegeist-cg7.1-release-blockers`. RC commit `6d3b82a`. Not pushed. Rollback git `checkpoint/cg7.1-start` (`5f9d98b`).
- Snapshot continuity: construct re-extracts using the reviewed observation window. Clock drift no longer invalidates an unchanged cohort. Material source change returns `review_required` without replacing the reviewed fingerprint.
- Auth: no shared `scope:installation-user-context` fallback. Missing principal fails closed. FIT principal must match when present. Jira source access is rechecked before construct/transform/economics. Signed `sourceMode` must match the request. Jira-hosted synthetic origin stays synthetic on the artifact and token.
- Local BYOD: synthetic + manual + CSV each completed transform and economics. CSV stays enabled.
- Hosted: preview `dpl_GyjpyQVqHdMjrvzL7b9sn2cVP7RB`. Production `dpl_Fg2pyDcFU7KUBVr4P6VnAFZ1Wb39` aliased to `https://ops-twin.vercel.app`. HMAC secret preserved. Homepage 200, health 200, unauth construct 401 `FIT_INVALID`, public simulate integrity passed (16). Previous production rollback: `dpl_BsEjmQGguZYQSbdtR5FMjh7aXqJh`.
- Forge development **3.9.0** deployed (compact `experimentId`); OPS install `b1bb872d-ce8d-4b4a-ba6b-d61fcd61b815`. No Forge production / Marketplace.
- Playwright (iframe `contentFrame`, signed in as raulmermans@gmail.com) on OPS lab 2026-11-28:
  - Synthetic FIT path already complete (20×2 integrity passed; hybrid economics ROI withheld).
  - Jira import 30d and 90d: **valid empty dataset**, 0 cases, `authorization_coverage: pass`, calibration refused. Window 90d `2026-08-30T08:03:28.791Z → 2026-11-28T08:03:28.791Z`. Not a malformed empty. Continuity fingerprint reuse **not exercised** (no live tickets).
  - Manual exploratory 800/30d, 1+1, 12/40, p=0.9: constructed, hybrid yes, fingerprint `07f6095ebf9acbd88fe73b65201e4d932f4628d77b064ea7363423301f7d451c`.
  - CSV template validate + mapping review + source-linked construct: model fingerprint `e9f56ad46b00292041fb18216f8d105b25a030c5101d708fe837ac0148f91116`, historical validation **failed** (`empty_system_generative`).
  - Malformed CSV: alert `Row 2 has an invalid UTC timestamp.`
  - Correlation IDs not shown in the Custom UI. Forge invokes are GraphQL `useInvokeExtensionRelayMutation` only.
- `pnpm verify` 352 pytest; `pnpm verify:forge` 94 tests. CG-8 not started.

## Codegeist CG-7 checkpoint — 2026-11-27

- Branch `feat/codegeist-cg7-byod-production-hardening` from CG-6 `1784a20`. Recoverable `checkpoint/cg7-start`. Working tree uncommitted. Not pushed.
- Hosted production `dpl_BsEjmQGguZYQSbdtR5FMjh7aXqJh` → `https://ops-twin.vercel.app`: health 200, unauth construct-baseline/transform 401 `FIT_INVALID` (no Vercel 403). Preview `dpl_4ttGhk4RNV97oiYFxYU2rcAkwfYc`.
- HMAC secret present on Vercel production. Forge development **3.7.0**, install `b1bb872d-ce8d-4b4a-ba6b-d61fcd61b815`.
- Manual/Jira/CSV baselines share Core calibration + comparison. Economics uses evaluation_basis + signed tokens. Break-even requires `strategyId`.
- Local 20×2 seed 20261127: synthetic cycle 17.490/17.490/16.843/16.371; manualA 10.328 vs manualB 200.823 (distinct fingerprints). Golden recurring ROI 14.
- Live Jira Custom UI journeys not clicked (cross-origin iframe). Second site not installed. Historical calibration not claimed.
- `pnpm verify` and `pnpm verify:forge` passed. CG-8 not started.

## Codegeist CG-6 checkpoint — 2026-11-27

- Branch `feat/codegeist-cg6-economic-decision-intelligence` from CG-5 `6a2f0f2`. Recoverable `checkpoint/cg6-start`. Not pushed.
- Decision overlay `cg6.v1` reuses calendar payroll + explicit realization; not a second engine. ADR-029. Native **Investment Decision** workspace.
- Measurement: fixed workload until empty. Completions comparable; throughput/utilization not cash denominators.
- Hosted: production deploy `dpl_GHxMygNfRXUrCosM8Q8AAcjFNhvK` aliased to `https://ops-twin.vercel.app`. Preview `dpl_F6zUeat3KYfRMNheCneFrbw1SL7h`.
- Agent curl to production now hits Vercel Security Checkpoint (403 HTML). FIT 401 not re-observed from this agent after the promote.
- Forge development **3.6.0** deployed. Live Jira click of the economic journey not completed (iframe + checkpoint).
- Local: `pnpm verify` and `pnpm verify:forge` passed (88 Forge tests). Golden ROI/payback/break-even tests in `test_economic_decision.py`.
- Live operational calibration still not claimed.

## Codegeist CG-5 checkpoint — 2026-11-27

- Branch `feat/codegeist-cg5-native-product-experience` from CG-4 `b825838`. Recoverable `checkpoint/cg5-start`. Not pushed.
- Native IA: Overview / Operational Data / Baseline Model / Transformation Lab / Results. `cg5.v1` multi-alternative transform over existing comparison. Fixture `cg5-hybrid-support`. ADR-028.
- Hosted production `https://ops-twin.vercel.app` deploy `dpl_gKxbD7Qr2UpwxkghscYAu7vozYDL`: health 200; unauthenticated transform 401 `FIT_INVALID`; standalone 200.
- Forge development **3.5.0**, install `b1bb872d-ce8d-4b4a-ba6b-d61fcd61b815`.
- Local 20×5 hybrid-capable experiment: cycle 17.610 / 17.610 / 16.707 / 14.139; extra staff no cycle change under zero wait; hybrid CI excludes 0. Exploratory constructed model.
- `pnpm verify`: 329 pytest. `pnpm verify:forge`: 85 tests + UI build.
- Live Jira click of CG-5 not completed (no Atlassian session in agent browser). Live operational calibration still not claimed.
## CE-2 impact/proof-of-value checkpoint — 2026-12-08

- Start: clean CE-1 checkout `79c1a0f`; refreshed `origin/master` to merged PR #25 `68bbdb43cf2c4bc667a142dc9d65ab8746fe24ea`, then created `codex/ce2-impact-proof-of-value` at that SHA. No deployment.
- GitHub master CI run `48098244159` succeeded; Vercel production `dpl_5kDtDvsf36bVQCGzKDprQUcgGQua` READY and aliased to `ops-twin.vercel.app`, SHA `68bbdb4`. Endpoint probe blocked by sandbox DNS; Forge CLI blocked by Secret Service, so installed CE-1 UI and version remain unverified.
- Research package `research/codegeist/ce2/`: reproduced spare-capacity synthetic 17.610 current = 17.610 staffing, AI 16.707 inconclusive, hybrid 14.139 supported within five-run interval; reused CG-8 congested 80×8 and bounded sensitivity/economics; direct local CSV evidence 6.357/15.5 versus 38.143/93 min, cycle 21.912 versus 134.144, distinct identities. Unconfirmed and seven-case negative controls retain approved 8/20-min assumptions.
- Five generated SVGs (four result-driven, one conceptual); protocol and participant materials (actual user validation NOT RUN); limitations, CE-3 handoff, status board, canonical claim register updated. No modeled outcome described as realized customer savings.
- Verification: CE-2 runners and figures completed; selected CE-1 Python tests 2 passed; Forge lab-state node test passed; Python compilation, `git diff --check`, `pnpm lint`, `pnpm typecheck`, and standalone web build passed. Full `pnpm verify` blocked at sandbox Node child probe; `pnpm test` stalled and was interrupted; Python isolated build could not resolve PyPI; source packaging hit `spawnSync git EPERM`. No production code changed.
- Remaining: owner-authenticated Forge deploy/hosted session, exact 7 December Sharing URL, independent install, first-time participants and actual exports. See `research/codegeist/ce2/CE-2_REPORT.md`.
## CE-3 storytelling checkpoint — 2026-12-08

- Started from merged `origin/master` `b9c5f51`; created `checkpoint/ce3-start` and `feat/ce3-storytelling-presentation`. No product or analytical code changes.
- Confirmed GitHub CI 48117416714 success and Vercel READY production alias `dpl_BskaZdC8QrQC81qeyeWHwkksGhqe` at the same SHA. Forge CLI remains blocked by Secret Service; development/production versions and hosted CE-1 UI remain unverified.
- Owner supplied the exact Jira Sharing URL in this conversation. Signature was not reconstructed or committed. Independent installation remains NOT RUN.
- Added CE-3 positioning, Devpost draft, timed 4:35 narration/shot plan, reviewer update, claim review, source-derived vector graphics, editable review composition and scene-window draft captions. Rendered silent, explicitly labeled 275.034-second review cut in ignored artifacts; no hosted screenshots or final film claimed.
- Source package rebuilt and verified after staging: 671 files, approximately 12.39 MB. The older 265-second MP4 is pre-CE-1 and not submission-ready.
- Remaining: owner-authenticated consolidated acceptance, verified independent install, H01–H11 hosted captures, final voice/caption alignment/render/full watch, public YouTube, Devpost. See `docs/competitive-excellence/CE-3_REPORT.md` and `CE-4_CHECKLIST.md`.
