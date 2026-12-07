# Reviewer installation (Codegeist 2026)

Official: [Distribute your apps](https://developer.atlassian.com/platform/forge/distribute-your-apps/#start-sharing-your-app).

## Identities (2026-12-07)

| Item | Value |
|---|---|
| Canonical SHA | `33d8cb5391420279b4a5021a58121ecd9a124132` |
| App | `ari:cloud:ecosystem::app/73670daa-a329-4491-8a96-89bf239b203b` |
| Remote | https://ops-twin.vercel.app (production deploy `dpl_BmvJ14bDoW2DFLD3iurBtj9zNouc`) |
| Forge development | 3.16.0 · install `b1bb872d-ce8d-4b4a-ba6b-d61fcd61b815` |
| Forge production | 2.0.0 · install `edb5513d-7bcd-4130-a790-c2356b2f0b4c` on `opstwin-dev.atlassian.net` |
| Scopes | `read:jira-work`, `read:servicedesk-request` |
| Public install link | **Owner must copy from Distribution** (CLI cannot enable Sharing) |

Distribution console (owner, signed in):  
https://developer.atlassian.com/console/myapps/73670daa-a329-4491-8a96-89bf239b203b/manage/distribution

1. Distribution → Edit → **Sharing** (not Marketplace).
2. Select Jira. Save.
3. Copy the installation link into Devpost and replace this line.

Judges should not need CLI, Python, API keys, HMAC, or local Vercel.

## After install

1. Open a Jira Service Management project → **OpsTwin for Jira**.
2. Choose a source. Synthetic demonstration is optional. Failed imports are not replaced with the fixture.
3. CSV: choose a file (or the fixtures above), map columns, read quality, confirm minimization, then construct.
4. Transformation Lab → human + AI-assisted (+ hybrid if the baseline has a completion route) → 20×5 is enough.
5. Intelligence, then Investment. ROI may be withheld. Negative net benefit is not labeled attractive.
6. Decision: record your own choice. OpsTwin does not choose.

Owner lab (not the public link):  
https://opstwin-dev.atlassian.net/jira/servicedesk/projects/OPS/queues/apps/73670daa-a329-4491-8a96-89bf239b203b/4b3fdf0a-e3f3-4589-a7ce-97b7098982db

## Honest limits

- Live iframe journeys A–J were not completed by the agent; Custom UI is not in the host a11y tree.
- Historical forecasting is not established.
- Project authorization ≠ issue-level visibility.
- Second independent site was not installed.
- Excel is out of scope.

Standalone Core demo: https://ops-twin.vercel.app — not the judging surface.
