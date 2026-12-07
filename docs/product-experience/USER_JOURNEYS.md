# User hypotheses and jobs to be done

Personas below are **research hypotheses**, not validated customers.

## Personas

| ID | Role | Knows | Needs | Risk if the UI fails |
|---|---|---|---|---|
| A | Operations manager | Queues, staffing, SLAs | Actionable constraint + staffing options | Treats status dwell as processing time |
| B | AI transformation leader | Portfolio of initiatives | Defensible case; AI not predetermined | Ships AI because the product is named “AI Lab” |
| C | Business / finance analyst | Unit costs, ROI hygiene | Period basis, realization, withheld ROI | Treats released hours as cash |
| D | OR specialist | DES, CIs, seeds | Full contracts, provenance, execution | Oversimplification hides identifiability failures |

## Jobs

### J1 — Hire or automate?

- **Trigger:** Leadership asks for an AI business case, or a hiring freeze.
- **Objective:** Compare human expansion, AI-assisted processing, and hybrid where compatible.
- **Evidence:** Constructed baseline + `cg5.v1` alternatives + signed economics.
- **Required:** Demand, capacities, processing means, routing, costs, realization, evaluation basis.
- **Constraints:** Hybrid needs triage completion route; exploratory unless holdout passes.
- **Outcome:** User-owned decision, not an auto-winner.
- **Friction today:** AI absent on standalone; Jira buries alternatives behind construct.
- **Default UX:** Objective `evaluate_ai_investment` → suggested catalog experiments (editable).

### J2 — Find the constraint

- **Trigger:** Cycle time is high.
- **Objective:** Stage wait + utilization with wait (never utilization alone).
- **Evidence:** Stage metrics in experiment evidence; `insights.js` downstream-queue.
- **Friction:** Standalone default is inconclusive; Jira results are tables.
- **Default:** Operational Intelligence Level 1–3 using existing stage metrics.

### J3 — Demand growth vs capacity

- **Trigger:** Volume forecast or seasonal spike.
- **Objective:** Supported demand overrides / arrival assumption, not silent annualization.
- **Evidence:** Manual volume, Jira window, or scenario demand type on standalone.
- **Constraint:** Fixed-workload experiments must not become annual ROI.
- **Default:** Objective `prepare_for_demand`.

### J4 — Challenge assumptions before spend

- **Trigger:** Someone presents a model as fact.
- **Objective:** Inspect origin, reject, override, restore evidence.
- **Evidence:** Assumption set + snapshot fingerprint.
- **Friction:** Technical IDs; mapping confused with approval.
- **Default:** Assumption review as a first-class space, not a checkbox footnote.

### J5 — Prepare a transformation proposal

- **Trigger:** Steerco / Codegeist demo / internal review.
- **Objective:** Brief that separates operational ranking, financial ranking, and user choice.
- **Evidence:** Decision brief text already exists; user rationale does not.
- **Default:** Decision Workspace + existing export paths only.

### J6 — Operate without evaluating AI

Always available. Objectives include service, cost, staffing, custom. AI checkboxes stay off unless the user includes them.

## Journey map (target)

Objective → Source → My Operation (process + provenance) → optional Advanced inspect → Transformation Lab (diff of changes) → run → Operational Intelligence → Investment Decision (if costs supplied) → Decision Workspace.

Experts may enter at Lab or Intelligence. Readiness chips communicate blockers; they do not hard-lock navigation.
