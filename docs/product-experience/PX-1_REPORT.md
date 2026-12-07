# PX-1 completion report

Owner-gated: no push, merge, or external deploy from this sprint.

## Surface

Jira Custom UI (`apps/atlassian-forge/static/transformation-lab`). Standalone was not rewritten; misleading inconclusive copy and product positioning were corrected.

## Implementation

| Requirement | Where |
|---|---|
| Hybrid C+A+B | Five spaces + Guided/Advanced toolbar + decision workspace |
| My Operation owns objective/source/assumptions | `operation` + panes `start` / `data` / `baseline` |
| Personalization | `defaultPreferences`, `suggestedTransformPatch`, `METRIC_ORDER` |
| Same state across modes | `experienceLevel` only; CSS hides Advanced controls |
| Ownership | Explicit source semantics, assumption chips, experimental-override banner, session decision record |
| 80×8 optional | Advanced “Use 80×8 research demonstration volume”; default remains 20×5 |
| Paired copy | `pairedImprovementCopy` / principal finding |
| Bound economics | `economicsBoundToExperiment` |
| Theming | `view.theme.enable()` + `--ds-*` fallbacks |
| PX-0 private | `prototypes/px-0/` unchanged; not published |

## Verification (this session)

- `pnpm verify:forge`: 109 tests, Custom UI production build (preview stub not bundled).
- `vitest` Guided copy + comparative interpretation: 13 passed.
- Local `FORGE_PREVIEW=1` Custom UI (`http://127.0.0.1:8767/`): Guided default; objective `evaluate_ai_investment` pressed and kept after Advanced toggle; Lab click while blocked announced “Construct a baseline… Clicking here does not construct one.”; Advanced revealed CG-1 details without resetting objective/source. Construct/transform not executed (preview invoke refuses remotes).
- Browser screenshots timed out in this session (no presented frame). Use the live a11y tree above as the click-through record.
- Hosted Jira Custom UI not upgraded. Owner must Forge-deploy this branch to see PX-1 on OPS.

## Remaining limitations

- Session-only preferences (PX-3 persistence deferred).
- Custom UI still inside a Forge iframe (host a11y tree).
- Actual user validation NOT RUN.
- 80×8 research numbers are not auto-loaded.
- Standalone topology is still the Core support template, not the Jira hybrid lab.

## PX-2 readiness

Classification-first findings and decision three-way split landed in PX-1. PX-2 can deepen glossary, break-even copy, and optional live heuristic with users. Do not block CG-8 Forge fallback on PX-2.
