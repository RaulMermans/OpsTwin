# PX-1 / PX-2 implementation roadmap

Deadline: Codegeist **22 Dec 2026 12:00 PT**. Internal freeze 18 Dec (existing roadmap). PX-1/PX-2 must not endanger Forge install, FIT remote, or last verified production.

Fallback: `checkpoint/px0-start` = `5a7ef4e` (CG-8). Production Custom UI is PX-1 on the CG-8 contracts. Fallback remains `checkpoint/px0-start`. Do not push/merge/deploy without owner authorization.

## Classification legend

`reuse` | `presentation` | `state` | `contract` (avoid) | `engine` (defer) | `infra` (defer)

## PX-1 — Personalized & progressive workspace

**Surface:** Jira Custom UI first (competition). Standalone only if time remains.

| Workstream | Files | Class | Acceptance |
|---|---|---|---|
| Preference contract | `labState.js`, `App.jsx` | state | Session object; no numeric change tests |
| Objective entry | Overview | presentation | Six objectives; AI not auto-checked |
| Five-space nav + readiness | `SECTIONS` | presentation | Blockers explained, not hard-locked |
| Guided/Advanced | `App.jsx` | presentation | Same state; no reset |
| Guided labels | forms in Data/Baseline | presentation | Mapping table in DATA_AND_DECISION_OWNERSHIP.md |
| Process strip | new small component in lab | presentation | Read-only supported topology |
| Provenance chips | assumption rows | presentation | Origins from existing assumption set |
| Source switch | keep `afterSourceModeChange` | reuse | Existing tests stay green |
| Theme | `view.theme.enable()` | presentation | Host light/dark |
| Copy | Overview eyebrow CG-8, not CG-7 | presentation | Honest sprint label |

**Exclusions:** engine, calibration math, new agents, persistence, new DS library, standalone rewrite, batch optimizer.

**Verify:** existing Forge UI tests + `pnpm verify:atlassian-isolation`. One live Jira click-through (owner). No public prototype deploy.

## PX-2 — Decision intelligence & release (implemented locally; live deploy owner-gated)

Surface: Jira Custom UI. Integrity helpers in `labState.js`. No engine change.

| Workstream | Files | Class | Acceptance |
|---|---|---|---|
| Classification-first findings | `insights.js`, `results.jsx` | presentation | Inconclusive does not lead with a winner |
| Strategy table + stage wait | `results.jsx` | presentation | Existing metrics only |
| Uncertainty | paired CI, P(improve) | reuse+presentation | Text + table |
| Investment glossary | `decision.jsx` | presentation | Released hours ≠ cash |
| Break-even | existing explorer | presentation | no_break_even copy |
| Decision Workspace | `decision.jsx`, `labState.js` | state | Three concepts; stale on fingerprint change |
| Exports | existing brief | reuse | No new secrets |
| Live heuristic + optional 3 users | protocol | — | If no users, keep NOT RUN |

**Exclusions:** PX-3 persistence, org personalization, new financial outputs, topology editor.

**Release:** owner-gated Forge production + Sharing as already listed in CG-8. PX-2 copy must not block that fallback.

## Smallest coherent competition slice

If time is short: **PX-1 nav + objective + classification-first results + decision three-way split**. Skip standalone. Skip theming if `theme.enable` slips.

## Deferred

- PX-3 Persistent decision workspaces  
- PX-4 Organizational personalization  
- PX-5 Customer validation  
- Unified standalone/Jira simulation topology  
- Saved models, version history, org RBAC  

## Feasibility map (proposed UX → now)

See `PX-0_REPORT.md` status board. Nearly all PX-1/2 items are presentation or session state on existing contracts.
