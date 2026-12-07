# PX-2.1 completion report

Canonical SHA `33d8cb5`. Marketplace and Devpost remain unsubmitted.

## Starting and final Git state

- Independently observed `origin/master`: `0c81cf694c6e49e8879194ea4eb0c7221cb67ff5` (PR #21).
- Recoverable checkpoint: `checkpoint/px2-complete` (tracks that SHA).
- CG-8 fallback: `checkpoint/px0-start` (`5a7ef4e`).
- PX-1 fallback: `checkpoint/px1-complete` (`f9b3a33`).
- Work branch: `feat/px2.1-real-data-experience` (uncommitted implementation on top of `0c81cf6`).
- App identity unchanged: `ari:cloud:ecosystem::app/73670daa-a329-4491-8a96-89bf239b203b`. Remote still `https://ops-twin.vercel.app`. HMAC not rotated.

## Supported data-source matrix

| Source | Role | Model class | Notes |
|---|---|---|---|
| Jira | Connect current authenticated project | Observed source, exploratory unless holdout passes | Read-only `asUser()`, 40-case limit, no descriptions/comments/attachments |
| CSV file | Upload event log | Observed source after mapping, exploratory unless holdout passes | Local parse, mapping, consent, minimized payload |
| Manual | Build operation | User-defined exploratory | Demand, period, staffing, handling times, routing, SLA |
| Synthetic | Demonstration fixture | Synthetic | Not substituted when user data fails |

Standalone Scenario Lab remains a Core demonstration, not full BYOD.

## File formats and limits

- Supported: UTF-8 CSV (comma or semicolon), RFC 4180 quoting. Filename extensions are not trusted.
- Rejected: empty files, >128 KiB, >400 data rows, workbooks (`PK` zip/xlsx), binary, invalid UTF-8, missing required mappings.
- Data shapes: event logs with multiple events per case are supported. One-row-per-case summaries and aggregate KPI tables are refused; users are directed to manual modeling. Histories are not manufactured from totals.
- Excel / `.xlsx`: **DEFERRED** to PX-3. No nonfunctional Excel control is shown.

## Column and activity mapping

Deterministic aliases (editable): Ticket ID / Issue ID → case_id; Activity → activity; Event time / Fecha → timestamp; Tiempo trabajado → recorded work duration.

Mapped optional fields that the backend actually uses: `work_duration_minutes`, `work_started_at`, `work_ended_at`, `request_type`, `priority`. Template columns `processing_stage` and `outcome` are not claimed as calibration inputs.

Conflicting mappings are rejected. Unknown source activities must be mapped onto the existing catalog; unmapped labels are not invented as topology.

## Data minimization

Browser: parse locally → map → confirm → transmit only mapped supported columns with pseudonymous `C0001`… case IDs (same-case events stay together).

Forge resolver: `minimizeCsvText` before `invokeRemote`. Backend parse keeps `ALLOWED_COLUMNS` only.

Not transmitted after a correct confirm: emails, comments, customer columns, unmapped headers. Residual risk (re-identification via timestamps in a small project) is disclosed. Browser is not a security boundary. Retention is request-scoped plus existing logs; complete deletion is not claimed.

## Transmitted-payload verification (local)

Fixtures `docs/product-experience/fixtures/px21-fast-handling.csv` and `px21-slow-handling.csv`:

- Fast excluded `email|comment`; transmitted `case_id,activity,timestamp`; no `example.com`.
- Slow excluded `customer_email`; transmitted duration; no `example.com`.
- Snapshots: fast fingerprint `ee65fb1c…df2c437` (3 cases / 9 events / 0 work intervals); slow `c1399162…d14e7e8e` (2 cases / 8 events / 4 work intervals). Distinct.

Live network capture of a hosted Forge invoke: **NOT RUN**.

## Jira coverage

Limit remains 40. UI now states retrieved count, window completeness / truncated reason, changelog/worklog/SLA enrichment, and that a truncated sample is not a monthly census. Limit not increased (async ingest would be required for a measured raise).

## Uploaded-data experiments

Local mapping + snapshot construction: **PASS** (two fixtures, distinct fingerprints). Hosted CSV picker → baseline → transform → economics → decision → export: **NOT RUN**.

## Source isolation / lifecycle (local)

`afterSourceModeChange` still drops snapshot, mapping, approvals, experiment, economics. CSV draft and `csvText` clear on source switch. `invalidateRequest` stops first-run `running` without evidence; financial edits cancel in-flight economics; sensitivity follows operational invalidation; failed Jira reimport drops the current snapshot and outdates the constructed baseline; CSV replace/mapping bumps `sourceEpoch`. Live same-session Jira→CSV→manual→synthetic→Jira: **NOT RUN**.

## Screenshots / usability / live

Hosted Jira screenshots: **NOT RUN**. Participants: **NOT RUN**. Forge development/production not upgraded this sprint.

## Regression

`pnpm verify` exit 0. `pnpm verify:forge` 125 tests + Custom UI production build.

## Remaining owner actions

1. Review and commit/push `feat/px2.1-real-data-experience`.
2. Deploy matching backend if the CSV column filter must be live before Forge (resolver already strips; API strip is defense in depth).
3. Authorize Forge development deploy and OPS upgrade; record installed revision.
4. Execute live journeys A–H (I skipped: Excel deferred).
5. Owner: Distribution = Sharing, copy install link, record YouTube, paste Devpost. Marketplace not filed.

## Rollback

`git checkout checkpoint/px2-complete` then redeploy that Forge bundle. HMAC/app id unchanged.

## Status board

| Gate | Status |
|---|---|
| csv_file_upload_status | PARTIAL PASS (UI + tests; live picker NOT RUN) |
| csv_preview_status | PARTIAL PASS |
| column_mapping_status | PARTIAL PASS |
| activity_mapping_status | PARTIAL PASS |
| data_minimization_status | PARTIAL PASS (local payload proof; live invoke NOT RUN) |
| import_consent_status | PARTIAL PASS |
| data_quality_status | PARTIAL PASS |
| jira_connection_status | PARTIAL PASS (existing path; coverage copy added; live NOT RUN) |
| jira_coverage_status | PARTIAL PASS (40-case limit explained; not raised) |
| manual_model_status | PASS (preserved; not rewritten) |
| excel_import_status | DEFERRED |
| user_data_simulation_status | PARTIAL PASS (local snapshots; hosted experiment NOT RUN) |
| user_data_economics_status | NOT RUN |
| evidence_binding_status | PASS (existing identities; CSV fingerprint distinctness local) |
| source_isolation_status | PARTIAL PASS (helpers + CSV draft clear; live session NOT RUN) |
| request_lifecycle_status | PASS (local tests) |
| live_acceptance_status | NOT RUN |
| user_validation_status | NOT RUN |
| release_traceability_status | PASS (`33d8cb5`) |
| forge_production_status | PASS (2.0.0 installed on OPS) |
| reviewer_access_status | PARTIAL PASS (no Sharing link until owner console) |
| competition_readiness_status | PARTIAL PASS (package ready; Devpost/YouTube not submitted) |
| overall_status | PARTIAL PASS |
