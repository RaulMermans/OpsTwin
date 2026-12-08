import { operationalInsights, principalFinding } from "./insights.js";
import {
  METRIC_ORDER,
  comparisonIsInconclusive,
  formatInterval,
  formatMetric,
  pairedImprovementCopy,
  strongestOperationalAlternative,
} from "./labState.js";
import {
  Callout,
  Disclosure,
  Empty,
  Pill,
  STRATEGY_LABELS,
  Swatch,
  fmtCount,
  fmtMinutes,
  fmtNumber,
  fmtPercent,
  fmtSignedMinutes,
  fmtSignedPercent,
  isNum,
  niceTicks,
  relative,
  scale,
} from "./ui.jsx";

const ORDER = ["baseline", "human-expansion", "ai-assisted", "hybrid"];
const POOLS = [
  ["triage-team", "Intake team"],
  ["resolution-team", "Specialist team"],
];
const STAGES = [
  ["triage", "Intake"],
  ["resolution", "Specialist resolution"],
];

function byId(evidence, id) {
  return evidence.alternatives?.find((item) => item.alternativeId === id) ?? null;
}

// One row per strategy, current operation first. Failed alternatives stay listed, never hidden.
function rowsFor(evidence) {
  const rows = [
    {
      id: "baseline",
      valid: true,
      system: evidence.baselineMetrics,
      stages: evidence.baselineStageMetrics,
      resources: evidence.baselineResourceMetrics,
    },
  ];
  for (const id of ORDER.slice(1)) {
    const alternative = byId(evidence, id);
    if (!alternative) continue;
    rows.push({
      id,
      valid: alternative.status === "valid",
      message: alternative.message,
      alternative,
      system: alternative.systemMetrics,
      stages: alternative.stageMetrics,
      resources: alternative.resourceMetrics,
    });
  }
  return rows;
}

function verdict(alternative, baseMean) {
  if (!alternative) return null;
  const mean = alternative.systemMetrics?.averageCycleTime?.mean;
  const interval = alternative.pairedCycleTime;
  if (interval?.lower === 0 && interval?.upper === 0) return { tone: "neutral", text: "No difference" };
  if (comparisonIsInconclusive(alternative)) return { tone: "warning", text: "Inconclusive" };
  if (isNum(interval?.upper) && interval.upper < 0) return { tone: "success", text: "Supported improvement" };
  if (isNum(interval?.lower) && interval.lower > 0) return { tone: "danger", text: "Slower than today" };
  if (isNum(mean) && isNum(baseMean) && Math.abs(mean - baseMean) < 1e-9) return { tone: "neutral", text: "No difference" };
  return { tone: "neutral", text: "No clear difference" };
}

