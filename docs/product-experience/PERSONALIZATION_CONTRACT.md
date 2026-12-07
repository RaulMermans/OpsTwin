# Personalization contract

Deterministic, user-controlled, session-local in PX-0/PX-1. No hidden profiling. No agents.

## Preference object (`px.preferences.v1`)

```json
{
  "version": "1.0",
  "objective": "evaluate_ai_investment",
  "decisionPriority": "balanced",
  "experienceLevel": "guided",
  "preferredMetrics": [],
  "constraints": {},
  "onboardingCompleted": false
}
```

Allowed `objective`: `improve_service_performance` | `reduce_operating_expenditure` | `prepare_for_demand` | `evaluate_ai_investment` | `optimize_staffing` | `custom`.

Allowed `decisionPriority`: `operational` | `financial` | `balanced`.

Allowed `experienceLevel`: `guided` | `advanced`.

Do not store operational records, tokens, or issue keys in this object.

Map onto existing React state (`App.jsx` / `workspace.tsx`). Do not persist org memory (PX-3).

## Must not change

Numerical computation, statistical evidence, model validity, provenance, security, display of unfavorable results, uncertainty disclosure.

Selecting AI Investment does **not** recommend AI.

PX-2 also maps objective to financial-field emphasis and suggested OFAT sensitivity parameter. Those are presentation/catalog defaults applied only when the user applies a suggestion (or reads emphasis labels). They must not change executed numbers by themselves.

## Behavior matrix (catalog only)

Every suggestion maps to existing `selectedAlternatives()` / scenario builders. No batch sweeps beyond current OFAT sensitivity.

| Objective | Suggested experiment (editable) | Primary metrics | Secondary | Decision emphasis |
|---|---|---|---|---|
| improve_service_performance | Human +1/+1 vs current | Cycle time, wait by stage | Utilization with wait | Operational ranking + uncertainty |
| reduce_operating_expenditure | Current vs cheapest compatible alternative | Modeled cost, net benefit | Cycle time | Financial; still show ops limits |
| prepare_for_demand | Same capacity under declared demand change | Cycle, completion, wait | Cost if period basis | Demand assumption provenance |
| evaluate_ai_investment | Human expansion vs AI-assisted vs hybrid if `hybridCompatible` | Cycle + P(improve) | Cost, break-even | All three decision concepts |
| optimize_staffing | Extra triage vs extra resolution vs both | Stage wait, cycle | FTE cost | Constraint targeting |
| custom | None until user picks | User `preferredMetrics` else cycle | — | Balanced |

Guided copy uses `docs/PLAIN_LANGUAGE_STANDARD.md`. Advanced uses contract identifiers.
