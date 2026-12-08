# OpsTwin for Jira — privacy notice

Applies to the Atlassian Forge app **OpsTwin for Jira** (`ari:cloud:ecosystem::app/73670daa-a329-4491-8a96-89bf239b203b`) and its simulation remote at `https://ops-twin.vercel.app`. Last updated: 8 December 2026 (CE-1 revision).

## What the app reads

- Jira permissions requested: `read:jira-work`, `read:servicedesk-request`. The app does not write to Jira.
- When you choose **Connect your Jira project**, the app reads, as you, up to 40 issues from the current project in the window you select: issue key, created/resolved timestamps, status history, request type, priority and assignee.
- Issue summaries, descriptions, comments and attachments are not retrieved.

## What leaves Jira

Simulation and economics run on the OpsTwin remote, called through Forge Remote with a Forge Invocation Token. The remote receives:

- A minimized operational snapshot: case and event timestamps, status transitions, request type and priority references. Assignee account IDs are replaced in Forge with a pseudonym derived from the installation before anything is sent.
- For CSV uploads: only the columns you map (case ID, activity, timestamp, optional recorded work). Case IDs are replaced with `C0001`-style pseudonyms in your browser. Other columns, such as emails or comments, are not sent.
- Manual values and financial assumptions you enter.
- From the Forge platform: the installation, environment and project context and the Atlassian account ID of the user who made the request. These are used to check authorization and to bind signed results to that installation and user.

## What is stored, and for how long

- OpsTwin has no database and no persistent workspace. Analysis state lives in your browser tab and is lost when you refresh or leave.
- Signed result tokens are returned to your browser and checked on the next request. The remote does not keep them.
- OpsTwin's own remote logs are designed to record only operation names, durations, outcome codes, a correlation ID, a pseudonymous installation reference, and content hashes (fingerprints) of snapshots and models. They are not designed to record snapshot contents, CSV contents, financial inputs or account IDs. A hash is not the content, but it can show that the same data was submitted twice.
- **Hosting logs you should know about.** The remote runs on Vercel and the app runs on Atlassian Forge. Both platforms keep their own request and invocation logs (for example timestamps, request paths, status codes, and network metadata). Their retention is set by those providers and by the hosting plan, not by OpsTwin. OpsTwin cannot inspect all of these logs from here, cannot promise a fixed retention period for them, and cannot guarantee their deletion on request.
- If you download `opstwin-analysis.json`, that file is yours. It contains your analysis, not credentials or signing secrets.

## What the app does not do

No advertising, no profiling, no sale of data, no sharing with third parties beyond the hosting providers above, no training of AI models on your data, and no automated decisions. The app models scenarios; people decide.

## Your choices

- Use the synthetic demonstration or manual mode if you do not want project records to leave Jira.
- Uninstalling the app stops further access to your Jira site.
- OpsTwin keeps no analysis records after your browser session, so there is no OpsTwin workspace to delete. Platform logs held by Vercel or Atlassian are outside that statement (see above).

This notice describes how the software is built and operated. It is not a certification of compliance with any privacy law or standard.

## Contact and support

Support: https://github.com/RaulMermans/OpsTwin/issues

GitHub issues are **public**. Do not post Jira issue keys, customer names, email addresses, CSV contents, exported analysis files, screenshots with personal data, or anything else you would not publish. Describe the problem with synthetic or redacted examples.

For security reports, use private vulnerability reporting as described in [SECURITY.md](../../SECURITY.md), not a public issue.
