# UX audit — existing product (PX-0)

Evidence types are labeled. Heuristic comments are not user tests.

- **Live:** observed 2026-12-07 on `https://ops-twin.vercel.app` and native Jira lab (signed in as the owner account; Custom UI iframe not keyboard-addressable from this browser tool).
- **Code:** `apps/web/app/`, `apps/atlassian-forge/static/transformation-lab/src/`.
- **Prior record:** `docs/USABILITY_FINDINGS.md` (Sprint 12/12.1); no human participants then either.

Screenshots: `docs/product-experience/evidence/`.

## Two products, two mental models

| | Standalone Scenario Lab | Jira Transformation Lab |
|---|---|---|
| Entry | Fictional 100-ticket support story | Project-connected lab; default source `synthetic` |
| Navigation | Long page + Guided/Advanced + evidence tabs | Six sections: Overview → Data → Baseline → Lab → Results → Decision |
| Topology | Incoming → triage → L1/L2 → quality → rework | Incoming → triage → resolution (hybrid needs completion route) |
| Interventions | Staffing / triage / demand / quality | Human expansion, AI-assisted, hybrid (`cg5.v1`) |
| Economics | Cost fields on the same page; not CG-7 signed evidence | Signed experiment token; ROI withheld without period basis |
| Personalization | None beyond Guided/Advanced | None |

A first-time user of the public URL never sees Jira ingest, hybrid automation, or signed investment analysis. A Jira reviewer never sees the standalone Guided copy or process map.

## Task-based findings

### Task A — Understand the product (live)

**Standalone landing.** Headline: “Customers are waiting too long… Test two possible fixes.” Tagline “Simulate before you automate” is not on the landing page. Comprehension of *a fictional comparison tool* is fast. Comprehension of *bring-your-own Jira operation / AI investment lab* is not.

**Jira Overview.** Title “AI Transformation Lab” plus six status cards (`synthetic`, “Not constructed”). Purpose is closer to the north star, but “AI Transformation Lab” implies AI is the product, not one alternative.

| Field | Value |
|---|---|
| Screen | Landing / Overview |
| Observed | Two disconnected product stories |
| Expected | One job: understand *this* operation, then compare alternatives |
| Severity | High |
| Why | Reviewers and operators meet different products |
| Correction | Shared objective-first entry; source-specific evidence labels |
| Source | `apps/web/app/page.tsx`, `App.jsx` overview |
| Evidence | Live |

### Task B — Evaluate AI adoption (live + code)

Standalone default scenarios are “Add one Level 1 agent” and “Faster triage”. AI is absent.

Jira lab includes AI-assisted and hybrid only after a constructed baseline and Transformation Lab checkboxes. Suggested experiments are not goal-specific.

| Severity | High |
|---|---|
| Correction | Objective `evaluate_ai_investment` suggests catalog interventions already in `selectedAlternatives()`; do not auto-run |

### Task C — Configure an operation (live + code)

Standalone: eight numeric baseline fields always visible (arrival interval, not monthly demand). Jira manual: `expectedVolume`, days, hours, capacities, means, routing, SLA (`defaultManualSpec`). Jira Jira/CSV: mapping + assumption tables with technical IDs (`arrival.mean_interarrival_time`).

| Severity | High for first-time; Medium for specialists |
|---|---|
| Correction | Guided: monthly demand, headcount, typical minutes, % specialist. Advanced: current contracts |

### Task D — Correct an assumption (code + live Jira)

Jira has explicit approval checkboxes and CG-8 `afterSourceModeChange` isolation. Mapping review does not equal assumption approval (preserved). Standalone “Review or edit assumptions” exposes the same numbers as the form; provenance states (observed / estimated / user-defined) are not first-class in the UI.

Changing a standalone field invalidates results (`invalidateEvidence`). Financial-only vs operational invalidation is clearer in Jira (`afterFinancialChange`).

| Severity | Medium |
|---|---|
| Correction | Unified parameter row: value, unit, origin, period, approval, restore-to-evidence |

### Task E — Interpret uncertainty (live)

Default standalone 50 matched tests on the 100-ticket example:

- Add one Level 1 agent: +0.52 min, 24/50 better, CI −2.23 to 3.27, **inconclusive**
- Faster triage: −0.73 min, 24/50 better, CI −3.78 to 2.32, **inconclusive**

The summary still leads with “Faster triage reduced average time… more on average” then says the evidence is inconclusive. That is mixed messaging.

| Severity | Critical |
|---|---|
| Correction | Principal finding must be the classification (`inconclusive`), not the point estimate. See `insights.js` which already has `uncertain-improvement` |
| Evidence | Live screenshot `standalone-guided-result.png` |

### Task F — Evaluate an investment (live + code)

Standalone Costs: agent-minute rates, blank ≠ zero (good). No ROI/payback, no fixed-workload vs recurring-period language from CG-7.

Jira Decision panel: evaluation basis, FTE-month cost, AI subscription, implementation, realization, break-even explorer. Dense form before the decision story.

| Severity | High |
|---|---|
| Correction | Investment Decision space with cash vs released-hours glossary first; reuse `DecisionPanel` contracts |

### Task G — Make a decision (code)

`insights.js` and `decisionBriefText` produce analytical language. There is no user-selected decision distinct from “strongest modeled” / “financially attractive”. ADR-013 (ranking without recommendations) is honored in Core; Jira still reads as a brief that can be mistaken for the user’s choice.

| Severity | High |
|---|---|
| Correction | Decision Workspace contract (`under_review` / `no_intervention` / `investigate` / user pick) |

## Friction log (severity-ordered)

| ID | Screen | Observed | Expected | Sev | Live/code |
|---|---|---|---|---|---|
| F1 | Standalone result | Point-estimate ranking before inconclusive | Classification first | Critical | Live |
| F2 | Public vs Jira | Split product | One workspace story, two hosts | High | Live |
| F3 | Jira Overview | Default source `synthetic`; four source cards | Explicit “this is not your data” until chosen | High | Live |
| F4 | Jira nav | No readiness on tabs; Continue jumps to baseline | Dependency cues without a wizard lock | High | Live |
| F5 | Jira Baseline | Technical assumption IDs, many fields | Guided business inputs | High | Code |
| F6 | Standalone economics | Different contract than Jira CG-7 | Do not imply they are the same | High | Live+code |
| F7 | Jira iframe | Host chrome; Custom UI not in a11y tree | Keyboard + SR access to lab | High | Live |
| F8 | Terminology | Lab / baseline / fixture / hybridCompatible | Plain language + Advanced | Medium | Both |
| F9 | Loading | “Running comparison…” good; Jira remote timeout opaque | Named phases | Medium | Live |
| F10 | Responsive | Evidence tablist overflows horizontally | Scroll + skip | Medium | Live |
| F11 | Theme | Jira CSS copies ADS colors; `view.theme.enable()` absent | Opt-in host theme | Medium | Code |
| F12 | Default example | Inconclusive demo undermines trust | Congested reference (research 800/80×8) as recorded demo | High | Live vs `research/codegeist/findings.md` |

## What already works (do not discard)

- Honest empty-import copy (“synthetic numbers are not substituted”).
- CG-8 source-switch discard + `sourceEpoch`.
- Mapping ≠ assumption approval.
- ROI withheld without period basis; zeros not used as ROI.
- Guided/Advanced toggle on standalone without resetting the form.
- Evidence tabs after a run (Result / Process / Uncertainty / …).
- `operationalInsights` uncertainty and downstream-queue language.
- Plain-language dictionary (`docs/PLAIN_LANGUAGE_STANDARD.md`).
