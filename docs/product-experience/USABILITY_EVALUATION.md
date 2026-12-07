# Usability evaluation (PX-0)

## Evidence type

**Heuristic evaluation of the live products and of the PX-0 prototype.** No recruited participants. Do not treat this as validation.

Protocol below is ready to run when 3–5 people are available.

## Heuristic findings — live product

Nielsen + Amershi + honesty about uncertainty.

| Heuristic | Issue | Severity |
|---|---|---|
| Visibility of status | Tabs lack stale/blocked | Medium |
| Match real world | Arrival interval vs monthly demand | High |
| User control | Source switch now isolates (CG-8) | Pass |
| Consistency | Two products, two economics contracts | High |
| Error prevention | Mixed “reduced on average” + inconclusive | Critical |
| Recognition | Technical assumption IDs | High |
| Flexibility | Guided/Advanced on standalone only | Medium |
| Aesthetic | Card grid vs editorial landing | Medium |
| Help recovery | Empty Jira snapshot copy is honest | Pass |
| Help docs | In-app next line is good; no objective | Medium |
| Human-AI G1 | “AI Transformation Lab” over-promises | High |
| Human-AI G11 | Insights exist; buried | Medium |

## Heuristic findings — proposed prototype

| Item | Result |
|---|---|
| Classification-first finding | Pass (uses recorded inconclusive/supported labels) |
| Guided/Advanced same numbers | Pass (toggle CSS/label only) |
| Recorded evidence labeled | Pass |
| Parameter edits do not fake resimulate | Pass |
| Keyboard spaces | Pass (buttons); charts are tables |
| Actual users | **NOT RUN** |

## Protocol (when participants exist)

**Scenario:** “You manage a support operation. Requests take too long. Management is considering AI. Use OpsTwin to see which alternative makes sense.”

Script: (1) purpose (2) pick objective (3) pick source (4) read operation (5) review assumptions (6) configure alternatives (7) read ops results (8) uncertainty (9) finance (10) decision including “do nothing”.

Additional: change a parameter; Guided↔Advanced; identify assumptions; stale experiment; why ROI withheld; revise; refuse intervention.

Internal design targets (not market benchmarks): 30s comprehension; 3 min first guided experiment; 7 min investment path; ≥80% unaided completion / uncertainty / finance / assumption edit; **zero** state loss on complexity toggle.

Instruments: task sheet, friction log (same columns as UX_AUDIT), post-task: “What does OpsTwin not decide for you?”

## PX-2 heuristic (evaluator: this sprint, no recruited participants)

Actual user validation remains **NOT RUN**. Heuristic only.

| Finding | Severity | Correction in PX-2 |
|---|---|---|
| Loss-making interventions labeled attractive | Critical | `financialClassification` requires positive net benefit + engine attractive state |
| Manual edits left previous baseline executable | Critical | `outdated` status + `canExecuteAgainstBaseline` |
| Stale decisions if identity missing | High | fail-closed `decisionIsStale` |
| All sources shown in one baseline panel | High | Source-specific controls |
| Guided vs Advanced still similar | Medium | Guided business questions, % routing, hide Advanced volume/sensitivity |
| Decision workspace was three cards only | Medium | A–G structure + independent concepts |
| Process strip used placeholder labels | Medium | Actual draft/inventory values |

Ready-to-run protocol is unchanged below. Do not report PASS for user validation.

## Prototype evaluation (evaluator: PX-0 author)

Walked the nine required screens in `prototypes/px-0/index.html`. Completes the script using recorded 80×8 numbers. Does not measure 3/7 minute targets. Jira iframe width toggle is visual only.
