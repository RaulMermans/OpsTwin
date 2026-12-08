# CE-1 live acceptance — consolidated owner session

CE-1 changes the Custom UI and adds CSV recorded-work estimation (ADR-031) to the remote. The agent could not deploy or verify hosted behavior: `forge whoami` reports "Not logged in", and no browser profile is signed in to Atlassian. Every CE-1 screenshot in `evidence/ce1/` comes from a loopback design bench (`scripts/forge-preview-remote.py`) that runs the real remote routes in-process with the Forge Invocation Token check stubbed. Those screenshots are design evidence, not hosted evidence.

This session replaces the CE-0 session below for anything it covers. The CE-0 PR (#24) is already merged, so skip CE-0 step 1.

## 1. Deploy (owner)

1. Merge the CE-1 PR. Vercel redeploys the remote from `master`. Confirm the production deployment is green before continuing, because the Forge UI calls the new recorded-work path.
2. `forge login`, then from `apps/atlassian-forge`: `forge deploy -e development`. Record the version (expected 3.17.x or later).
3. Run sections 2–4 on the development install. Only after they pass: `forge deploy -e production` and record that version.

## 2. Distribution and privacy (owner, Developer console → Distribution)

- Privacy policy: `https://github.com/RaulMermans/OpsTwin/blob/master/docs/codegeist/PRIVACY.md`. The CE-1 revision narrows the deletion and retention statements and names the provider-controlled platform logs that OpsTwin cannot inspect or delete. Read it before publishing it in your name.
- Customer support: `https://github.com/RaulMermans/OpsTwin/issues`. Issues are public; the privacy notice tells users not to post operational data there.
- Installation link: the link supplied on 7 December was not recoverable from any source available to the agent. Copy the link exactly as the console displays it (with **Jira** ticked) and return it. Never edit or reconstruct its signature.

## 3. Hosted design acceptance (development install, OPS)

Capture app-area screenshots only, at a wide window (≥1400 px) and a narrow one (≈760 px), in light and dark Jira themes:

1. My Operation: question and source tiles; then the model view after synthetic construction. Pass: the arrival box shows "1 every 28.9 min" (synthetic), stage boxes say Intake and Specialist resolution, and no raw identifiers are visible in Guided mode.
2. Transformation Lab: three strategy panels with segmented controls and the "Before you run" table; Run experiment. Expected mean cycle times 17.610 / 17.610 / 16.707 / 14.139 min (displayed 17.6 / 17.6 / 16.7 / 14.1).
3. Intelligence: the principal finding and four alternative cards appear first. Pass: Human capacity = "No difference", AI-assisted = "Inconclusive", Hybrid automation = "Supported improvement"; the paired-difference chart shows Hybrid's interval left of "no change".
4. Investment: assumptions on top, verdict, pilot callout, grouped financial table with ROI and payback "Withheld" on the fixed-workload basis, cost-versus-speed scatter, break-even explorer.
5. Decision: three assessment cards, choose "Run a bounded pilot" with a rationale, export. Then change implementation cost and recalculate. Pass: the banner switches from "Current decision" to "Requires review".
6. Guided → Advanced → Guided: values, results and decision unchanged.

## 4. CSV recorded work (ADR-031)

Fixtures: `docs/product-experience/fixtures/ce1-fast-recorded-work.csv` and `ce1-slow-recorded-work.csv` (20 cases each; the slow file's recorded work is exactly 6× the fast file's).

| Step | Fast — expected | Slow — expected |
|---|---|---|
| Validate | 20 cases / 80 events | 20 cases / 80 events |
| Tick "Use recorded work…", approve, review mapping, construct | Intake 6.4 min, Specialist 15.5 min, both "Estimated from data", n = 14 | Intake 38.1 min, Specialist 93 min, n = 14 |
| Arrival | 23.1 h (both) | 23.1 h (both) |
| Run 20×5 (all alternatives) | current ≈ 21.9 min | current ≈ 134.1 min |
| Economics | evaluates; same operational experiment identity | same |

Then construct once with the recorded-work box unticked. Pass: both handling times show "Your assumption" with your entered values. Expected local model fingerprints: fast `92e694bf…`, slow `fca5f55b…`.

## 5. Failures

Upload a CSV with one bad timestamp. Pass: the Data step shows "OpsTwin could not use this file — Row N has an invalid UTC timestamp." and no synthetic fallback. Construct with approval unticked. Pass: construction is refused with a message.

## 6. Independent installation

Run CE-0 section A below with the new production version and the Sharing link from step 2.

## Return to the agent

Both Forge versions, the Vercel deployment ID, the Sharing link as displayed, the screenshots, the exports from sections 3.5, 4 fast and 4 slow, and any failing step with its message.

---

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
