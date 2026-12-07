# Product experience north star

**Your operation. Your evidence. Your assumptions. Your experiments. Your decision.**

OpsTwin is a personalized operational decision workspace. The engine stays sophisticated. The surface must be usable by people who decide about staffing, service, and transformation — without hiding the evidence those decisions rest on.

## Questions the product must answer

1. What is happening in my operation?
2. Where is the principal constraint?
3. What alternatives are available?
4. What happens if I change something?
5. Which alternative performs best against my objectives?
6. What would each alternative cost?
7. What assumptions support these conclusions?
8. What remains uncertain?
9. What could change the decision?
10. What should I investigate before committing resources?

## Ownership

The user owns data, objectives, assumptions, constraints, experiments, trade-off interpretation, and the final decision.

OpsTwin owns validation, provenance, calculation, explanation of supported findings, uncertainty disclosure, data protection, and reproducibility.

OpsTwin does not own the decision and must never implement an operational transformation.

## Durable principles

- Complexity is accessible through progressive disclosure, not a second product.
- Personalization must not bias numerical outcomes, validity, provenance, security, or whether unfavorable results appear.
- Observed evidence remains distinct from experimental assumptions.
- Every material conclusion is traceable.
- Uncertainty stays visible.
- Guided and Advanced share one analytical state.
- Incomplete, stale, failed, and successful states remain distinct.
- The application supports human decisions; it does not make them autonomously.

## Dual surfaces

| Surface | Role |
|---|---|
| Standalone (`apps/web`) | Independent identity; currently a fictional Scenario Lab |
| Jira Custom UI (`apps/atlassian-forge/static/transformation-lab`) | Native lab; BYOD, calibration, CG-5 alternatives, CG-6 economics |

PX-1/PX-2 should converge information architecture and language without forcing identical layouts. The Jira app must remain native to Jira. The standalone app retains its own identity.

## Competition constraint

Codegeist 2026 deadline: **22 December 2026, 12:00 PT**. Full vision is not a submission prerequisite. Production remains the last owner-authorized Forge revision until PX-2 is deployed. Fallback: `checkpoint/px0-start`. PX-1: `checkpoint/px1-complete`.
