# CE-4 — final release and submission readiness

Date: 9 December 2026. Start: independently verified master `3aab810375ce507ec8411327ed2b74bbc781855e` (PR #27 already merged). Recoverable checkpoint `checkpoint/ce4-start`. Work branch `release/ce4-codegeist-final`. No new product functionality. No CE-5.

## Identities actually observed this session

| Item | Value |
|---|---|
| Canonical Git | `3aab810` on `origin/master`; work branch `release/ce4-codegeist-final` |
| GitHub CI | run `48121275323` on master, success (PR #27) |
| Vercel production | `dpl_76ABu5poPc73qBvRzxPEhWHarVv8`, READY, alias `ops-twin.vercel.app`, SHA `3aab810` |
| Remote health | `https://ops-twin.vercel.app/api/simulation/health` → `{"status":"ok"}` |
| App | `ari:cloud:ecosystem::app/73670daa-a329-4491-8a96-89bf239b203b` |
| Forge CLI | logged in as Raul Mermans; CLI 15.1.0 |
| Forge development | **3.17.0** deployed 9 Dec; install `b1bb872d-ce8d-4b4a-ba6b-d61fcd61b815` Up-to-date (major 3) |
| Forge production | **2.1.0** deployed 9 Dec after development journeys A/B; install `edb5513d-7bcd-4130-a790-c2356b2f0b4c` Up-to-date (major 2) |
| Scopes / remote | unchanged: `read:jira-work`, `read:servicedesk-request`; remote `https://ops-twin.vercel.app` |
| HMAC | not rotated |
| Sharing link | retrieved verbatim from Developer console Distribution (Jira ticked, Sharing with anyone). Signature not reconstructed. Independent installation **NOT RUN**, so the URL is **not** pasted into reviewer or Devpost fields. |
| Distribution privacy/support | still `https://www.raulmermans.com/` (not the intended GitHub privacy/issues URLs). Stores personal data: No. |
| Last production before this session | 7 Dec 18:00:05 UTC (2.0.0) |

Rollback: development `forge deploy -e development` from `3aab810` (or prior 3.16.0 record). Production `forge deploy -e production` from the previous 2.0.0 tree (`33d8cb5` / 7 Dec). App ID, scopes, remote and HMAC unchanged.

## Hosted journeys (development 3.17.0, OPS)

All runs used the installed Custom UI inside `opstwin-dev.atlassian.net` / OPS. Local preview was not treated as hosted evidence.

| Journey | Status | Observed |
|---|---|---|
| A Synthetic | PASS | Fingerprint `5fd67b9a…eb243`. Arrival “1 every 28.9 min”, Intake/Specialist. 20×5 means 17.6 / 17.6 / 16.7 / 14.1. Human **No difference**, AI-assisted **Inconclusive**, Hybrid **Supported improvement**. Fixed-workload ROI/payback **Withheld**. Decision “Run a bounded pilot”, export `decision.stale = false`, `freshness.decision = recorded`. |
| B Congested manual | PASS | 800 / 30 d / 8 h / 1+1 / 12 / 40 min / 90% / SLA 240 / 80×8 / seed 20261127. Hosted Intelligence: current **12.2 h** (733.9 min), human **138.4**, AI **10.7 h** (inconclusive, 5 of 8), hybrid **302.3**. Matches the archived exploratory 80×8. |
| C CSV recorded work | PARTIAL PASS | Fast fixture uploaded, mapped, confirmed: Intake **6.4 min**, Specialist **15.5 min**, arrival 23.1 h, 20×5 current **21.5 min** (reference ≈21.9). Slow file confirmed 20/80 with recorded-work coverage; reconstruct after replace did not finish in-session (construct control stayed disabled/outdated). Unticked recorded-work path was not separately completed after the fast success. Fixtures are laboratory files, not customer data. |
| D Native Jira | PARTIAL PASS | Authorized OPS import: **5 cases / 25 events**, 30-day window, extraction completed, 40-case limit disclosed, unclassified mix, recorded-work and SLA complete. Status residence not used as handling. Constructed baseline and experiment were not completed in this session. Laboratory origin preserved. |
| E Evidence lifecycle | PARTIAL PASS | Fresh synthetic export: `stale=false`. Implementation cost 12000→15000 then recalculate: Decision **Requires review**, Intelligence remained **Complete**. Guided→Advanced→Guided preserved the recorded pilot. Source switches discarded prior lab/intelligence (manual, CSV, Jira each showed Needs earlier step). Staffing-outdated-while-running and bad-timestamp CSV failure cases **NOT RUN**. |

## Independent installation and distribution

**NOT RUN.** No second Atlassian Cloud site was available to this session. The console Sharing URL was copied exactly and stored only in the local agent store. It must be tested on a separate authorized site before it is placed in `REVIEWER.md` or Devpost.

Minimum owner procedure, once:

1. Create a free Atlassian Cloud site where you are site admin (not `opstwin-dev`).
2. Add Jira Service Management and one empty service project.
3. Private window, that admin account: open the console Sharing URL (Jira product). Accept the two read scopes and the `ops-twin.vercel.app` remote.
4. Project → Queues → Apps → OpsTwin for Jira. Synthetic construct → 20×5 → economics → decision → export.
5. Confirm the second site never shows OPS issue keys, counts or fingerprints.
6. Only then paste the **exact** tested URL into reviewer and Devpost. Do not edit the signature.
7. Optionally change Distribution privacy/support to the intended GitHub URLs after reading `PRIVACY.md` in your name.

## Film

Narrated master: local `artifacts/ce4-submission.mp4` (gitignored). ffprobe **282.733 s** (4:42.7), 1920×1080, under the official five-minute limit. Composition `submission-video/ce3/render_final.py`. Captions `submission-video/ce3/final-captions.srt`. Hosted stills replace CE-3 placeholders. Congested 80×8 is the hero; CSV and spare-capacity remain labeled controlled/exploratory. Voice is installed **espeak-ng**, not a recorded human take. YouTube **NOT RUN**. Do not submit the silent CE-3 review cut or the pre-CE-1 265 s file.

## Remaining owner gates

1. Independent install on a second site; then paste the tested Sharing URL.
2. Distribution privacy `…/docs/codegeist/PRIVACY.md` and support `…/OpsTwin/issues` after reading the notice.
3. Watch the 4:42 film; approve; upload publicly to YouTube; paste the URL.
4. Submit Devpost (Apps for Business Teams; no bonus prizes) before 22 Dec 2026, 12:00 pm PST.
5. Optional: 3–5 first-time users per CE-2 protocol.

## Status board

| Gate | Status |
|---|---|
| canonical_release_status | PASS (`3aab810`) |
| ci_status | PASS (48121275323) |
| source_package_status | PASS (671 files, 12 385 262 bytes; rendered MP4 excluded) |
| backend_production_status | PASS (`dpl_76ABu5poPc73qBvRzxPEhWHarVv8`) |
| forge_development_status | PASS (3.17.0) |
| forge_production_status | PASS (2.1.0 deployed; production click-through not repeated) |
| synthetic_workflow_status | PASS |
| manual_workflow_status | PASS |
| csv_workflow_status | PARTIAL PASS |
| jira_workflow_status | PARTIAL PASS |
| decision_freshness_status | PASS (synthetic session) |
| export_status | PASS (synthetic `stale=false`) |
| source_isolation_status | PASS (same-session switches discarded prior results) |
| sharing_url_status | PARTIAL PASS (retrieved, untested) |
| independent_installation_status | NOT RUN |
| independent_tenant_isolation_status | NOT RUN |
| privacy_notice_status | PARTIAL PASS (notice exists; console still points at the personal homepage) |
| distribution_status | PARTIAL PASS (Sharing + Jira; privacy/support URLs stale) |
| user_validation_status | NOT RUN |
| hosted_footage_status | PARTIAL PASS (H01–H10 stills; H11 export was file download, not a screen-hold) |
| final_video_render_status | PASS (ffprobe 282.733 s) |
| final_video_quality_status | PARTIAL PASS (hosted UI present; synthetic TTS; captions cover some UI) |
| video_duration_status | PASS vs official &lt;5 min; 4:42 vs 4:20–4:40 target |
| reviewer_documentation_status | PARTIAL PASS (path updated; Sharing URL withheld until independent test) |
| devpost_copy_status | PARTIAL PASS (copy ready; URL fields gated) |
| youtube_publication_status | NOT RUN |
| submission_status | NOT RUN |
| competition_release_readiness_status | PARTIAL PASS |

Engineering readiness: **PARTIAL PASS** (production Forge 2.1.0 + verified development journeys A/B; CSV slow reconstruct and Jira construct incomplete).  
Submission readiness: **PARTIAL PASS** (film exists locally; independent install, privacy console, YouTube and Devpost remain owner gates).  
Actual submission: **NOT RUN**.
