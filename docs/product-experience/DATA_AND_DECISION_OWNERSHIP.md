# Data, assumption, and decision ownership

## Artifact lifecycle (session architecture)

| Artifact | Owner | Storage now | Auth | Edit | Provenance | Export now | Delete now | Sensitivity |
|---|---|---|---|---|---|---|---|---|
| Jira snapshot | User / tenant | Server for request; UI session | FIT + asUser + project | Mapping only | Fingerprint, window | Minimized payload only | Session clear; logs may remain | Operational metadata |
| CSV / manual spec | User | Browser session + minimized request body | FIT on remote | Yes | Origin labels | User’s file stays local; remote sees case/activity/timestamp/work times only | Session clear; server logs may remain | Mapped identifiers after consent; request type/priority excluded |
| Synthetic fixture | Product | Server fixture | FIT | Lab assumptions checkbox | `synthetic_demonstration` | Research package | N/A | Non-personal |
| Approved assumptions | User | Session + bound in construct | — | Yes; restore evidence | assumption set | In model identity | Revert | Assumptions |
| Experiment evidence | User + server signature | Session; signed token for finance | FIT | No (rerun) | experiment id, seed | Existing lab exports | Discard on source change | Metrics |
| Economics | User assumptions + signed ops | Session | Signed evidence required | Financial fields | evaluation id | Brief text | Recalc | Financial |
| User decision | User | Session only (PX-0/1) | — | Yes | fingerprints | Brief if exported | Clear | Opinion |
| Preferences | User | Session | — | Yes | version | No | Clear | Non-sensitive |

**Honest deletion:** ending a session does not erase server logs, FIT traces, Vercel logs, or Atlassian audit. Do not claim complete erasure.

## Assumption states

`observed` | `estimated` | `user_defined` | `user_approved_assumption` | `unknown`

Insufficient evidence must not render as observed. Missing mandatory parameters block construct (`assumptions_required`). Mapping review ≠ approval.

Layers (do not overwrite):

`original evidence` → `estimated parameter` → `user-approved baseline` → `experimental override`

## Decision contract (`px.decision.v1`)

```json
{
  "objective": "improve_service_performance",
  "baselineFingerprint": null,
  "experimentId": null,
  "economicEvaluationId": null,
  "selectedAlternativeId": null,
  "decisionState": "under_review",
  "userRationale": "",
  "acknowledgedLimitations": []
}
```

`decisionState` (user record): `under_review` | `selected` | `investigate_further` | `no_intervention_justified` | `no_decision_yet` | `pilot`.

Lifecycle presentation: `undecided` | `under_review` | `recorded` | `requires_review`.

Three distinct concepts: strongest operational alternative, financially attractive alternative, user selection. Ranked net benefit is not attractiveness. Attractive requires positive net benefit and `economically_attractive_under_current_assumptions`.

Stale when baseline fingerprint, experiment id, or economic evaluation id is missing or changed, or when the constructed baseline is outdated.

No persistent decision store until PX-3. No credentials in exports.

## Guided parameter mapping (no silent conversion)

| Guided control | Unit | Engine parameter | Notes |
|---|---|---|---|
| Requests per month | count / declared period | Manual `expectedVolume` + `observationDays` or arrival mean via existing helpers | Period must be explicit |
| People on incoming/triage | integer servers | `triageCapacity` / L1 | Not Jira assignees |
| People on resolution | integer servers | `resolutionCapacity` / L2 | |
| Typical activity minutes | minutes | processing mean | Not status residence |
| % needing specialist | probability 0–1 | `triageToResolutionProbability` | Guided % ↔ probability only with labeled conversion |
| SLA target | minutes | `slaMinutes` | |
| Extra people | integer | `extraTriageCapacity` / `extraResolutionCapacity` | Catalog |
| AI coverage / reduction | catalog fractions | transform coverage, processingReduction | No values outside catalog |
| Monthly staff cost | currency / FTE-month | `monthlyStaffCostPerFte` | |
| AI subscription / implementation | currency | existing keys | |
| Evaluation basis | enum | `fixed_workload` \| `recurring_period` | ROI withheld if invalid |

Standalone Scenario Lab uses a **different** topology (quality, rework). Do not pretend Guided Jira controls map onto that model. PX-1 Jira path is the Codegeist surface; standalone remains the Core support template unless a later sprint unifies models (engine change: deferred).
