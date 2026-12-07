import {
  COLORS,
  decisionBriefText,
  decisionIsStale,
  economicsBoundToExperiment,
  financiallyAttractiveAlternative,
  formatMetric,
  strongestOperationalAlternative,
} from "./labState.js";

const COLUMNS = [
  { id: "baseline", label: "Human-only" },
  { id: "human-expansion", label: "Human expansion" },
  { id: "ai-assisted", label: "AI-assisted" },
  { id: "hybrid", label: "Hybrid" },
];

function byId(strategies, id) {
  return strategies?.find((item) => item.strategyId === id) ?? null;
}

function money(value, currency) {
  if (value == null || Number.isNaN(value)) return "unavailable";
  return `${formatMetric(value, 0)} ${currency}`;
}

function ratio(value) {
  if (value == null || Number.isNaN(value)) return "unavailable";
  return `${(value * 100).toFixed(1)}%`;
}

function payback(row) {
  if (!row) return "unavailable";
  if (row.paybackStatus === "no_payback") return "no payback";
  if (row.paybackStatus === "not_applicable") return "not applicable";
  if (row.paybackMonths == null) return "unavailable";
  return `${formatMetric(row.paybackMonths, 1)} months`;
}

function stateLabel(value) {
  return (value ?? "insufficient_evidence_for_a_decision").replaceAll("_", " ");
}

