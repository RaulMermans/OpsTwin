# Supported data sources (Forge lab)

Canonical product: **OpsTwin for Jira**. Standalone Scenario Lab is a Core demonstration, not this BYOD path.

| Source | Format | Limit | Model class | Not supported |
|---|---|---|---|---|
| Jira project | Read-only `asUser()` ingest | 40 cases; 30/60/90 day windows | Observed source, exploratory unless holdout passes | Descriptions, comments, attachments; status residence as processing time; assignee counts as FTE |
| CSV event log | UTF-8 CSV, RFC 4180 | 400 rows, 128 KiB | Same after local mapping and consent | Excel; case-level summaries; aggregate KPI tables; invented topology |
| Manual | Guided/Advanced controls | User-declared period | User-defined exploratory | — |
| Synthetic | Server fixture `cg5-hybrid-support` | Fixture | Synthetic demonstration | Substitution when another source fails |

CSV mapping targets: `case_id`, `activity`, `timestamp`, optional recorded-work times. Request type, priority, emails, comments, and unmapped columns are excluded. Timestamps must be valid UTC calendar values.

Fixtures for reviewers: `docs/product-experience/fixtures/px21-fast-handling.csv`, `px21-slow-handling.csv`.

Recorded-work times set processing times **only when you confirm** that they are complete, active handling time for the stage they were logged in (ADR-031). Without that confirmation, or for any stage with fewer than 8 complete, attributed, non-overlapping episodes in the calibration window, the processing time stays the analyst assumption you approve. Status residence is never used. Jira worklogs are not used for estimation. The assumption review shows, per stage, whether recorded work was used and why not. CE-1 local evidence: two controlled 20-case fixtures (`ce1-fast-recorded-work.csv`, `ce1-slow-recorded-work.csv`) with identical arrivals estimate triage 6.4 vs 38.1 min and resolution 15.5 vs 93.0 min (baseline mean cycle 21.9 vs 134.1 min at 20×5). See `docs/adrs/ADR-031-csv-recorded-work-processing-time.md`.
