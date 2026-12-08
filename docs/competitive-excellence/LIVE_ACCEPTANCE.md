# CE-0 live acceptance — one owner-operated session

The agent could not run hosted journeys. Forge CLI was not logged in, and no browser profile was signed in to Atlassian. The agent did not sign in as the owner. This page is the one session that closes the remaining hosted gates. The synthetic journey from 7 December is already recorded, so do not repeat it.

## Before the session (owner)

1. Merge the CE-0 PR. It fixes decision binding and export approval. Without it, step D2 fails by design.
2. Deploy: `forge login`, then from `apps/atlassian-forge`: `forge deploy -e development`, check D1–D3 on the development install, then `forge deploy -e production`. Production keeps the same app ID, scopes, remote and HMAC secret. No `forge install --upgrade` is needed unless the CLI asks for one. Record both version numbers.
3. Distribution console (Distribution → Edit):
   - Privacy policy: `https://github.com/RaulMermans/OpsTwin/blob/master/docs/codegeist/PRIVACY.md`. Read it first; it describes processing in your name.
   - Customer support contact: `https://github.com/RaulMermans/OpsTwin/issues`.
   - Installation link → tick **Jira** → Save. Copy the link exactly as shown.
4. Independent site: a second Atlassian Cloud site on the free plan where you are site admin, with **Jira Service Management** added and one empty service project. The app's queue page needs JSM. The `jira:projectPage` module also appears in Jira software projects.

Evidence to keep: browser screenshots of the app area only (no tabs, URL bar or avatar), plus each downloaded `opstwin-analysis.json`. Do not capture devtools request headers or tokens.

## A. Independent installation (release gate)

1. In a private window signed in as the second site's admin, open the Sharing link. Screenshot the consent screen (app name, the two read scopes, remote egress).
2. Install on the second site. Open the empty JSM project → Queues → Apps → **OpsTwin for Jira**. Screenshot the first screen.
3. Synthetic: pick the objective "Evaluate AI investment", choose **Explore a synthetic demonstration**, tick laboratory assumptions, construct. Expected fingerprint `5fd67b9a…eb243`. Run 20×5 with all alternatives. Expected mean cycle times 17.610 / 17.610 / 16.707 / 14.139 min. Evaluate economics, open Decision.
4. Record: time from opening the app to the first experiment result (the three-minute target), and any step where you hesitated.
5. Tenant isolation: on the second site choose **Connect your Jira project**. Expect zero cases or a clear empty-evidence message, never OPS records. Pass = no OPS issue keys, counts or fingerprints appear.

## B. CSV fixtures (both)

Fixtures: `docs/product-experience/fixtures/px21-fast-handling.csv`, then `px21-slow-handling.csv`. Pick the source **Upload operational data** and use the file picker.

| Step | Fast — expected | Slow — expected |
|---|---|---|
| Preview | 9 rows, 3 cases | 8 rows, 2 cases |
| Column mapping | auto: `ticket_id` / `activity` / `event_time` | auto: `Issue ID` / `Activity` / `Fecha` / `Tiempo trabajado` |
| Excluded | `email`, `comment` | `customer_email` |
| Snapshot fingerprint | `ee65fb1c…2c437` | `c1399162…e7e8e` |
| Arrival assumption proposed | ≈42.3 min | ≈720.0 min |
| Model fingerprint (default draft 2/3, 8/20 min, routing 1, approved) | `0b777f36…9275de` | `f7ec58e9…c72f425` |

Then: approve assumptions → construct → run 20×5 (human + AI) → economics → select an alternative (selection records it) and enter a rationale → export. Expected cycle times are near-identical across the two fixtures, because only arrival differs. This is the known limit recorded in the CE-0 report. It is not a pass/fail criterion.

Optional, for the slow fixture: enter its observed handling (triage ≈ 42 min, resolution ≈ 105 min) as assumptions, reconstruct, rerun. This shows that changed assumptions reach the model.

## C. Jira (OPS, owner site)

**Connect your Jira project** → 30 days → import. Record cases, events, window, coverage and truncation text. Review mapping, approve assumptions, construct (hybrid stays omitted), run 20×5, evaluate economics, record and export. Pass = a fingerprint and an experiment identity exist, and economics show the same `operationalExperimentIdentity`.

## D. Freshness, ownership, isolation (same session, after C)

1. Select an option, enter a rationale, and export immediately. Pass: `freshness.decision = "recorded"`, `decision.stale = false`, `baseline.assumptionsApprovedForConstructedModel = true`.
2. Change implementation cost → recalculate. Pass: the decision shows "requires review", the operational experiment identity is unchanged, and the economic identity changes.
3. Change triage staffing. Pass: the baseline is outdated, Run is blocked until reconstruction, and the decision requires review.
4. Guided → Advanced → Guided. Pass: fingerprint, values, results and decision are unchanged.
5. Select **Keep the current operation**, then **Investigate further**, each with your own rationale. Export one.
6. Switch sources in this order: Jira → CSV → Manual (800/30 d, 1+1, 12/40 min, p=0.9) → Synthetic → Jira. After each switch: no previous fingerprint, results or decision shown as current. Complete CSV economics after leaving Jira.

## E. Failures

Upload a CSV with a bad timestamp; clear a required mapping; map an activity as unsupported; construct with approval unticked; change staffing while an experiment is running. Pass = each shows a clear message, no synthetic fallback, no spinner stuck past about 60 s, and no late result restored.

## Return to the agent

Exports (A3, B fast, B slow, C, D1, D2), the screenshots above, both Forge versions, the Sharing link as displayed, and any step that failed with its message.