export function DecisionPanel({
  experiment,
  economics,
  assumptions,
  constraints,
  exploreParameter,
  exploreStrategy,
  onAssumptions,
  onConstraints,
  onEvaluate,
  onExplore,
  onExploreParameter,
  onExploreStrategy,
}) {
  const currency = assumptions.currency;
  const strategies = economics.evidence?.strategies;
  const costs = (strategies ?? [])
    .map((item) => item.totalModeledCost)
    .filter((value) => Number.isFinite(value));
  const maxCost = Math.max(...costs, 1);
  const points = economics.evidence?.breakEven?.points ?? [];
  const maxAbs = Math.max(...points.map((item) => Math.abs(item.netBenefit ?? 0)), 1);

  return (
    <section>
      <h3>Economic assumptions</h3>
      <p>
        Financial assumptions are explicit and owned by you. Changing only these values recomputes economics without rerunning the
        simulation. Fixed-workload mode does not convert a finite experiment into annual savings. Released hours are not cash.
      </p>
      <label className="stack">
        Evaluation basis
        <select
          value={assumptions.evaluationBasis}
          onChange={(event) => onAssumptions({ evaluationBasis: event.target.value })}
        >
          <option value="fixed_workload">Fixed workload — do not annualize</option>
          <option value="recurring_period">Recurring period — requires monthly demand</option>
        </select>
      </label>
      <div className="grid">
        {[
          ["expectedDemandPerMonth", "Expected demand / month"],
          ["monthlyStaffCostPerFte", "Staff cost per FTE-month"],
          ["aiSubscriptionMonthly", "AI subscription / month"],
          ["aiCostPerAutomatedCase", "AI cost per automated case"],
          ["implementationCost", "Implementation expenditure"],
          ["evaluationMonths", "Evaluation months"],
          ["realizationRate", "Realization rate (0–1)"],
        ].map(([key, label]) => (
          <label key={key} className="stack">
            {label}
            <input
              type="number"
              min="0"
              step="any"
              value={assumptions[key]}
              onChange={(event) => onAssumptions({ [key]: Number(event.target.value) })}
            />
          </label>
        ))}
        <label className="stack">
          Realization mechanism
          <select
            value={assumptions.realizationMechanism}
            onChange={(event) => onAssumptions({ realizationMechanism: event.target.value })}
          >
            <option value="none">None — do not treat time savings as cash</option>
            <option value="avoided_hiring">Avoided hiring</option>
            <option value="reduced_overtime">Reduced overtime</option>
            <option value="reduced_outsourcing">Reduced outsourcing</option>
            <option value="realizable_payroll_reduction">Realizable payroll reduction</option>
          </select>
        </label>
        <label className="inline">
          <input
            type="checkbox"
            checked={assumptions.valueReleasedCapacity}
            onChange={(event) => onAssumptions({ valueReleasedCapacity: event.target.checked })}
          />
          Show theoretical value of released capacity (not cash)
        </label>
      </div>

      <h3>Decision constraints</h3>
      <div className="grid">
        {[
          ["maximumImplementationCost", "Max implementation"],
          ["maximumRecurringMonthly", "Max extra monthly spend"],
          ["maximumCycleTime", "Max cycle time (min)"],
          ["minimumCompletions", "Min completions"],
          ["maximumPaybackMonths", "Max payback (months)"],
        ].map(([key, label]) => (
          <label key={key} className="stack">
            {label}
            <input
              type="number"
              min="0"
              step="any"
              value={constraints[key]}
              onChange={(event) => onConstraints({ [key]: event.target.value })}
            />
          </label>
        ))}
      </div>

      <button className="primary" type="button" onClick={onEvaluate} disabled={economics.status === "running"}>
        {economics.status === "running" ? "Evaluating economics…" : "Evaluate investment"}
      </button>
      {economics.message ? (
        <p className={economics.status === "failed" ? "alert" : "status"} role={economics.status === "failed" ? "alert" : "status"}>
          {economics.message}
        </p>
      ) : null}
      {experiment.status === "stale" ? (
        <p className="status">Operational results are stale. Recalculate economics only after rerunning the experiment.</p>
      ) : null}
      {!economicsBoundToExperiment(experiment, economics) ? (
        <p className="alert" role="alert">
          These financial figures belong to a different operational experiment identity. They are not shown as one evaluation.
        </p>
      ) : null}

      {economics.evidence && economicsBoundToExperiment(experiment, economics) ? (
        <>
          <h3>Economic comparison</h3>
          <p>
            Measurement: {economics.evidence.measurementMode}. Completions are comparable. Throughput and utilization
            are not used as cash denominators. ROI is {economics.evidence.economicUncertainty.replaceAll("_", " ")}.
          </p>
          <table className="compare">
            <thead>
              <tr>
                <th>Metric</th>
                {COLUMNS.map((column) => (
                  <th key={column.id}>{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Operating expenditure", (row) => money(row?.existingOperatingExpenditure, currency)],
                ["Incremental AI expenditure", (row) => money(row?.incrementalAiCost, currency)],
                ["Implementation", (row) => money(row?.oneTimeImplementationExpenditure, currency)],
                ["Cost / successful case", (row) => money(row?.costPerSuccessfulCompletion, currency)],
                ["Released hours", (row) => (row?.releasedHumanHours == null ? "unavailable" : formatMetric(row.releasedHumanHours))],
                ["Realizable cash benefit", (row) => money(row?.realizableCashBenefit, currency)],
                ["Net benefit", (row) => money(row?.netBenefit, currency)],
                ["ROI", (row) => ratio(row?.roi)],
                ["Payback", payback],
                ["Decision", (row) => stateLabel(row?.decisionState)],
              ].map(([label, render]) => (
                <tr key={label}>
                  <td>{label}</td>
                  {COLUMNS.map((column) => (
                    <td key={column.id}>{render(byId(strategies, column.id))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <h3>Cost versus cycle time</h3>
          {(strategies ?? [])
            .filter((item) => item.totalModeledCost != null && item.averageCycleTime != null)
            .map((item) => (
              <div className="bar-row" key={item.strategyId}>
                <span>{item.strategyId}</span>
                <div className="bar">
                  <span
                    style={{
                      width: `${(item.totalModeledCost / maxCost) * 100}%`,
                      background: COLORS[item.strategyId] ?? "#44546F",
                    }}
                  />
                </div>
                <span>
                  {money(item.totalModeledCost, currency)} / {formatMetric(item.averageCycleTime)} min
                </span>
              </div>
            ))}

          <h3>Break-even Explorer</h3>
          <p>Financial-only. Select the strategy first. AI subscription sensitivity is unavailable for hiring-only strategies.</p>
          <label className="stack">
            Strategy
            <select value={exploreStrategy} onChange={(event) => onExploreStrategy(event.target.value)}>
              <option value="human-expansion">Human capacity expansion</option>
              <option value="ai-assisted">AI-assisted processing</option>
              <option value="hybrid">Hybrid automation</option>
            </select>
          </label>
          <label className="stack">
            Parameter
            <select value={exploreParameter} onChange={(event) => onExploreParameter(event.target.value)}>
              <option value="aiSubscriptionMonthly">AI subscription / month</option>
              <option value="implementationCost">Implementation expenditure</option>
              <option value="realizationRate">Realization rate</option>
              <option value="monthlyStaffCostPerFte">Staff cost per FTE-month</option>
              <option value="aiCostPerAutomatedCase">AI cost per automated case</option>
            </select>
          </label>
          <button className="secondary" type="button" onClick={onExplore} disabled={economics.status === "running"}>
            Evaluate break-even range
          </button>
          {economics.evidence.breakEven ? (
            <>
              <p>
                {economics.evidence.breakEven.explanation} Status:{" "}
                {economics.evidence.breakEven.thresholdStatus.replaceAll("_", " ")}
                {economics.evidence.breakEven.threshold != null
                  ? ` (about ${formatMetric(economics.evidence.breakEven.threshold, 2)})`
                  : ""}
                . Operational evidence was reused: {String(economics.evidence.breakEven.reusedOperationalEvidence)}.
              </p>
              <svg viewBox="0 0 320 120" width="100%" height="120" role="img" aria-label="Net benefit across the selected financial parameter">
                <line x1="20" y1="60" x2="300" y2="60" stroke="#dcdfe4" />
                {points.map((point, index) => {
                  const x = 20 + (index / Math.max(points.length - 1, 1)) * 280;
                  const y = 60 - ((point.netBenefit ?? 0) / maxAbs) * 50;
                  return <circle key={point.parameterValue} cx={x} cy={y} r="4" fill="#0c66e4" />;
                })}
              </svg>
            </>
          ) : null}

          <h3>Decision brief</h3>
          <pre className="brief">{decisionBriefText(economics.evidence.brief)}</pre>
        </>
      ) : economics.evidence ? null : (
        <p>Run a valid transformation experiment, then evaluate investment on that evidence.</p>
      )}
    </section>
  );
}

export function DecisionWorkspace({
  preferences,
  decision,
  calibration,
  experiment,
  economics,
  onDecision,
  onAcknowledge,
}) {
  const operational = strongestOperationalAlternative(experiment.evidence);
  const financial = financiallyAttractiveAlternative(economics);
  const stale = decisionIsStale(decision, calibration, experiment, economics);
  const bound = economicsBoundToExperiment(experiment, economics);
  const alternatives = [
    { id: "baseline", label: "Keep the current operation" },
    ...(experiment.evidence?.alternatives ?? [])
      .filter((item) => item.status === "valid")
      .map((item) => ({ id: item.alternativeId, label: item.interventionName ?? item.alternativeId })),
  ];
  const cards =
    preferences.decisionPriority === "financial"
      ? ["financial", "operational", "user"]
      : preferences.decisionPriority === "operational"
        ? ["operational", "financial", "user"]
        : ["operational", "financial", "user"];

  function card(kind) {
    if (kind === "operational") {
      return (
        <div className="card" key="operational">
          <strong>Strongest operational alternative</strong>
          {operational.id
            ? `${operational.label}${operational.inconclusive ? " — paired evidence inconclusive" : ""}`
            : "No valid alternative"}
        </div>
      );
    }
    if (kind === "financial") {
      return (
        <div className="card" key="financial">
          <strong>Financially attractive alternative</strong>
          {!bound
            ? "Not shown: economics are bound to a different experiment."
            : financial.id
              ? `${financial.label}${financial.withheld ? " — ROI/payback withheld on this basis" : ""}`
              : "No cash ranking until investment is evaluated"}
        </div>
      );
    }
    return (
      <div className="card" key="user">
        <strong>Your selection</strong>
        {decision.selectedAlternativeId ?? "none yet"}
      </div>
    );
  }

  return (
    <section>
      <h3>Decision workspace</h3>
      <p>
        You own the decision. OpsTwin does not select an alternative. This record is session-only and does not change
        evidence.
      </p>
      {stale ? (
        <p className="status" role="status">
          The decision record is stale because the baseline, experiment, or economic evaluation changed.
        </p>
      ) : null}
      <div className="grid">{cards.map(card)}</div>
      <p>
        Objective: {preferences.objective ?? "not selected"}. Baseline fingerprint:{" "}
        {calibration.evidence?.modelFingerprint ?? "none"}.
      </p>
      <fieldset className="stack">
        <legend>Your choice</legend>
        {alternatives.map((item) => (
          <label className="inline" key={item.id}>
            <input
              type="radio"
              name="user-decision"
              checked={decision.selectedAlternativeId === item.id}
              onChange={() =>
                onDecision({
                  selectedAlternativeId: item.id,
                  decisionState: "selected",
                  objective: preferences.objective,
                  baselineFingerprint: calibration.evidence?.modelFingerprint ?? null,
                  experimentId: experiment.evidence?.experimentId ?? experiment.evidence?.experimentIdentity ?? null,
                  economicEvaluationId: economics.evidence?.evaluationId ?? null,
                })
              }
            />
            {item.label}
          </label>
        ))}
        <label className="inline">
          <input
            type="radio"
            name="user-decision"
            checked={decision.decisionState === "investigate_further"}
            onChange={() => onDecision({ decisionState: "investigate_further", selectedAlternativeId: null })}
          />
          Investigate further
        </label>
        <label className="inline">
          <input
            type="radio"
            name="user-decision"
            checked={decision.decisionState === "no_intervention_justified"}
            onChange={() => onDecision({ decisionState: "no_intervention_justified", selectedAlternativeId: "baseline" })}
          />
          No intervention justified
        </label>
      </fieldset>
      <label className="stack">
        Rationale
        <textarea rows="3" value={decision.userRationale} onChange={(event) => onDecision({ userRationale: event.target.value })} />
      </label>
      <label className="inline">
        <input type="checkbox" checked={decision.acknowledgedLimitations.includes("exploratory")} onChange={(event) => onAcknowledge(event.target.checked)} />
        I acknowledge exploratory limits, withheld ROI where applicable, and that inconclusive comparisons are not recommendations.
      </label>
    </section>
  );
}
