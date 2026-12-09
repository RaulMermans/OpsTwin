# Codegeist 2026 — Devpost paste draft

**Status:** copy ready; submission blocked by independent installation of the Sharing URL, Distribution privacy/support URLs, public YouTube upload, and owner Devpost submit. Hosted synthetic and congested-manual journeys passed on Forge development 3.17.0; production 2.1.0 is deployed. **Category:** Apps for Business Teams. **Bonus prizes:** none claimed. **Deadline:** 22 December 2026, 12:00 pm PST. [Official rules](https://codegeist2026.devpost.com/rules). Official video limit: under five minutes.

## Form fields

**Project name:** OpsTwin for Jira
**Tagline:** Simulate before you automate.
**Short description:** OpsTwin helps service teams compare staffing, AI assistance and hybrid automation in an explicit operational model, then examine the financial case before a person decides.
**Repository:** https://github.com/RaulMermans/OpsTwin
**Product URL:** https://ops-twin.vercel.app
**Installation URL:** [exact owner Sharing URL pending]
**Public video URL:** [pending hosted footage, final render and owner upload]
**Setup instructions:** docs/codegeist/REVIEWER.md
**Built with:** Atlassian Forge Custom UI, Jira/JSM read-only APIs, Forge Remote, FastAPI, SimPy, Pydantic, Next.js and Vercel.

## Inspiration

What if AI isn't the answer? Service teams face pressure to automate, yet a faster task may leave the main queue untouched. Hiring can also add cost without shortening a journey when spare capacity already exists. Teams need a way to test an operating change against the complete service flow before committing resources.

## What it does

OpsTwin is operational transformation decision intelligence inside Jira. A user selects an objective and a source: an authorized Jira/JSM project, a mapped CSV event log, a manual operation, or a synthetic demonstration. They inspect evidence, confirm applicable active-work data and assumptions, and construct an exploratory model. The lab compares the current operation with supported staffing, AI-assisted and compatible hybrid alternatives using paired simulation runs. Intelligence presents cycle time, queues and uncertainty. Investment separates operational change from realizable cash under declared costs and period basis. The user selects an option, records a rationale and downloads the analysis. OpsTwin does not change live work.

## How we built it

The Forge app places Custom UI in Jira/JSM project surfaces and uses authorized, read-only project ingestion. Jira records are normalized into a canonical snapshot; CSV, manual and synthetic modes enter the same Core model family. Calibration keeps observed work separate from approved assumptions: status residence is never assumed to be active handling. The pre-existing discrete-event simulation engine runs paired alternatives through an external Forge Remote protected by Forge Invocation Tokens. Signed operational evidence binds the economic evaluation, and freshness checks bind a person's decision to the current experiment. The browser does not author financial evidence.

## Challenges

The difficult part was preserving what the evidence actually says. Sparse Jira history cannot establish processing time from status duration. A partially extracted dataset cannot become a complete snapshot. A source change must invalidate dependent models and decisions. Paired experiments need a shared identity, while fixed-workload and recurring-period finance require different bases. Released hours do not become payroll savings without a feasible realization mechanism. The UI had to make these limits visible while keeping the first useful path short.

## Accomplishments

In a controlled congested manual model, resolution carried the queue pressure. Across 80 items and eight paired replications, current mean cycle time was 733.9 minutes; adding one staff member at **each** stage was 138.4, hybrid automation 302.3, and AI-assisted triage 640.9. The AI paired interval crosses zero, so its improvement is inconclusive. In a separate spare-capacity model, adding staff left cycle time unchanged at 17.6 minutes. In controlled CSV fixtures with identical arrivals, explicitly confirmed active-work records changed triage and resolution estimates and the resulting modeled cycle time. These are exploratory or controlled results, not customer outcomes. The eight- and five-run intervals fall below the documented reliable sample-size threshold.

## What we learned

The effect of a proposed intervention depends on demand, routing, queues and capacity across the operation. Speeding triage may feed a constrained resolution stage. Hiring helps a different configuration and does nothing in a spare-capacity example. Even a modeled service improvement does not prove a good investment: recurring costs are illustrative, cash may be infeasible to realize, and ROI must be withheld when its period basis is absent.

## What's next

Independent installation, consented first-time user research, and holdout validation of calibration remain open. Future work could test decisions with real operators. These are plans, not implemented or validated outcomes.

## Competition-period disclosure

The standalone OpsTwin Core engine predates Codegeist. During the competition we built the isolated Forge app and remote integration, operational evidence and snapshot pipeline, calibration, Jira/CSV/manual/synthetic source modes, intervention adapters, signed operational evidence, economic overlay and native product experience. This submission does not claim that the entire engine was created during Codegeist.

## Forge requirement and limits

The Forge manifest declares Jira Service Management queue and Jira project pages. The app runs in Forge; simulation and economics run on an external remote authenticated through Forge Invocation Tokens. It is not a Runs on Atlassian submission. No Rovo, MCP, Teamwork Graph or Marketplace bonus eligibility is claimed. The exact Sharing link remains withheld until independent installation on a second authorized site succeeds. See CLAIM_REGISTER.md and PRIVACY.md.

## Release identity at CE-4

On 9 December, merged master was 3aab810375ce507ec8411327ed2b74bbc781855e; GitHub CI run 48121275323 succeeded; Vercel production alias pointed to READY deployment dpl_76ABu5poPc73qBvRzxPEhWHarVv8 for that SHA. Forge development 3.17.0 and production 2.1.0 were deployed on the existing app. Hosted synthetic and congested-manual journeys passed on development. Independent installation, YouTube publication and Devpost submit are not done.
