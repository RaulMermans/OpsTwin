# OpsTwin for Jira — reviewer quick start

OpsTwin helps you compare operating changes before committing resources. Start with the synthetic demonstration; it needs no historical Jira data. The three-minute first-result target has not been measured.

**Release note (9 December):** Forge production **2.1.0** and development **3.17.0** were deployed from master `3aab810`. Hosted synthetic and congested-manual journeys passed on the development install. Independent installation of the Sharing URL has not been tested, so this document does not contain the install link. After that test succeeds, paste the exact console URL here without editing its signature.

You do **not** need the Forge CLI, this repository, a local environment, API keys, or access to the owner's site.

## 1. Install (about 1 minute)

**Installation link:** _withheld until independent installation on a second authorized site succeeds. Do not reconstruct its signature._

You need:

- An Atlassian Cloud site where you are a **site admin**.
- **Jira Service Management** on that site (the free plan is fine), with any service project. An empty project works. The app also adds a project page to Jira software projects.

Steps:

1. Open the link, choose your site, and accept. The app requests two read-only scopes, `read:jira-work` and `read:servicedesk-request`, and calls one external remote, `ops-twin.vercel.app`.
2. Open your service project → **Queues** → **Apps** → **OpsTwin for Jira**. In a Jira software project, look in the project sidebar → Apps.

## 2. First experiment (about 2 minutes)

1. **My Operation:** pick the objective _Evaluate AI investment_, then pick _Explore a synthetic demonstration_.
2. Open **Operation & model**. Review the process and tick _I explicitly accept laboratory assumptions_. Click **Construct baseline**. The baseline is exploratory.
3. **Transformation Lab:** keep human expansion (+1/+1), AI-assisted triage (50% coverage, 40% faster), and hybrid (25% auto-complete) ticked, then **Run multi-scenario experiment**. The default 20 items × 5 paired runs takes a few seconds.
4. **Intelligence:** mean cycle time is 17.6 min for the current operation and for human expansion, 16.7 for AI-assisted and 14.1 for hybrid.
   - Extra staff changes nothing because nothing is queueing.
   - The AI-assisted interval (−2.0 to +0.2 min) crosses zero, so it is inconclusive.
   - Hybrid is faster in all 5 paired runs (−6.2 to −0.7 min).
5. **Investment:** click **Evaluate investment**. In this fixed-workload illustration, released hours are not realized as cash. ROI and payback are withheld without a valid period basis. A faster operation is not automatically a good investment.
6. **Decision:** choose any option, including keeping the current operation, and write your reason. Selecting an option records it against the current evidence. Then **Download portable analysis (JSON)** to get `opstwin-analysis.json`. OpsTwin never picks for you.

What this shows: a modeled improvement in operations and a financially attractive investment are separate questions, and OpsTwin keeps them separate.

## 3. Optional: your own data

- **Upload operational data:** a CSV event log with case, activity and timestamp columns. Accessible copies of the controlled recorded-work fixtures are in `docs/codegeist/reviewer-fixtures/` (`ce1-fast-recorded-work.csv`, `ce1-slow-recorded-work.csv`). They are laboratory files, not customer data. Emails and comments are excluded before anything leaves your browser.
  - The model takes the **arrival rate** from the CSV. Staffing comes from values you enter and approve. Handling times come from your approved values unless you confirm that the file's recorded work is complete, active handling time; then stages with at least 8 valid episodes are estimated from it.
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
| Merged Core/remote source | `3aab810375ce507ec8411327ed2b74bbc781855e` (9 Dec) |
| Vercel production | `dpl_76ABu5poPc73qBvRzxPEhWHarVv8`, READY at that SHA |
| Forge development | 3.17.0 (9 Dec), install `b1bb872d-ce8d-4b4a-ba6b-d61fcd61b815` |
| Forge production | 2.1.0 (9 Dec), install `edb5513d-7bcd-4130-a790-c2356b2f0b4c` |
| Scopes | `read:jira-work`, `read:servicedesk-request` |
