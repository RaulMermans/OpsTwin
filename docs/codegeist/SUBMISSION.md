# Devpost submission draft — ready to paste, not submitted

Competition: [Codegeist 2026](https://codegeist2026.devpost.com/). Deadline **22 December 2026, 12:00 pm PT**.

## Fields

**Project name:** OpsTwin for Jira

**Tagline:** Simulate before you automate.

**Category:** Apps for Business Teams

**Bonus prizes:** none (no `rovo:agent`, `rovo:mcp`, or Teamwork Graph modules; Marketplace listing not filed)

**Short description:**

OpsTwin is an operational transformation laboratory for Jira that helps teams compare human, AI-assisted, and hybrid operating models before committing to change. Using discrete-event simulation and economic analysis, it exposes bottlenecks, operational trade-offs, and investment conditions under explicit assumptions.

**Repository:** https://github.com/RaulMermans/OpsTwin

**Product URL:** https://ops-twin.vercel.app

**Native Jira (owner lab, not a public install link):**  
https://opstwin-dev.atlassian.net/jira/servicedesk/projects/OPS/queues/apps/73670daa-a329-4491-8a96-89bf239b203b/4b3fdf0a-e3f3-4589-a7ce-97b7098982db

**Demo video URL:** _pending public YouTube_ — local master `submission-video/opstwin-codegeist-demo.mp4` (4:25; upload notes in `submission-video/YOUTUBE.md`)

**Canonical SHA:** `33d8cb5391420279b4a5021a58121ecd9a124132`

**Forge production:** 2.0.0 on `opstwin-dev.atlassian.net` (install `edb5513d-7bcd-4130-a790-c2356b2f0b4c`)

**Installation link:** _owner copies from_ https://developer.atlassian.com/console/myapps/73670daa-a329-4491-8a96-89bf239b203b/manage/distribution _after setting Distribution = Sharing_

## Built with

Atlassian Forge (Custom UI, JSM queue page, Jira project page), Forge Remote, Jira Cloud / JSM REST (read-only), FastAPI, SimPy, Pydantic, Next.js / Vercel (simulation remote).

## How it meets the Forge requirement

OpsTwin for Jira is a Forge app (`apps/atlassian-forge`) with `jiraServiceManagement:queuePage` and `jira:projectPage`. Simulation and economics run on an external remote (`https://ops-twin.vercel.app`) authenticated with Forge Invocation Tokens. This is **not** Runs on Atlassian.

## Full description

Organizations are pressed to put AI into support and back office work. Making a single task faster does not necessarily shorten end-to-end time, raise completions, or repay the spend. Queues, downstream capacity, and whether released hours become cash decide the outcome.

OpsTwin is a **transformation decision laboratory**. Inside Jira, a team can ingest authorized operational evidence (Jira/JSM, CSV, manual configuration, or a synthetic demonstration), review mapping and assumptions, simulate current operations against hiring, AI-assisted processing, and hybrid automation, then evaluate illustrative finances. The product does not execute the transformation against live work.

**Who it is for:** ITSM and operations leaders, service delivery managers, AI transformation teams, consultants. Secondary: finance partners who need explicit assumptions rather than a single ROI number.

**What it demonstrated on the congested reference operation** (800 requests / 30 days, 1+1 staff, 12/40 minutes, 80 items × 8 paired runs, seed 20261127): mean cycle 733.9 min baseline, 138.4 with extra staff at both stages, 640.9 with AI on triage, 302.3 with 25% hybrid auto-complete. Resolution waiting dominates. Speeding the wrong stage does not fix the system. Full package: `research/codegeist/findings.md`.

**What it does not claim:** proven real-world ROI, accurate historical forecasting, enterprise multi-tenant certification, universal Jira workflow coverage, or autonomous optimization.

## Problem

Task-level automation cases ignore bottlenecks, contention, demand, implementation cost, and realization. Teams discover the mistake after they have already deployed.

## Solution

Simulate system-wide operational and financial consequences under declared assumptions, then decide.

## Atlassian integration

Read-only Jira/JSM ingest, project and principal authorization, minimized payloads, signed operational evidence for finance, native lab UX. Four input modes share the same Core model family.

## Architecture

```
Jira / JSM  →  Forge (asUser, read-only)  →  canonical snapshot
CSV / manual / synthetic                 →  validated inputs
        ↓
Calibration + assumption review
        ↓
Simulation engine (external remote, FIT)
        ↓
Paired transformation comparison → signed experiment evidence
        ↓
Economic evaluation + decision brief
```

Forge does not host the discrete-event engine.

## Innovation

Workflow tools help teams execute. OpsTwin helps them choose **which** operating model is worth executing. Differentiation is decision support before automation, not a claim that other categories never simulate.

## Competition-period vs pre-existing

The standalone OpsTwin simulation product predates Codegeist. During the competition the team built the isolated Forge app, FIT remote, operational snapshots, calibration, BYOD (Jira/CSV/manual), intervention adapters, native multi-scenario lab, signed evidence, and economic decision overlay. Do not describe the entire engine as a hackathon prototype.

## Challenges

Iframe automation vs Custom UI; five-ticket laboratory vs representative history; 20×2 vs 80×8 ranking instability; withheld ROI when period basis is missing; Git auto-deploy replacing a validated Vercel alias.

## Privacy and limitations

Read-only scopes. No comments/descriptions/attachments on the remote. HMAC signing secret is not in the client. Project GET is not issue-level access. See `docs/integrations/atlassian/SECURITY.md`.

## Future

Holdout-validated calibration on genuine history; second-site isolation. Not in this freeze: Excel, new topologies, Rovo agents, Marketplace, Devpost click.

## Installation

See `docs/codegeist/REVIEWER.md`.
