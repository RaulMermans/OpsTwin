# OpsTwin for Jira — architecture (competition)

```mermaid
flowchart TD
  jira[Jira / JSM]
  forge[Forge app<br/>Custom UI + resolvers]
  csv[CSV / manual / synthetic]
  snap[Canonical operational snapshot]
  cal[Calibration + assumption review]
  engine[Simulation remote<br/>ops-twin.vercel.app]
  cmp[Paired transformation comparison]
  tok[Signed experiment evidence]
  eco[Economic evaluation]
  brief[Decision brief]

  jira -->|asUser read-only FIT| forge
  forge --> snap
  csv --> snap
  snap --> cal
  cal -->|FIT, no browser model| engine
  engine --> cmp
  cmp --> tok
  tok --> eco
  eco --> brief
```

The discrete-event engine is **not** Forge-hosted. Forge Remote is compute egress to the existing FastAPI service. Core (`apps/simulation-api` minus `app/integrations`) must not import Forge modules.
