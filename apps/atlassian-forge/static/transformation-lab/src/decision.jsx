import {
  COLORS,
  decisionBriefText,
  decisionIsStale,
  decisionLifecycleState,
  economicsBoundToExperiment,
  financialClassification,
  financiallyAttractiveAlternative,
  formatMetric,
  portableAnalysis,
  suggestedFinancialEmphasis,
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
  objective,
  onAssumptions,
  onConstraints,
  onEvaluate,
  onExplore,
  onExploreParameter,
  onExploreStrategy,
}) {
  const currency = assumptions.currency;
  const bound = economicsBoundToExperiment(experiment, economics);
  const classified = financialClassification(economics, bound);
  const emphasis = new Set(suggestedFinancialEmphasis(objective));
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
          ["monthlyStaffCostPerFte", "Current staffing expenditure (per FTE-month)"],
          ["aiSubscriptionMonthly", "AI subscription / month"],
          ["aiCostPerAutomatedCase", "AI usage cost per automated case"],
          ["implementationCost", "AI implementation expenditure"],
          ["evaluationMonths", "Evaluation months"],
          ["realizationRate", "How much saved capacity becomes an actual financial saving? (0–1)"],
        ].map(([key, label]) => (
          <label key={key} className="stack">
            {emphasis.has(key) ? `${label} (relevant to your objective)` : label}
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
      {!bound ? (
        <p className="alert" role="alert">
          These financial figures belong to a different operational experiment identity, or the identity is missing. They are not shown as one evaluation.
        </p>
      ) : null}

      {economics.evidence && bound ? (
        <>
          <h3>Economic comparison</h3>
          <p>
            Measurement: {economics.evidence.measurementMode}. Fixed-workload analysis does not convert a finite experiment into annual ROI.
            Recurring-period analysis requires a valid monthly demand basis. Completions are comparable. Throughput and utilization
            are not used as cash denominators. Released hours are not cash. ROI is {economics.evidence.economicUncertainty.replaceAll("_", " ")}.
          </p>
          <p className="banner">{classified.explanation}</p>
          {classified.kind === "all_losses" ? (
            <p className="status" role="status">
              Highest-ranked intervention: {classified.leastUnfavorableId} (least financially unfavorable). That is not a financially attractive investment.
              You may still select an operationally beneficial intervention despite additional expenditure.
            </p>
          ) : null}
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
  sourceMode,
  assumptions,
  transform,
  assumptionsApproved,
  onDecision,
  onAcknowledge,
}) {
  const operational = strongestOperationalAlternative(experiment.evidence);
  const bound = economicsBoundToExperiment(experiment, economics);
  const financial = financiallyAttractiveAlternative(economics, bound);
  const classified = financialClassification(economics, bound);
  const stale = decisionIsStale(decision, calibration, experiment, economics);
  const lifecycle = decisionLifecycleState(decision, calibration, experiment, economics);
  const alternatives = [
    { id: "baseline", label: "Keep the current operation" },
    ...(experiment.evidence?.alternatives ?? [])
      .filter((item) => item.status === "valid")
      .map((item) => ({ id: item.alternativeId, label: item.interventionName ?? item.alternativeId })),
  ];
  const cards =
    preferences.decisionPriority === "financial"
      ? ["financial", "operational", "user"]
      : ["operational", "financial", "user"];

  function bind(patch) {
    onDecision({
      ...patch,
      objective: preferences.objective,
      baselineFingerprint: calibration.evidence?.modelFingerprint ?? null,
      experimentId: experiment.evidence?.experimentId ?? experiment.evidence?.experimentIdentity ?? null,
      economicEvaluationId: economics.evidence?.evaluationId ?? economics.evidence?.economicEvaluationId ?? null,
    });
  }

  function card(kind) {
    if (kind === "operational") {
      return (
        <div className="card" key="operational">
          <strong>Strongest modeled operational alternative</strong>
          {operational.id
            ? `${operational.label}${operational.inconclusive ? " — paired evidence inconclusive" : ""}`
            : "No valid alternative"}
        </div>
      );
    }
    if (kind === "financial") {
      return (
        <div className="card" key="financial">
          <strong>Financially attractive investment</strong>
          {financial.id
            ? `${financial.label}${financial.withheld ? " — ROI/payback withheld on this basis" : ""}`
            : classified.explanation}
        </div>
      );
    }
    return (
      <div className="card" key="user">
        <strong>Your selection</strong>
        {lifecycle === "requires_review" ? "Requires review — " : ""}
        {decision.selectedAlternativeId ?? "none yet"}
      </div>
    );
  }

  function downloadExport() {
    const payload = portableAnalysis({
      preferences,
      sourceMode,
      calibration,
      assumptionsApproved,
      transform,
      experiment,
      assumptions,
      economics,
      decision,
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "opstwin-analysis.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section>
      <h3>Decision workspace</h3>
      <p>
        You own the decision. OpsTwin does not select an alternative, execute operational changes, or treat a historical
        choice as newly validated after evidence changes. Session-only.
      </p>
      {stale ? (
        <p className="status" role="status">
          Decision state: requires review. Previous rationale is kept as reference and is not a current evidence-backed decision.
        </p>
      ) : (
        <p className="hint">Decision state: {lifecycle}.</p>
      )}

      <h3>Your objective</h3>
      <p>{preferences.objective ?? "No objective selected. This does not change modeled numbers."}</p>

      <h3>What the evidence indicates</h3>
      <p>
        Operational experiment {experiment.evidence?.experimentId ?? experiment.evidence?.experimentIdentity ?? "none"}.
        {experiment.status === "stale" ? " Operational results are outdated." : ""}
      </p>

      <h3>Operational assessment</h3>
      <p>
        {operational.id
          ? `${operational.label} has the lowest modeled mean cycle time${operational.inconclusive ? ", but paired evidence is inconclusive" : ""}.`
          : "No valid operational ranking."}{" "}
        This is not your decision.
      </p>

      <h3>Financial assessment</h3>
      <p>{classified.explanation}</p>
      {classified.kind === "all_losses" ? (
        <p>
          Least financially unfavorable intervention: {classified.leastUnfavorableId}. Maintaining the current operation
          is valid financially; it is not automatically recommended if service objectives fail.
        </p>
      ) : null}

      <h3>Trade-offs</h3>
      <p>
        Strongest operational, financially attractive, and user-selected alternatives are independent.
        {operational.id && financial.id && operational.id !== financial.id
          ? ` They currently differ (${operational.id} vs ${financial.id}).`
          : ""}
      </p>

      <h3>What could change the decision</h3>
      <p>
        Material supported levers: demand, staffing, AI coverage, realization mechanism, and evaluation basis. Changing
        financial assumptions reuses valid operational evidence. Changing the operation requires a new simulation.
      </p>

      <div className="grid">{cards.map(card)}</div>
      <fieldset className="stack">
        <legend>Your decision</legend>
        {alternatives.map((item) => (
          <label className="inline" key={item.id}>
            <input
              type="radio"
              name="user-decision"
              checked={decision.selectedAlternativeId === item.id && decision.decisionState === "selected"}
              onChange={() => bind({ selectedAlternativeId: item.id, decisionState: "selected" })}
            />
            {item.label}
          </label>
        ))}
        <label className="inline">
          <input
            type="radio"
            name="user-decision"
            checked={decision.decisionState === "investigate_further"}
            onChange={() => bind({ decisionState: "investigate_further", selectedAlternativeId: null })}
          />
          Investigate further
        </label>
        <label className="inline">
          <input
            type="radio"
            name="user-decision"
            checked={decision.decisionState === "no_intervention_justified"}
            onChange={() => bind({ decisionState: "no_intervention_justified", selectedAlternativeId: "baseline" })}
          />
          Maintain the current operation / no intervention
        </label>
        <label className="inline">
          <input
            type="radio"
            name="user-decision"
            checked={decision.decisionState === "pilot"}
            onChange={() => bind({ decisionState: "pilot" })}
          />
          Run a bounded pilot
        </label>
        <label className="inline">
          <input
            type="radio"
            name="user-decision"
            checked={decision.decisionState === "no_decision_yet"}
            onChange={() => bind({ decisionState: "no_decision_yet", selectedAlternativeId: null })}
          />
          No decision yet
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
      <button className="secondary" type="button" onClick={downloadExport}>
        Download portable analysis (JSON)
      </button>
      <p className="hint">The file is not trusted runtime evidence and cannot bypass authorization or validation.</p>
    </section>
  );
}
