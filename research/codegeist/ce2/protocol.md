# CE-2 research protocol and participant materials

## Experimental method (declared before CE-2 analysis)

Business questions and hypotheses are in `README.md`. Preserve the exact source file or fixture ID, snapshot and model fingerprints, interventions, workload, replications and seed. Baseline and alternatives share the engine's paired seed schedule. Read paired **differences** and intervals, not overlapping standalone means, and label n<30 normal-approximation intervals as low reliability. Report no difference, modeled deterioration, and intervals crossing zero. Fixed workload means all arrivals drain; completions are comparable but utilization and throughput horizons vary. No simulation output is an observed organizational saving or causal intervention effect. Financial inputs are illustrative and must pass the existing period-basis and realization checks.

Source classes: A = controlled synthetic experiment; B = user-defined exploratory model; C = controlled CSV source-derived estimate and local exploratory experiment. Hosted behavior and actual customer outcomes are separate categories. CG-8 artifacts are reused rather than rerun with changed assumptions.

## First-time participant test — ready, NOT RUN

Recruit three to five consenting first-time operations managers, ITSM practitioners, analysts, AI transformation practitioners, or business consultants. Agents are not participants. Use an authorized installed Forge environment with synthetic data first; only use participant organizational data with permission. Record anonymous IDs and role category, never names in this package. Ask consent for notes and screen capture separately; do not record Jira personal data. Stop recording if a participant declines.

Read this task verbatim, without interface explanation:

> You manage a support team. Requests are taking too long, and management is considering an investment in AI. Use OpsTwin to understand which alternative makes sense.

Before opening the app, ask: **Which intervention would you investigate first, and why?** Record their words. Start a timer when the app becomes visible. Observe without coaching. Ask the participant to explain the product, choose an objective and operation, review assumptions, configure alternatives, run, interpret the main operational finding and uncertainty, assess finances, then record and justify their own decision. Offer help only after 60 seconds of impasse and log the prompt exactly. Stop timing at first result and completed decision evaluation. Ask the same intervention question afterward; score reasoning specificity, use of evidence, and acknowledgement of uncertainty independently of whether the choice changes.

Record per participant: comprehension time (seconds), first experiment time, complete evaluation time, task successes (10 task steps), errors, assistance, misread metrics, misread uncertainty, misread cash evidence, points of confusion, before/after verbatim reasoning, and whether they felt in control. Suggested internal targets: comprehension ≤30 seconds, first experiment ≤3 minutes, complete evaluation ≤7 minutes, and at least 4/5 independent completion and correct operational/uncertainty/financial interpretation. Report counts for the actual sample; do not imply target attainment without participants.

Post-task questions, verbatim: What problem does OpsTwin solve? What did you learn about the operation? Did the result challenge your initial expectation? Would this analysis influence an investment decision? Which information did you trust most? Which information was difficult to understand? Did you feel in control of the analysis? What would prevent use in your organization? When would you return? What would you require before committing money?

Template for each consenting participant:

```text
Anonymous ID / role category / date / consent scope:
Before decision and rationale:
Comprehension seconds / first result seconds / final evaluation seconds:
Steps completed independently (0–10) / help prompts and timing:
Errors and confusion (observed, with timestamp):
Operational interpretation / uncertainty interpretation / financial interpretation (correct, partial, incorrect; exact words):
After decision and rationale:
Reasoning change (specificity, evidence, uncertainty):
Post-task answers (verbatim or approved paraphrase):
Researcher interpretation and limitations:
```

## Heuristic review — separate from participant evidence

Source inspection and CE-1 screenshots show objective tiles, explicit source choices, a model assumption table, paired uncertainty language, withheld financial figures, independent decision controls and one shared Guided/Advanced state. Risks to test with people: the difference between residence and active work; why 20 completions cannot prove extra throughput; normal-approximation intervals at five or eight runs; the meaning of released capacity versus cash; and why changing emphasis may require decision review. This is a researcher heuristic, **not** a usability result. No participant was recruited or observed in this session.

## Personalization and ownership check plan

On one *unchanged* completed experiment, cycle through all six objectives, recording baseline fingerprint, operational experiment identity, economics identity and every numerical card before and after. The [source map](../../../apps/atlassian-forge/static/transformation-lab/src/labState.js) changes metric order and editable suggestions per objective, while `decisionEvidenceBinding` uses model, experiment and economics identities. Code inspection supports an intended truth-preserving design, but this six-objective hosted journey is **NOT RUN**. Then choose the modeled leader, another alternative, current operation, and investigate further with distinct rationales; export each. Confirm result identities remain constant, then change a material assumption and check review state. An immediately recorded export must remain current before the change. The local CE-0 regression covers that identity behavior; hosted acceptance remains pending.

| Objective | Intended visible emphasis | Numerical invariance observed in CE-2? |
|---|---|---|
| Improve service performance | cycle and waiting | NOT RUN |
| Optimize staffing | waiting and utilization | NOT RUN |
| Evaluate an AI investment | paired evidence and AI cost | NOT RUN |
| Reduce operating expenditure | cash realization | NOT RUN |
| Prepare for demand | demand and period | NOT RUN |
| Custom question | user-selected comparison | NOT RUN |
