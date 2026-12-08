# CE-1 design handoff (from CE-0)

## Capture conditions

These are owner-captured hosted screenshots from 7 December 2026, Forge development 3.16.0 on the OPS site, cropped by the agent to the app area. Capture details:

- Screen: 1920×1080. Chrome at 100% zoom. Light theme.
- Crop: 1000×880, starting at x=90, y=185.
- Source modes: synthetic (01, 02, 04–07) and Jira import (03).

Not captured: dark theme, CSV upload and mapping, Advanced mode, error states. Capture these during the [LIVE_ACCEPTANCE.md](LIVE_ACCEPTANCE.md) session. The screenshots predate the CE-0 fixes, so 02 shows the synthetic-draft defect that is now fixed.

| # | Screen | File |
|---|---|---|
| 1 | My Operation — objective, source cards, summary | [01](evidence/01-my-operation-source-selection.png) |
| 2 | Operation & model — draft process strip | [02](evidence/02-operation-model-draft-synthetic.png) |
| 3 | Assumption review (Jira) | [03](evidence/03-assumption-review-jira.png) |
| 4 | Transformation Lab configuration | [04](evidence/04-transformation-lab-config.png) |
| 5 | Intelligence — utilization, paired CIs, observations | [05](evidence/05-intelligence-results.png) |
| 6 | Investment — economics table, cost vs cycle bars | [06](evidence/06-investment.png) |
| 7 | Decision Workspace | [07](evidence/07-decision-workspace.png) |

## Findings, prioritized

P1 — affects whether a judge understands the result:

1. **The answer is buried.** Decision (07) opens with disclaimers. The three cards that carry the conclusion (strongest operational, financially attractive, your selection) sit at the bottom. Lead with them.
2. **Raw identifiers in Guided mode.** Users see `evaluate_ai_investment` (07), `cg5-hybrid-support:20x5:ab414101` (07), `triage-team`, `baseline: 0.085` (05) and `resource.triage-team.capacity` (03). Show human labels; keep IDs in Advanced or Technical evidence.
3. **Unformatted numbers.** `28.918032786885245 minutes` and `0.743801652892562` (03). Utilization appears as a 0–1 fraction (05) rather than a percent.
4. **Contradictory-looking economics.** Investment (06) labels Hybrid "suitable for controlled pilot evaluation" next to −12000 EUR net benefit, under "No intervention is financially attractive". The semantics are correct (pilot ≠ attractive), but they need visual separation and one sentence of explanation.
5. **"Cost versus cycle time" bars (06)** encode one unlabeled quantity, with two values printed per bar. Readers can't tell what bar length means.

P2 — layout and craft:

6. **Unused width.** Content is about 1000 px inside a 1800 px page on every screen. Results tables and the process strip could use two columns.
7. **Scrolling.** Each space is one long column. Intelligence needs about 3 screens and Decision about 2.
8. **Native controls.** Unstyled `<select>` elements (04 alternatives, 06 break-even, 01 decision emphasis) and plain checkboxes clash with Atlaskit-styled Jira chrome.
9. **Weak hierarchy.** Section headers, body text and disclaimers share nearly the same weight. Repeated footer disclaimers ("Minimized operational evidence may leave Forge…") appear on every screen.
10. **Process representation (02)** shows text cards with "Proposed draft — not a validated model" repeated four times. It needs a real flow diagram with one draft badge.
11. **Tab status labels** ("READY / BLOCKED / COMPLETE") float without the tab names once scrolled (07 top).

P3:

12. Dark theme unverified. 13. Advanced mode unverified visually. 14. Empty and error states uncaptured.

## Constraints for CE-1

- Guided and Advanced share state; restyling must not fork it.
- Do not drop uncertainty, provenance or "not your decision" language; restyle it instead.
- `labState.js` semantics and the export schema are out of design scope.
