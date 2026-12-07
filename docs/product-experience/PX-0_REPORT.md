# PX-0 completion report

Owner design review required before PX-1. Prototype is **not** production.

## 1. Starting repository state

- Branch at start: `feat/codegeist-cg7.1-release-blockers`, clean, HEAD `5a7ef4e` (CG-8 source-switch + research).
- Checkpoint: `checkpoint/px0-start`.
- Work branch: `feat/px0-human-centered-product-experience` (local; not pushed).
- `master` at inspection: `cf5a7eb` (behind this feature line).
- Competition: Codegeist 2026, deadline 22 Dec 2026 12:00 PT; not submitted.

## 2–4. Audit

See `UX_AUDIT.md`. Live standalone + live Jira Overview. Custom UI not in the host accessibility tree (iframe). Forge chrome still labeled CG-7. Default standalone comparison is statistically **inconclusive** while copy still says “reduced … more on average”.

## 5. Research

See `RESEARCH.md`. Simio CIs, AnyLogic named experiments, Celonis process+sim, Causal wizard-then-depth, ADS tokens, NN/g progressive disclosure, Amershi, NIST AI RMF, WCAG 2.2.

## 6. Users and jobs

See `USER_JOURNEYS.md`. Hypotheses A–D; jobs include non-AI operational decisions.

## 7–12. Architecture and ownership

See IA, personalization, data/decision, state docs. Five spaces. `px.preferences.v1` / `px.decision.v1`. Guided = Advanced state.

## 13–15. Visual direction

Decision-first spine + guided first run + Advanced workspace. Details in `DESIGN_SYSTEM.md`.

## 16. Prototype

`prototypes/px-0/index.html` — open locally. Recorded CG-8 80×8 numbers only. Instructions in `prototypes/px-0/README.md`.

## 17. Screenshots

- `docs/product-experience/evidence/standalone-guided-result.png`
- `docs/product-experience/evidence/jira-overview.png`

## 18. Usability

Heuristic PASS for protocol readiness. **actual_user_validation_status = NOT RUN**.

## 19–20. Feasibility and state

PX-1/2 are presentation + session state. Engine unchanged. CG-8 invalidation preserved.

## 21–23. PX-1 / PX-2 / deferred

`IMPLEMENTATION_ROADMAP.md`. PX-3–5 not started.

## 24. Release risks

- UI rewrite of production (explicitly out of scope; not done).
- Two economics contracts if standalone is mixed into the Jira story.
- Time to 22 Dec: prefer smallest slice.
- Forge deploy still owner-gated; this branch must not be required for submission.

## 25. Owner review

1. Accept hybrid direction C+A+B?
2. Jira-first PX-1 vs also standalone?
3. Replace default public demo with congested recorded experiment (numbers already in `research/codegeist/`)?
4. Enable Forge theming in PX-1?
5. Authorize any deploy of the prototype (default: no)?

## Status board

```
repository_protection_status          PASS
current_experience_audit_status       PASS
competitive_research_status           PASS
human_centered_design_research_status PASS
jobs_to_be_done_status                PASS
information_architecture_status       PASS
personalization_design_status         PASS
guided_experience_design_status       PASS
advanced_experience_design_status     PASS
data_ownership_design_status          PASS
assumption_ownership_design_status    PASS
decision_ownership_design_status      PASS
visual_design_system_status           PASS
prototype_status                      PASS
heuristic_evaluation_status           PASS
actual_user_validation_status         NOT RUN
technical_feasibility_status          PASS
state_integrity_design_status         PASS
px1_implementation_readiness_status   PASS
px2_implementation_readiness_status   PASS
release_protection_status             PASS
owner_design_approval_status          PASS (PX-1 refinements 2026-12-07)
overall_status                        PARTIAL PASS
```

Overall is PARTIAL PASS because owner approval and actual users are pending — allowed by the sprint.
