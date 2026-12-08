# CE-0 — Live product and reviewer acceptance report

Date: 8 December 2026. Branch `fix/ce0-live-product-acceptance` from `master` `6c4669a`. Checkpoint tag: `checkpoint/ce0-start` → `6c4669a`.

**Summary.** CE-0 found and fixed the cause of the "stale decision" export. It also fixed the misleading export approval flag and a display defect that showed another source's draft. CE-0 documented a material CSV limit, a privacy-URL gap, and a missing installation link. Hosted journeys and independent installation were **not run** by the agent: no Atlassian session was available, and the agent did not authenticate as the owner. They are consolidated into one owner session: [LIVE_ACCEPTANCE.md](LIVE_ACCEPTANCE.md). Competition release readiness remains **incomplete**.

## Evidence levels used

- **Code:** source inspection.
- **Local test:** node/pytest.
- **Local integration:** real JS + Python pipeline, in process, not hosted.
- **Hosted:** live endpoint probe.
- **Owner-observed:** owner screenshots and export from 7 December.

Nothing below is independent-installation or user-validation evidence.

## 1. Release identity

| Item | Value | Evidence |
|---|---|---|
| `origin/master` | `6c4669a` (docs-only on top of `33d8cb5` implementation) | git |
| Remote | `https://ops-twin.vercel.app/api/simulation/health` → `{"status":"ok"}` | hosted, 8 Dec |
| Vercel deployment | `dpl_BmvJ14bDoW2DFLD3iurBtj9zNouc` per PX-2.1 record; not re-verified (no Vercel session) | record |
| Forge development / production | 3.16.0 / 2.0.0 per record. `forge whoami` says not logged in, so it could not be re-verified | record |
| Installations | dev `b1bb872d-…`, prod `edb5513d-…` on `opstwin-dev`; not re-verified | record |
| Distribution | "Sharing with anyone". Owner screenshot 7 Dec 19:29: **Jira not ticked, "No link available"** | owner-observed |

CE-0 code changes are **not deployed**. The installed production 2.0.0 still has the decision-binding defect.

## 2. Decision freshness (Issue A) — defect reproduced and fixed

Root cause: **incorrect binding at selection.** cg5 transform evidence carries two identities. `experimentId` is the request label, for example `cg5-hybrid-support:20x5:ab414101`. `experimentIdentity` is the server hash, and signed economics bind to it. `decision.jsx` stored `experimentId ?? experimentIdentity`. `decisionIsStale` compared against `experimentIdentity ?? experimentId`. As a result, **every** recorded decision was immediately "requires review". The owner's 7 Dec Decision screenshot shows the label, which corroborates this. The empty `userRationale` played no part.

Fix: `decisionEvidenceBinding()` in `labState.js` binds the same identities that freshness checks. Decision Workspace now displays the hash identity, which is also the identity exported.

Regression (local test): with distinct label and hash, a fresh record → `recorded`, `stale:false`. The experiment becoming stale → stale. Recalculated economics (a new identity) → stale. The earlier test used identical label and hash, which is why it missed the defect.

Not changed, but noted: changing the objective or the *decision emphasis* marks a recorded decision "requires review". That is a deliberate PX-1 rule. It can surprise users because emphasis is a presentation preference.

## 3. Approval semantics (Issue B) — defect reproduced and fixed

`baseline.approved` exported the **Jira/CSV approval checkbox** for every source. Synthetic approval is a separate control (`approveLabAssumptions`). So a synthetic model built with approved laboratory assumptions exported `approved:false` while its parameters said `approved_assumption`.

Fix: the field is renamed `baseline.assumptionsApprovedForConstructedModel`. It is read from `calibration.boundDraft`, the approval that actually bound the constructed model:

- synthetic → laboratory approval
- Jira/CSV → analyst approval
- manual → `null` (user-defined values have no approval step)
- no constructed model → `null`

No approval safeguard changed. Export consumers: none in the repository besides the test.

## 4. Additional defect — synthetic source showed another source's draft

