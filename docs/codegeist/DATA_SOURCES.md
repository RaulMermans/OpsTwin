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

Recorded-work times are transmitted when mapped but **do not set processing times** in the current release: the CSV construction request sets `treatWorklogsAsProcessing: false`, and worklog estimation needs at least 8 complete episodes per stage. Processing times, capacity and routing are the analyst assumptions you approve. From a CSV, the model takes the arrival rate (proposed from case count over the observed window) and the snapshot identity. CE-0 local evidence: the two fixtures construct distinct models (`0b777f36…` vs `f7ec58e9…`) that differ only in arrival mean (42.3 vs 720.0 minutes). See `docs/competitive-excellence/CE-0_REPORT.md`.
