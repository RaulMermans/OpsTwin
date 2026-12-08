# CE-1 report — product design excellence and final release blockers

Date: 2026-12-08. Branch `feat/ce1-product-design-excellence`, started from `master` `55ec15d8e9642b0ab54aafed4af59aeb1a3dd157` (PR #24 already merged). Recovery tag: `ce1-start-checkpoint`.

Status vocabulary used throughout:

- **Implemented**: code is on the branch.
- **Locally verified**: covered by an automated gate or by the loopback design bench.
- **Deployed**: live on a Forge environment. Nothing in CE-1 has reached this state.
- **Independently validated**: confirmed by someone other than the agent. Nothing in CE-1 has reached this state.

## 1. Revisions

| Item | Value |
|---|---|
| Start | `55ec15d` (master, tag `ce1-start-checkpoint`) |
| Preflight commit | `ffb179a`: source package, ADR-031, privacy |
| Design commit | the next commit on this branch; the PR description records its SHA |

## 2. Source package and CI

- The 15 MiB limit is unchanged.
- `scripts/package-source.mjs` excludes exactly two rendered presentation files: `submission-video/opstwin-codegeist-demo.mp4` (7,367,492 B) and `brag-output/brag.mp4` (2,625,635 B). Both are recorded in `manifest.excludedPresentationMedia` with path, size and reason.
- Composition sources (voice WAVs, music, HyperFrames HTML) stay in the package. The rendered videos stay in git.
- Result: the source package verifies (`pnpm verify`, exit 0). It is 640 files and 12,324,000 bytes, including the CE-1 WebP evidence.
- Status: implemented, locally verified. CI runs on the PR.

## 3. CSV processing-time decision (ADR-031)

Decision: `docs/adrs/ADR-031-csv-recorded-work-processing-time.md`. Recorded work in a CSV may estimate handling time only when all of these hold:

- the analyst ticks a confirmation, sent as an approved `worklog.completeness = 1` assumption;
- the source is CSV (Jira with the flag is refused with `unsupported_estimation`);
- the existing estimator's checks pass: completeness, attribution to a mapped stage, valid timestamps, no overlapping intervals, training window only, and at least 8 episodes per stage.

The server enforces this in `_check_recorded_work_use`. The estimator and its thresholds are unchanged. Status residence is never used. A stage that fails the checks keeps the approved assumption, and the UI explains, per stage, whether recorded work was used and why.

Controlled evidence: fixtures `ce1-fast/slow-recorded-work.csv`, 20 cases each, with the slow file's recorded work exactly 6× the fast file's. Engine: the local remote routes. Results come from `tests/test_ce1_recorded_work.py` and the design bench.

| | Fast | Slow |
|---|---|---|
| Episodes per stage | 14 | 14 |
| Intake / specialist handling | 6.36 / 15.5 min | 38.14 / 93.0 min |
| Arrival | 1383 min | 1383 min |
| Model fingerprint | `92e694bf…` | `fca5f55b…` |
| Current-operation mean cycle (20×5) | 21.91 min | 134.14 min |
| Economics bound to the operational identity | yes | yes |

The flag without confirmation gives `review_required`. With the flag off, the model keeps the approved assumption.

Status: implemented, locally verified (4 Python tests, 1 UI-state test). Not deployed.

## 4. Privacy and reviewer access

- `docs/codegeist/PRIVACY.md` (CE-1 revision):
  - logs are described as designed to hold metadata and hashes only;
  - provider-controlled Forge and Vercel logs are named as outside OpsTwin's inspection, retention settings and deletion;
  - the overly broad "nothing to delete" claim is removed;
  - it states that no compliance certification is claimed;
  - it links support at GitHub issues, with a warning that issues are public and must not contain operational data;
  - security reports go to private reporting.
- Sharing link: the link supplied on 7 December could not be recovered from the repository, memory or prior session records. It was not reconstructed. The owner is asked for it once, in `LIVE_ACCEPTANCE.md` § CE-1 step 2.
- Console fields (privacy URL, support URL, Jira ticked) are owner actions. They are not done.

## 5. Design system

- Tokens in `styles.css` map to Atlassian Design System CSS variables (`--ds-*`). They have light fallbacks and a dark block under `html[data-color-mode="dark"]`, which `view.theme.enable()` sets inside Jira.
- Series colors come from ADS chart tokens.
- Components (`ui.jsx`): Segmented (native radios), NumberField with units, Callout, Pill, Origin chip, Stat, Disclosure, Empty, Busy, SpaceHead, Swatch, plus scale and tick helpers for the hand-written SVG charts.
- No new dependency. React and the existing state architecture (`labState.js`) are unchanged in structure.

## 6. Screenshots

- Before: the CE-0 hosted captures in `evidence/`, and local design-bench captures of the pre-CE-1 UI in `evidence/ce1/before-*`.
- After: `evidence/ce1/after-*`, which covers:
  - wide 1440 and narrow 760 px;
  - phone 390 px;
  - light and dark themes;
  - all five spaces;
  - Advanced mode;
  - the CSV recorded-work flow;
  - an error state.
- All "after" captures come from the loopback design bench (`scripts/forge-preview-remote.py`), which runs the real remote routes with the FIT check stubbed. They are not hosted evidence. Hosted captures are part of the owner session.

## 7. My Operation

- Three tabs: Question & source, Data, Model & assumptions.
- Objective tiles. Source tiles that stay unselected until the user chooses one.
- A process flow (incoming → intake → specialist → completed) showing staffing, handling time, routing and the mean arrival interval.
- Demand for the period, observed cases and experiment workload are shown as three separate facts.
- An assumption table with human labels, units, origin chips, evidence status and guidance. Sample size appears only when the parameter is identifiable. Raw IDs stay in Advanced or Technical details.
- Missing values read "Unknown — not assumed".

Status: implemented, locally verified.

## 8. Transformation Lab

- One panel per strategy. Each shows "Affects", "Changes" and "Unchanged", and its segmented controls offer only the values the contract supports.
- Hybrid automation is disabled with a reason when the model has no completion route.
- A "Before you run" comparison table, then a run bar with a single primary "Run experiment" button.
- Execution settings and sensitivity sit in Advanced.

Status: implemented, locally verified.

## 9. Intelligence

- The principal finding comes first, followed by alternative cards with paired verdicts. 0/0 intervals read "No difference"; intervals that cross zero read "Inconclusive" and are never presented as a recommendation.
- A paired-difference interval chart replaces the old overlapping per-alternative intervals.
- Also shown: mean and p95 cycle time, utilization meters, and service measures in readable units. Full precision stays in Technical evidence.
- Measured from the screenshots: the old page used a 940 px column at 1440 px width and printed 3-decimal raw values such as `20.000` completions and `0.085` utilization. The new page uses the full width and shows "20", "8%" and "17.6 min".

Status: implemented, locally verified.

## 10. Investment

- Assumptions first, with fixed-workload and recurring-period bases explained.
- A verdict, plus a pilot callout that explains why a pilot can make sense without a positive financial return.
- A grouped table (Expenditure, Capacity, Cash, Return, Assessment) with the server's withheld-figure notes.
- A genuine 2D scatter of mean cycle time against modeled operating cost. Coincident points are labelled together.
- A break-even explorer with strategy and parameter selection and its range stated.

Financial calculations, request bodies and evidence binding are unchanged. The UI-state tests and the Python economics tests pass.

Status: implemented, locally verified.

## 11. Decision

- A state banner (current / requires review / none).
- Three separate assessment cards: strongest modeled operation, financially attractive intervention, and your decision.
- Question, constraints and basis; trade-offs; limitations.
- Eight decision options with nothing preselected, a rationale field, an acknowledgement, and JSON export.
- The CE-0 freshness binding is unchanged; the CE-0 lab-state tests pass.

Status: implemented, locally verified.

## 12. Guided and Advanced

- One shared state. Advanced only reveals `.advanced-only` content (identities, execution settings, technical tables). The switch is a visible segmented control in the header and can be reversed at any time.
- No LLM is used anywhere.
- The journey script switches modes and back without errors. The values shown are unchanged by construction, because the same React state renders in both modes.

## 13. Responsive and theme verification

- Wide (1440): left navigation and multi-column layout.
- Below 1024: horizontal tabs.
- Below 720: the flow stacks vertically.
- Below 640: nav states and the tagline are hidden.
- Measured `document.scrollWidth` at 390 px equals 390 in all five spaces. A segment-style leak that made it 547 was found and fixed.
- Light and dark were both captured. Sticky positioning was removed, because it has no effect inside Forge's auto-resized iframe.

## 14. Accessibility

axe-core 4.12 (WCAG 2.0/2.1/2.2 A and AA rule sets) was injected into every journey step. It was run in light 1440, dark 1440, light 760, dark 760, light 390 and the CSV flow. Final result: 0 violations in every step.

Fixed along the way:

- nav state text contrast;
- scrollable tables and the process flow, which were not keyboard-focusable;
- a CSV failure that was only visible on another tab.

Keyboard focus shows a 2px outline. Segmented controls are native radio groups with legends.

These are automated checks plus spot checks. No conformance claim or certification is made.

## 15. Runtime acceptance

| Gate | Result |
|---|---|
| `pnpm verify` | exit 0: 359 Python tests, 183 vitest tests, build, source package, public-release |
| `pnpm verify:forge` | exit 0: 131 tests plus the Custom UI production build |
| `pnpm verify:atlassian-isolation` | OK |
| Hosted Forge journeys | **Not run.** `forge whoami` reports "Not logged in" |

## 16. User-validation limitations

No users were observed or interviewed in CE-1. No usability improvement is claimed beyond what the screenshots and automated checks show. The three-minute time-to-first-result target stays unmeasured until the owner session.

## 17. Release identities

- Forge app `ari:cloud:ecosystem::app/73670daa-a329-4491-8a96-89bf239b203b`.
- Last recorded versions: development 3.16.0 and production 2.0.0 (CE-0 record, not re-verified).
- No new Forge or Vercel identity was created in CE-1.

## 18. Rollback

- UI or remote: revert the CE-1 commits, or reset the branch to `ce1-start-checkpoint`. Then redeploy Forge from `master`: `forge deploy -e development`, then production.
- ADR-031 is opt-in. Without the confirmation the server behaves exactly as before, so no data migration is needed.

## 19. CE-2 readiness

CE-2 was not started. It is blocked only by the owner session in `LIVE_ACCEPTANCE.md`:

- deploying the development and production versions;
- the console privacy and support fields;
- the Sharing link;
- hosted screenshots;
- the independent installation.