The owner screenshot (02) shows the synthetic source before construction with "Staff 2 / 3, 8.0 / 20.0 min, routing 100%". These are the Jira/CSV draft defaults. The synthetic fixture is 4 / 6. `processRepresentation` and `OperationSummary` fell back to the Jira draft for any non-manual source. They now show nothing for synthetic until the fixture is constructed. Regression test added.

## 5. CSV fixtures (local integration; hosted NOT RUN)

Real `csv-import.js` parse, mapping and minimization, the UI's own `sourceLinkedCalibrationPayload` with the default draft (2/3 staff, 8/20 min, routing 1, approved), and Python `construct_baseline`:

| | Fast | Slow |
|---|---|---|
| Rows / cases / events | 9 / 3 / 9 | 8 / 2 / 8 |
| Mapping | auto (`ticket_id`, `activity`, `event_time`) | auto, noncanonical (`Issue ID`, `Activity`, `Fecha`, `Tiempo trabajado`) |
| Excluded | `email`, `comment` | `customer_email` |
| Minimized text contains `@`, comments or source IDs | no | no |
| Work intervals | 0 | 4 |
| Snapshot fingerprint | `ee65fb1c…df2c437` | `c1399162…d14e7e8e` |
| Proposed arrival mean | 42.34 min | 720.01 min |
| Model fingerprint | `0b777f36…139275de` | `f7ec58e9…b45c72f425` |
| Triage / resolution mean | 8 / 20 (approved assumption) | 8 / 20 (approved assumption) |
| Readiness | `validation_failed` (exploratory) | `validation_failed` (exploratory) |

**Material finding.** User CSV data reaches the model only through arrival rate and identity. The slow fixture's recorded work minutes (triage ≈ 42, resolution ≈ 105) are transmitted but never used:

- the UI hard-codes `treatWorklogsAsProcessing: false`
- worklog estimation needs at least 8 complete episodes per stage

With the default 20-item workload in an empty system, the two fixtures will produce near-identical cycle times. This is not a defect under current semantics, and changing it would change calibration semantics. **Owner decision required:**

- (a) enable worklog-based estimation for CSV when complete, with fixtures enlarged to ≥8 episodes per stage, under an ADR; or
- (b) keep the current semantics. Docs now say so (`DATA_SOURCES.md`, `REVIEWER.md`), and the demo enters the observed handling times as assumptions.

Hosted CSV picker, economics, decision and export: NOT RUN.

## 6. Jira, manual, source switch, ownership, failures, export

All NOT RUN on hosted (no session). Code-level status:

- **Source switch:** `afterSourceModeChange` discards evidence, mapping, approvals, results and pending request epochs (existing tests).
- **Financial change:** keeps operational evidence and makes economics stale (existing tests).
- **Operational change:** outdates the baseline and blocks execution (existing tests).
- **Decision choice:** any option is selectable, including baseline, investigate further, no intervention, and pilot.
- **Export:** the existing test asserts no tokens, `hmac` or secrets. CE-0 adds the approval and freshness assertions.

Prior hosted evidence (CG-7.1, 3 Dec) remains the latest for Jira (5 cases / 25 events, `9945ad61…`) and manual 80×8. Those runs predate PX-2.

## 7. Privacy and distribution

| Item | Finding | Status |
|---|---|---|
| Privacy policy URL | Personal homepage. The site's `/privacy` is a Spanish portfolio-site policy; it does not mention Jira, Forge or the remote | FAIL |
| Support contact | Personal homepage, with no OpsTwin support route | PARTIAL |
| Terms | Not provided (optional) | — |
| "Stores personal data: No" | Consistent with the code. No database. Logs carry `installationRef` and `correlationId` only. Assignee IDs are pseudonymized in Forge. The invoking accountId is carried transiently in signed claims and is not stored. Vercel platform log retention is not inspectable here | PARTIAL (code-consistent) |
| Remediation | Added `docs/codegeist/PRIVACY.md` (factual; no invented retention or certification). After merge, the owner sets the privacy URL to its GitHub URL and support to GitHub issues, **after reading it** | owner |

## 8. Verification

