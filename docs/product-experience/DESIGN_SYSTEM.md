# Visual identity and design system (PX-0)

Target: professional, precise, editorial, restrained, Jira-compatible. Not generic AI gradients, not DES-IDE chrome.

## Directions explored

| | A Guided journey | B Analytical workspace | C Decision-first |
|---|---|---|---|
| User | First-time ops / transformation | Repeat experimenter / OR | Finance + leadership |
| IA | Contextual next steps | Five spaces always on | Objective + alternatives first |
| Interaction | Progressive disclosure | Direct nav, dense tables | Choose / investigate / stop |
| Strength | Comprehension | Speed, power | Ownership, honesty |
| Weakness | Feels like a wizard if overdone | Overload; F1 mixed ranking | Can hide construct work |
| Complexity | Presentation + state flags | Mostly CSS/nav | New decision state (session) |
| Engine fit | High | High | High if we do not invent ROI |
| Risk | Skipping provenance | Experts only | Fake “recommendation” |

**Provisional recommendation:** **C as the spine, A as the first-run skin, B as Advanced.** One state. Guided is presentation. This is the prototype.

## Shared language

- Type: host Charlie / Atlassian Sans in Jira; standalone keeps current editorial serif stack.
- Color semantics: brand for actions; warning for stale; danger for fail; information for exploratory; no color-only status (text + icon).
- Surfaces: default canvas, sunken well, one elevation for the principal finding.
- Density: Jira iframe max-width ~960px, 16px padding (today). Standalone can be wider.
- Status: incomplete / stale / failed / success — same words as engine.
- Evidence chips: Observed / Estimated / Assumed / Unknown.
- Charts: one comparison bar + CI caption + data table. No decorative charts.
- Focus: visible 2px ring; WCAG 2.2 2.4.11 not obscured (requirement, unverified).
- Motion: none required.

## Native vs standalone

Jira: enable `view.theme.enable()` in PX-1; Section message; native layout module already. Standalone: keep Scenario Lab identity; add an honest link that the Jira app is the BYOD lab.

Do not add a new component library dependency.
