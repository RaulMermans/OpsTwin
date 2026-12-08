# OpsTwin for Jira — privacy notice

Applies to the Atlassian Forge app **OpsTwin for Jira** (`ari:cloud:ecosystem::app/73670daa-a329-4491-8a96-89bf239b203b`) and its simulation remote at `https://ops-twin.vercel.app`. Last updated: 8 December 2026.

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

## What is stored

- The app has no database and no persistent workspace. Analysis state lives in your browser tab and is lost when you refresh or leave.
- Signed result tokens are returned to your browser and checked on the next request. The remote does not keep them.
- Remote application logs record operation names, durations, outcome codes, a correlation ID and an installation reference. They do not record snapshot contents, CSV contents, financial inputs or account IDs.
- The remote is hosted on Vercel. Vercel keeps its own platform request logs under its own policies. OpsTwin does not configure additional retention.
- If you download `opstwin-analysis.json`, that file is yours. It contains your analysis, not credentials or signing secrets.

## What the app does not do

No advertising, no profiling, no sale or sharing of data with third parties beyond the hosting provider above, no training of AI models on your data, and no automated decisions. The app models scenarios; people decide.

## Your choices

Use the synthetic demonstration or manual mode if you do not want project records to leave Jira. Uninstalling the app stops all access. Because nothing is persisted, there is nothing to delete on the OpsTwin side after your session ends.

## Contact and support

Open an issue at https://github.com/RaulMermans/OpsTwin/issues. For security reports, follow [SECURITY.md](../../SECURITY.md).