- `node --test src/ui/lab-state.test.js`: 29/29.
- `pnpm verify:forge`: 130/130 plus the Custom UI production build.
- `pnpm verify:atlassian-isolation`: OK.
- `pnpm verify`: lint, typecheck, tests, build and benchmarks pass. It then **fails at `package:source`**: the source package is 18.9 MB against the 15.7 MB limit.
  - This is pre-existing. Commit `6c4669a` added about 13 MB of rendered media (`submission-video/*.mp4`, `brag-output/*.mp4|mp3`, voice WAVs), and `master` CI has been red since then.
  - CE-0 screenshots add about 0.6 MB.
  - Owner decision: exclude rendered media from the source package, or raise `MAX_ZIP_BYTES` with a documented reason.

## 9. Status board

| Gate | Status |
|---|---|
| canonical_release_status | PARTIAL PASS (git + remote health; Forge versions not re-verified) |
| production_installation_status | NOT RUN (no Forge session) |
| sharing_status | BLOCKED (last observed: Jira not ticked, no link; no link in this conversation) |
| independent_installation_status | BLOCKED (no second site, no link) |
| tenant_isolation_status | NOT RUN |
| synthetic_workflow_status | PASS (owner-observed 7 Dec; preserved, not rerun) |
| csv_upload_status | NOT RUN (hosted) |
| csv_mapping_status | PARTIAL PASS (local integration, both fixtures) |
| csv_minimization_status | PARTIAL PASS (local; hosted payload not captured) |
| csv_simulation_status | PARTIAL PASS (local construction; processing-time limit recorded) |
| csv_economics_status | NOT RUN |
| jira_simulation_status | NOT RUN (last hosted 3 Dec, pre-PX-2) |
| jira_economics_status | NOT RUN |
| manual_workflow_status | NOT RUN |
| source_isolation_status | PARTIAL PASS (local tests + synthetic-draft display fix) |
| decision_freshness_status | PARTIAL PASS (root cause fixed + regression; hosted re-check pending deploy) |
| assumption_approval_status | PARTIAL PASS (export fixed; safeguards unchanged) |
| financial_recalculation_status | PARTIAL PASS (local tests; owner-observed recalculation in CG-7.1) |
| guided_advanced_status | PARTIAL PASS (shared state by construction; hosted not re-run) |
| portable_export_status | PARTIAL PASS (owner export analyzed; two defects fixed; hosted re-export pending) |
| failure_recovery_status | NOT RUN |
| privacy_compliance_status | FAIL (privacy URL is not an OpsTwin policy; fix prepared) |
| reviewer_experience_status | PARTIAL PASS (quick start rewritten; untimed; link missing) |
| ce1_design_handoff_status | PASS (7 hosted screenshots, 14 findings; dark mode, CSV and error states not captured) |
| competition_release_readiness_status | BLOCKED |
| overall_status | PARTIAL PASS (engineering handoff ready; release blocked on owner actions) |

## 10. Owner actions, in order

1. Decide the source-package size gate (section 8); `master` CI is red until then. Review and merge the CE-0 PR.
2. `forge login`, deploy development, then production (same app, scopes and secret).
3. Distribution: privacy URL → `PRIVACY.md` on GitHub; support → GitHub issues; tick Jira; copy the installation link into `REVIEWER.md` and Devpost.
4. Decide on CSV processing-time semantics (option a or b in section 5).
5. Run [LIVE_ACCEPTANCE.md](LIVE_ACCEPTANCE.md) once, including a free second site with JSM, and return the exports and screenshots.

## 11. Rollback

- Code: `git checkout checkpoint/ce0-start` (or revert the CE-0 merge).
- Forge: if the new production version misbehaves, redeploy from `33d8cb5` (`git checkout 33d8cb5 && forge deploy -e production`). The app ID, scopes, remote and HMAC secret are unchanged by CE-0, so no reinstall is needed.
- Remote: CE-0 does not change backend code. Vercel `dpl_BmvJ14bDoW2DFLD3iurBtj9zNouc` stays valid; a master merge redeploys an identical API.