function PairedChart({ rows }) {
  const items = rows.filter((row) => row.id !== "baseline" && row.valid && isNum(row.alternative?.pairedCycleTime?.lower));
  if (!items.length) return <p className="hint">Paired intervals were not returned for this experiment.</p>;
  const values = items.flatMap((row) => [row.alternative.pairedCycleTime.lower, row.alternative.pairedCycleTime.upper, 0]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.08 || 1;
  const width = 520;
  const left = 132;
  const right = 20;
  const rowHeight = 42;
  const height = items.length * rowHeight + 44;
  const x = scale(min - pad, max + pad, left, width - right);
  const ticks = niceTicks(min - pad, max + pad, 5);
  return (
    <figure style={{ margin: 0 }}>
      <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby="paired-title paired-desc">
        <title id="paired-title">Paired difference in mean cycle time versus the current operation</title>
        <desc id="paired-desc">
          {items
            .map((row) => `${STRATEGY_LABELS[row.id]}: ${fmtSignedMinutes(row.alternative.pairedCycleTime.mean)}, interval ${fmtSignedMinutes(row.alternative.pairedCycleTime.lower)} to ${fmtSignedMinutes(row.alternative.pairedCycleTime.upper)}`)
            .join("; ")}
        </desc>
        <g className="grid">
          {ticks.map((tick) => (
            <line key={tick} x1={x(tick)} x2={x(tick)} y1={8} y2={height - 28} />
          ))}
        </g>
        <line className="zero" x1={x(0)} x2={x(0)} y1={4} y2={height - 28} />
        <text x={x(0)} y={height - 6} textAnchor="middle" className="label-strong">no change</text>
        {ticks.filter((tick) => Math.abs(x(tick) - x(0)) > 30).map((tick) => (
          <text key={tick} x={x(tick)} y={height - 12} textAnchor="middle">{fmtSignedMinutes(tick)}</text>
        ))}
        {items.map((row, index) => {
          const y = 24 + index * rowHeight;
          const interval = row.alternative.pairedCycleTime;
          return (
            <g key={row.id}>
              <text x={0} y={y + 4} className="label-strong">{STRATEGY_LABELS[row.id]}</text>
              <line x1={x(interval.lower)} x2={x(interval.upper)} y1={y} y2={y} className={`stroke-${row.id}`} strokeWidth="4" strokeLinecap="round" />
              {isNum(interval.mean) ? <circle cx={x(interval.mean)} cy={y} r="6" className={`fill-${row.id}`} stroke="var(--surface)" strokeWidth="2" /> : null}
            </g>
          );
        })}
      </svg>
      <figcaption className="hint">
        Each bar is the 95% interval of the paired difference (same demand and seed in each run); the dot is the mean difference. Left of “no change” is faster.
        A bar that crosses “no change” is inconclusive. Overlapping separate intervals are not used as evidence.
      </figcaption>
    </figure>
  );
}

function CycleChart({ rows }) {
  const items = rows.filter((row) => row.valid && isNum(row.system?.averageCycleTime?.mean));
  const max = Math.max(...items.map((row) => row.system.p95CycleTime?.mean ?? row.system.averageCycleTime.mean), 1);
  const width = 520;
  const left = 132;
  const right = 96;
  const rowHeight = 48;
  const height = items.length * rowHeight + 30;
  const x = scale(0, max, left, width - right);
  const ticks = niceTicks(0, max, 4);
  return (
    <figure style={{ margin: 0 }}>
      <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby="cycle-title cycle-desc">
        <title id="cycle-title">Mean and 95th-percentile cycle time by alternative</title>
        <desc id="cycle-desc">
          {items.map((row) => `${STRATEGY_LABELS[row.id]}: mean ${fmtMinutes(row.system.averageCycleTime.mean)}, 95th percentile ${fmtMinutes(row.system.p95CycleTime?.mean)}`).join("; ")}
        </desc>
        <g className="grid">
          {ticks.map((tick) => (
            <line key={tick} x1={x(tick)} x2={x(tick)} y1={4} y2={height - 22} />
          ))}
        </g>
        {ticks.map((tick) => (
          <text key={tick} x={x(tick)} y={height - 6} textAnchor="middle">{fmtMinutes(tick)}</text>
        ))}
        {items.map((row, index) => {
          const y = 8 + index * rowHeight;
          const mean = row.system.averageCycleTime.mean;
          const p95 = row.system.p95CycleTime?.mean;
          return (
            <g key={row.id}>
              <text x={0} y={y + 14} className="label-strong">{STRATEGY_LABELS[row.id]}</text>
              <rect x={left} y={y} width={Math.max(1, x(mean) - left)} height={14} rx="2" className={`fill-${row.id}`} />
              <text x={x(mean) + 6} y={y + 11}>{fmtMinutes(mean)} mean</text>
              {isNum(p95) ? (
                <>
                  <rect x={left} y={y + 18} width={Math.max(1, x(p95) - left)} height={8} rx="2" className={`fill-${row.id}`} opacity="0.4" />
                  <text x={x(p95) + 6} y={y + 26}>{fmtMinutes(p95)} p95</text>
                </>
              ) : null}
            </g>
          );
        })}
      </svg>
      <figcaption className="hint">Thick bar: mean cycle time. Thin bar: 95th percentile (the slowest 5% of requests take longer).</figcaption>
    </figure>
  );
}

function Utilization({ rows }) {
  return (
    <div className="stack-sm">
      {POOLS.map(([pool, label]) => (
        <div key={pool} className="stack-sm">
          <h4>{label}</h4>
          {rows.filter((row) => row.valid).map((row) => {
            const value = row.resources?.[pool]?.utilization?.mean;
            return (
              <div className="meter" key={row.id}>
                <span className="row"><Swatch id={row.id} />{STRATEGY_LABELS[row.id]}</span>
                <span className="meter-track" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, (value ?? 0) * 100)}%`, background: `var(--series-${row.id === "baseline" ? "baseline" : row.id === "human-expansion" ? "human" : row.id === "ai-assisted" ? "ai" : "hybrid"})` }} />
                </span>
                <span className="meter-value">{fmtPercent(value)}</span>
              </div>
            );
          })}
        </div>
      ))}
      <p className="hint">Share of staffed time spent handling requests. High utilization alone is not a bottleneck; look at waiting time too.</p>
    </div>
  );
}

function ServiceTable({ rows }) {
  const lines = [
    ["Mean cycle time", (row) => fmtMinutes(row.system?.averageCycleTime?.mean)],
    ["95th-percentile cycle time", (row) => fmtMinutes(row.system?.p95CycleTime?.mean)],
    ...STAGES.map(([stage, label]) => [`Waiting before ${label.toLowerCase()}`, (row) => fmtMinutes(row.stages?.[stage]?.averageWaitingTime?.mean)]),
    ["Successful completions", (row) => fmtCount(row.system?.completedItems?.mean)],
    ["Unsuccessful outcomes", (row) => fmtCount(row.system?.terminallyFailedItems?.mean)],
    ["Within service target", (row) => fmtPercent(row.system?.slaAttainment?.mean)],
    ["Completions per hour", (row) => (isNum(row.system?.completionRate?.mean) ? fmtNumber(row.system.completionRate.mean * 60, 1) : "—")],
  ];
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable table">
      <table className="data">
        <thead>
          <tr>
            <th scope="col">Measure</th>
            {rows.map((row) => (
              <th scope="col" key={row.id}>{STRATEGY_LABELS[row.id]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.map(([label, render]) => (
            <tr key={label}>
              <td className="label">{label}</td>
              {rows.map((row) => (
                <td key={row.id}>{row.valid ? render(row) : "failed"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TechnicalEvidence({ evidence, rows, transform }) {
  const keys = [
    ["averageCycleTime", "Average cycle time (min)"],
    ["p95CycleTime", "p95 cycle time (min)"],
    ["completionRate", "Throughput (items/min)"],
    ["completedItems", "Successful completions"],
    ["terminallyFailedItems", "Unsuccessful outcomes"],
    ["slaAttainment", "SLA attainment (fraction)"],
  ];
  return (
    <Disclosure summary="Technical evidence" meta="full precision, identities, disclosures">
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable table">
        <table className="data">
          <caption>Simulation outputs (full precision)</caption>
          <thead>
            <tr>
              <th scope="col">Metric</th>
              {rows.map((row) => (
                <th scope="col" key={row.id}>{row.id}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {keys.map(([key, label]) => (
              <tr key={key}>
                <td className="label">{label}</td>
                {rows.map((row) => (
                  <td key={row.id}>{row.valid ? formatMetric(row.system?.[key]?.mean) : "failed"}</td>
                ))}
              </tr>
            ))}
            {STAGES.map(([stage]) => (
              <tr key={stage}>
                <td className="label">{stage} waiting (min) / queue length</td>
                {rows.map((row) => (
                  <td key={row.id}>
                    {row.valid ? `${formatMetric(row.stages?.[stage]?.averageWaitingTime?.mean)} / ${formatMetric(row.stages?.[stage]?.timeWeightedQueueLength?.mean)}` : "failed"}
                  </td>
                ))}
              </tr>
            ))}
            {POOLS.map(([pool]) => (
              <tr key={pool}>
                <td className="label">{pool} utilization</td>
                {rows.map((row) => (
                  <td key={row.id}>{row.valid ? formatMetric(row.resources?.[pool]?.utilization?.mean) : "failed"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable table">
        <table className="data">
          <caption>Paired comparison against the current operation</caption>
          <thead>
            <tr>
              <th scope="col">Alternative</th>
              <th scope="col">Paired cycle-time CI (min)</th>
              <th scope="col">Paired improvement</th>
              <th scope="col">Valid pairs</th>
            </tr>
          </thead>
          <tbody>
            {(evidence.alternatives ?? []).map((alternative) => (
              <tr key={alternative.alternativeId}>
                <td className="label">{alternative.interventionName}</td>
                <td>{alternative.status === "valid" ? formatInterval(alternative.pairedCycleTime) : alternative.message}</td>
                <td>{alternative.status === "valid" ? pairedImprovementCopy(alternative) : "unavailable"}</td>
                <td>{alternative.validPairedRunCount ?? "unavailable"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">{evidence.improvementInterpretation}</p>
      <dl className="facts">
        <dt>Baseline class</dt>
        <dd>{evidence.baselineClass}{evidence.exploratory ? " (exploratory)" : ""}</dd>
        <dt>Integrity</dt>
        <dd>{evidence.integrityStatus ?? "unavailable"}</dd>
        <dt>Experiment status</dt>
        <dd>{evidence.experimentStatus}</dd>
        <dt>Fixture</dt>
        <dd>{evidence.fixtureId ?? "none"}</dd>
        <dt>Experiment label</dt>
        <dd className="code">{evidence.experimentId}</dd>
        <dt>Experiment identity</dt>
        <dd className="code">{evidence.experimentIdentity ?? "none"}</dd>
        <dt>Model fingerprint</dt>
        <dd className="code">{evidence.calibratedModelFingerprint}</dd>
        <dt>Comparison hash</dt>
        <dd className="code">{evidence.comparisonBaselineHash ?? "not executed"}</dd>
        <dt>Execution</dt>
        <dd>{evidence.experiment?.itemCount} items × {evidence.experiment?.runCount} runs, seed {evidence.experiment?.baseSeed}</dd>
        <dt>Approximations</dt>
        <dd>{(evidence.approximations ?? []).join(", ") || "none"}</dd>
      </dl>
      <ul className="hint" style={{ margin: 0, paddingLeft: 18 }}>
        {(evidence.disclosures ?? []).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="hint">Current configuration: {transform.itemCount} items × {transform.runCount} replications. Refreshing Jira discards this session.</p>
    </Disclosure>
  );
}

export function ResultsPanel({ evidence, transform, objective, guided, compact = false, onGoToLab, onGoToInvestment }) {
  if (!evidence) {
    return (
      <Empty title="No results yet" action={onGoToLab ? <button className="primary" type="button" onClick={onGoToLab}>Go to Transformation Lab</button> : null}>
        Run an experiment in the Transformation Lab. This space never invents results.
      </Empty>
    );
  }
  const insights = operationalInsights(evidence);
  const finding = principalFinding(evidence, insights, objective);
  const rows = rowsFor(evidence);
  const baseMean = evidence.baselineMetrics?.averageCycleTime?.mean;
  const leader = strongestOperationalAlternative(evidence);
  const leaderAlt = leader.id ? byId(evidence, leader.id) : null;
  const leaderMean = leaderAlt?.systemMetrics?.averageCycleTime?.mean;
  const leaderImproves = isNum(leaderMean) && isNum(baseMean) && leaderMean < baseMean;
  const leaderVerdict = verdict(leaderAlt, baseMean);
  const explanations = insights.filter((item) => !["uncertain-improvement", "cycle-time-improvement", "no-meaningful-difference", "no-cycle-time-gain"].includes(item.category));
  const maxWait = Math.max(
    ...rows.filter((row) => row.valid).flatMap((row) => STAGES.map(([stage]) => row.stages?.[stage]?.averageWaitingTime?.mean ?? 0)),
    0,
  );
  const order = METRIC_ORDER[objective] ?? METRIC_ORDER.custom;
  const waitingFirst = order.indexOf("waiting") < order.indexOf("averageCycleTime");

  const cards = (
    <div className="cols" style={{ "--col-min": "220px" }}>
      {rows.map((row) => {
        const mean = row.system?.averageCycleTime?.mean;
        const change = relative(baseMean, mean);
        const v = row.id === "baseline" ? null : verdict(row.alternative, baseMean);
        return (
          <article className="alt-card" key={row.id} aria-label={STRATEGY_LABELS[row.id]}>
            <header><Swatch id={row.id} />{STRATEGY_LABELS[row.id]}</header>
            {row.valid ? (
              <>
                <span className="stat-value">{fmtMinutes(mean)}</span>
                <span className="stat-sub">
                  {row.id === "baseline" ? "mean cycle time today" : `${fmtSignedMinutes(mean - baseMean)} (${fmtSignedPercent(change)}) vs. today`}
                </span>
                {row.id === "baseline" ? <Pill tone="neutral" plain>Reference</Pill> : <Pill tone={v.tone}>{v.text}</Pill>}
                {row.id === "baseline" ? null : <span className="hint">{pairedImprovementCopy(row.alternative)}</span>}
              </>
            ) : (
              <Callout tone="danger">{row.message ?? "This alternative failed and is not shown as a result."}</Callout>
            )}
          </article>
        );
      })}
    </div>
  );

  if (compact) {
    return (
      <div className="stack">
        {cards}
        <PairedChart rows={rows} />
      </div>
    );
  }

  const cycleSection = (
    <section className="panel stack" key="cycle">
      <header>
        <h3>Cycle time</h3>
        <p>Time from arrival to completion. Mean and upper percentile, per alternative.</p>
      </header>
      <CycleChart rows={rows} />
    </section>
  );
  const pressureSection = (
    <section className="panel stack" key="pressure">
      <header>
        <h3>Staff load</h3>
        <p>Utilization of each team in each alternative.</p>
      </header>
      <Utilization rows={rows} />
    </section>
  );

  return (
    <div className="stack-lg">
      {evidence.experimentStatus === "partial" ? (
        <Callout tone="warning" title="Partial experiment">At least one alternative failed and is not shown as a successful result.</Callout>
      ) : null}
      {evidence.experimentStatus === "failed" ? <Callout tone="danger">The experiment did not produce a complete comparison.</Callout> : null}

      <section className="headline" data-tone={leaderVerdict?.tone === "success" ? "information" : leaderImproves ? "warning" : "neutral"} aria-label="Principal finding">
        <p className="eyebrow">Principal finding</p>
        <p className="statement">
          {leaderImproves
            ? `${STRATEGY_LABELS[leader.id]} has the lowest modeled mean cycle time: ${fmtMinutes(leaderMean)} vs. ${fmtMinutes(baseMean)} today (${fmtSignedPercent(relative(baseMean, leaderMean))}).`
            : "No alternative lowered mean cycle time in this experiment."}
        </p>
        <div className="row">
          {leaderVerdict ? <Pill tone={leaderVerdict.tone}>{leaderVerdict.text}</Pill> : null}
          <span className="hint">
            {leaderVerdict?.tone === "success"
              ? `${pairedImprovementCopy(leaderAlt)}; the paired interval excludes no change.`
              : leaderImproves
                ? "Paired runs disagree or the interval includes no change. This is not a recommendation."
                : "Keeping the current operation is a valid alternative."}
          </span>
        </div>
        {leaderImproves ? null : <p className="hint">{finding.text}</p>}
        {evidence.exploratory ? <p className="hint">Exploratory evidence: this is not a historically validated forecast of your operation.</p> : null}
      </section>

      <section className="section">
        <header>
          <h3>Alternatives at a glance</h3>
          <p>Mean cycle time and the paired-run verdict against your current operation. No alternative is ranked as universally best.</p>
        </header>
        {cards}
      </section>

      <div className="split-even">
        <section className="panel stack">
          <header>
            <h3>How certain is each difference?</h3>
            <p>Paired comparison: each run uses identical demand for today and the alternative.</p>
          </header>
          <PairedChart rows={rows} />
        </section>
        <section className="panel stack">
          <header>
            <h3>What explains the result</h3>
            <p>Deterministic observations that met OpsTwin's evidence thresholds.</p>
          </header>
          {explanations.length ? (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {explanations.map((item) => (
                <li key={item.text}>{item.text.charAt(0).toUpperCase() + item.text.slice(1)}</li>
              ))}
            </ul>
          ) : (
            <p className="hint">No operational constraint met the evidence thresholds in this experiment.</p>
          )}
          {maxWait < 0.1 ? (
            <Callout tone="information">
              <p>Requests barely wait in this experiment (every average wait is under 0.1 min), so cycle-time differences come from handling and routing, not queueing.</p>
            </Callout>
          ) : null}
        </section>
      </div>

      <div className="split-even">{waitingFirst ? [pressureSection, cycleSection] : [cycleSection, pressureSection]}</div>

      <section className="section">
        <header>
          <h3>Service measures</h3>
          <p>Readable precision. Exact values are in Technical evidence.</p>
        </header>
        <ServiceTable rows={rows} />
      </section>

      {onGoToInvestment ? (
        <div className="runbar">
          <div className="grow">
            <strong>Next: is any of this worth paying for?</strong>
            <div className="hint">An operational improvement is not automatically a good investment.</div>
          </div>
          <button className="primary btn-lg" type="button" onClick={onGoToInvestment}>Evaluate investment</button>
        </div>
      ) : null}

      <TechnicalEvidence evidence={evidence} rows={rows} transform={transform} />
      {guided ? null : <p className="hint">Metric order follows your question ({objective ?? "none"}); no returned measure is hidden.</p>}
    </div>
  );
}
