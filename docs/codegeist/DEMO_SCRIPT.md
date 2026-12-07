# Demo video — production inputs

Official limit: **under 5 minutes**. Judges need not watch beyond 5:00. Public YouTube. No third-party music.

Produced file: `submission-video/opstwin-codegeist-demo.mp4` (4:25, Kokoro `af_heart`, English captions, no music). YouTube upload and Devpost paste remain owner-gated. See `submission-video/YOUTUBE.md`.

## Shot list and narration

| Time | Shot | Narration |
|---|---|---|
| 0:00–0:20 | Title card: OpsTwin for Jira. Tagline. | “A support team is about to spend money on AI. They do not know whether AI hits the actual constraint. OpsTwin lets them simulate before they automate.” |
| 0:20–0:45 | Problem, three options on a title card | “Hire, assist every ticket with AI, or automate a fraction of requests. Each option looks plausible in a spreadsheet. None of those spreadsheets is the queue.” |
| 0:45–1:05 | Jira project OPS, queue page, OpsTwin native app | “OpsTwin for Jira sits on the service project. It is a decision laboratory, not a bot that changes live work.” |
| 1:05–1:40 | Operational Data: import, 5 cases, unclassified types, exploratory banner | “Authorized, read-only ingest from this project. This laboratory has five synthetic requests. That is enough to prove the path, not enough to claim history.” |
| 1:40–2:10 | Assumptions approved, mapping reviewed, construct | “Capacity and processing times are explicit analyst assumptions. Status residence is not service time. Holdout can fail — and the product says so.” |
| 2:10–2:50 | Transformation Lab: four strategies, run. Cut to **manual 800 / 80×8** results if Jira hybrid is unavailable | “On a congested operation — one triage, one resolver, 800 requests in 30 days — hiring at the bottleneck drops mean cycle from 734 minutes to 138. AI on triage only reaches 641. Hybrid lands at 302. The queue, not the task, decided.” |
| 2:50–3:20 | Stage wait / utilization | “Resolution wait dominates. Speeding triage feeds a full resolver. That is why task-level ROI is the wrong instrument.” |
| 3:20–4:00 | Investment Decision: illustrative costs, ROI withheld, break-even none | “Released hours are not payroll. Under these illustrative costs, ROI stays withheld on a fixed workload, and subscription break-even is not in range. Operationally strongest is not automatically fundable.” |
| 4:00–4:25 | Limitations + close | “This is decision support, not a guarantee. Simulate before you automate.” |
| 4:25–4:40 | Closing frame: product URL, repo, tagline | Silence or tagline repeat. End before 5:00. |

## Screen-recording checklist

- Signed in on `opstwin-dev.atlassian.net`, project OPS.
- Prefer the **production** install on OPS (Forge 2.0.0). Development 3.16.0 remains a fallback.
- Browser zoom so tables remain readable; hide bookmarks.
- Do not show secrets, HMAC, FIT headers, or personal customer fields (ingest is already minimized).
- If the Jira lab omits hybrid, say so on camera and switch to the verified manual 800/80×8 run.
- Capture PNG stills: Overview, import quality, comparison table, economics withheld ROI, decision brief.

## Title / captions / thumbnail

- Title: `OpsTwin for Jira — Simulate before you automate`
- Captions: full narration above (English).
- Thumbnail: comparison bars baseline vs hire vs AI vs hybrid; not generic AI art.
- Closing frame text: `ops-twin.vercel.app` · `github.com/RaulMermans/OpsTwin` · `Simulate before you automate`

## Remaining owner actions

1. Watch `submission-video/opstwin-codegeist-demo.mp4` end to end.
2. Upload public YouTube (title/description/thumbnail in `submission-video/YOUTUBE.md`).
3. Paste URL into Devpost (not done here).
