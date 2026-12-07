# Information architecture

Five spaces. Not a mandatory wizard. Nielsen: interdependent assumption/result loops belong on a workspace, not a five-step checkout.

## Spaces

### 1. My Operation

Source, quality, process strip (supported topology only), demand, resources, processing, routing, assumptions, provenance, readiness.

Source journeys:

| Source | Evidence semantics | Must say |
|---|---|---|
| Jira | Authorized snapshot; exploratory unless validation passes | Status residence ≠ processing; assignees ≠ FTE |
| CSV | Event log; same Core family | Template completeness; not historically validated by upload |
| Manual | User-defined exploratory | Not observed history |
| Synthetic | Server fixture | Not the user’s operation |

### 2. Transformation Lab

Approved (or explicitly exploratory) baseline; alternatives: extra staff, AI-assisted, hybrid, other catalog parameters. Diff of changed vs unchanged. Suggested experiments from preferences. Advanced: itemCount, runCount, seed, coverage, stage.

### 3. Operational Intelligence

Level 1 principal finding (classification-first) → comparison table → stage explanation → uncertainty → technical evidence.

### 4. Investment Decision

CG-7/CG-6 contracts only. Cash vs released hours. ROI/payback withheld copy. Break-even Explorer: parameter, range, reuse of ops evidence.

### 5. Decision Workspace

Objective, constraints, strongest operational, financially attractive, user selection, rationale, limitations, existing exports.

## Navigation

Standalone: top spaces + Guided/Advanced. Jira: same five labels replacing current six, plus host project chrome.

Readiness: `blocked` / `ready` / `stale` / `failed` / `complete` on each space. Clicking a blocked space explains the blocker; it does not silently construct.

## Mapping from today

| Today | Target |
|---|---|
| Overview + Operational Data + Baseline | My Operation |
| Transformation Lab | Transformation Lab |
| Results & Evidence | Operational Intelligence |
| Investment Decision | Investment Decision |
| (missing) | Decision Workspace |
| Standalone long page | Same five spaces; Guided collapses 3–5 until a run exists |
