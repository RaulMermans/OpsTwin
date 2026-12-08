# OpsTwin for Jira — reviewer quick start

Target: understand OpsTwin and see a first experiment about three minutes after installing. This is a usability target and has not been measured yet.

You do **not** need the Forge CLI, this repository, a local environment, API keys, or access to the owner's site.

## 1. Install (about 1 minute)

**Installation link:** _pending — the owner pastes the link exactly as shown in Developer console → Distribution after ticking Jira._

You need:

- An Atlassian Cloud site where you are a **site admin**.
- **Jira Service Management** on that site (the free plan is fine), with any service project. An empty project works. The app also adds a project page to Jira software projects.

Steps:

1. Open the link, choose your site, and accept. The app requests two read-only scopes, `read:jira-work` and `read:servicedesk-request`, and calls one external remote, `ops-twin.vercel.app`.
2. Open your service project → **Queues** → **Apps** → **OpsTwin for Jira**. In a Jira software project, look in the project sidebar → Apps.

## 2. First experiment (about 2 minutes)

1. **My Operation:** pick the objective _Evaluate AI investment_, then pick _Explore a synthetic demonstration_.
2. Open **Operation & model**. Tick _I explicitly accept laboratory assumptions_. These are the only assumptions to approve for the demo. Click **Construct baseline**. Expected model fingerprint: `5fd67b9a…eb243`.
3. **Transformation Lab:** keep human expansion (+1/+1), AI-assisted triage (50% coverage, 40% faster), and hybrid (25% auto-complete) ticked, then **Run multi-scenario experiment**. The default 20 items × 5 paired runs takes a few seconds.
4. **Intelligence:** mean cycle time is 17.6 min for the current operation and for human expansion, 16.7 for AI-assisted and 14.1 for hybrid.
   - Extra staff changes nothing because nothing is queueing.
   - The AI-assisted interval (−2.0 to +0.2 min) crosses zero, so it is inconclusive.
   - Hybrid is faster in all 5 paired runs (−6.2 to −0.7 min).
5. **Investment:** click **Evaluate investment**. With a fixed workload, no released hours become cash. The AI options cost 12,000 EUR to implement, so no option is financially attractive. ROI and payback are withheld when no period basis exists. A faster operation is not automatically a good investment.
6. **Decision:** choose any option, including keeping the current operation, and write your reason. Selecting an option records it against the current evidence. Then **Download portable analysis (JSON)** to get `opstwin-analysis.json`. OpsTwin never picks for you.

What this shows: a modeled improvement in operations and a financially attractive investment are separate questions, and OpsTwin keeps them separate.

## 3. Optional: your own data

- **Upload operational data:** a CSV event log with case, activity and timestamp columns. Try `docs/product-experience/fixtures/px21-slow-handling.csv`; its Spanish column names map automatically. Emails and comments are excluded before anything leaves your browser.
  - The model takes the **arrival rate** from the CSV. Staffing comes from values you enter and approve. Handling times come from your approved values unless you confirm that the file's recorded work is complete, active handling time; then stages with at least 8 valid episodes are estimated from it (try `docs/product-experience/fixtures/ce1-slow-recorded-work.csv`).
- **Build your operation manually:** for a congested example, enter 800 requests in 30 days, 1 + 1 staff, 12 / 40 minutes and 90% routing.
- **Connect your Jira project:** reads up to 40 issues. Status time is not treated as work time, and assignee counts are not treated as staffing.

Guided and Advanced show the same analysis. Switching does not reset anything.

## Troubleshooting

| Symptom | Meaning |
|---|---|
| Lab or Decision shows **BLOCKED** | Construct a baseline first. |
| "Approved assumptions required" | Tick the approval box for the active source, then reconstruct. |
| Results say **Outdated** | An input changed. Reconstruct or rerun; old results are never reused silently. |
| Decision says **requires review** | Evidence changed after you recorded it. Select your option again to bind it to the current evidence. |
| Hybrid is missing | That baseline has no existing triage-to-completion route. |
| Refreshing the page loses everything | Expected: analysis is session-only. |

## Known limits

Results are exploratory. Synthetic, CSV and manual models are not historically validated. The app models scenarios and does not change Jira. Excel is not supported. Privacy: [PRIVACY.md](PRIVACY.md).

## Release identities (owner record)

| Item | Value |
|---|---|
| App | `ari:cloud:ecosystem::app/73670daa-a329-4491-8a96-89bf239b203b` |
| Remote | <https://ops-twin.vercel.app> |
| Forge production | 2.0.0 (7 Dec, from `33d8cb5`). CE-0 fixes are not deployed yet; see `docs/competitive-excellence/CE-0_REPORT.md` |
| Scopes | `read:jira-work`, `read:servicedesk-request` |
