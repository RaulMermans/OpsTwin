import {
  decisionBriefText,
  decisionEvidenceBinding,
  decisionIsStale,
  decisionLifecycleState,
  experimentIdentityOf,
  economicsBoundToExperiment,
  financialClassification,
  financiallyAttractiveAlternative,
  formatMetric,
  OBJECTIVES,
  portableAnalysis,
  suggestedFinancialEmphasis,
  strongestOperationalAlternative,
} from "./labState.js";
import {
  Busy,
  Callout,
  Disclosure,
  Empty,
  NumberField,
  Pill,
  STRATEGY_LABELS,
  Segmented,
  SpaceHead,
  Swatch,
  fmtMinutes,
  fmtMoney,
  fmtNumber,
  fmtPercent,
  fmtSignedPercent,
  isNum,
  niceTicks,
  relative,
  scale,
} from "./ui.jsx";

const ORDER = ["baseline", "human-expansion", "ai-assisted", "hybrid"];

const DECISION_STATE_LABELS = {
  economically_attractive_under_current_assumptions: { tone: "success", text: "Financially attractive" },
  suitable_for_controlled_pilot_evaluation: { tone: "discovery", text: "Pilot candidate" },
  dominated_by_another_modeled_strategy: { tone: "neutral", text: "Dominated by another option" },
  insufficient_evidence_for_a_decision: { tone: "neutral", text: "Insufficient evidence" },
};

const EXPLORE_PARAMETERS = {
  aiSubscriptionMonthly: "AI subscription per month",
  implementationCost: "Implementation expenditure",
  realizationRate: "Realization rate",
  monthlyStaffCostPerFte: "Staff cost per FTE-month",
  aiCostPerAutomatedCase: "AI cost per automated case",
};

function label(id) {
  return STRATEGY_LABELS[id] ?? id;
}

function withLabels(text) {
  return Object.entries(STRATEGY_LABELS).reduce(
    (current, [id, name]) => current.replace(new RegExp(`(^|\\s)${id}(?=\\s|$)`, "g"), `$1${name}`),
    text ?? "",
  );
}

function stateLabel(value) {
  return DECISION_STATE_LABELS[value] ?? { tone: "neutral", text: (value ?? "unavailable").replaceAll("_", " ") };
}

function payback(row) {
  if (!row) return "—";
  if (row.paybackStatus === "no_payback") return "No payback";
  if (row.paybackStatus === "not_applicable") return "Withheld";
  if (row.paybackMonths == null) return "—";
  return `${fmtNumber(row.paybackMonths, 1)} months`;
}

function CostChart({ strategies, currency }) {
  const items = strategies.filter((item) => isNum(item.totalModeledCost) && isNum(item.averageCycleTime));
  if (items.length < 2) return null;
  const width = 520;
  const height = 300;
  const margin = { left: 72, right: 24, top: 16, bottom: 44 };
  const xs = items.map((item) => item.averageCycleTime);
  const ys = items.map((item) => item.totalModeledCost);
  const xPad = (Math.max(...xs) - Math.min(...xs)) * 0.2 || 1;
  const yPad = (Math.max(...ys) - Math.min(...ys)) * 0.2 || 1;
  const xMin = Math.max(0, Math.min(...xs) - xPad);
  const xMax = Math.max(...xs) + xPad;
  const yMin = Math.max(0, Math.min(...ys) - yPad);
  const yMax = Math.max(...ys) + yPad;
  const x = scale(xMin, xMax, margin.left, width - margin.right);
  const y = scale(yMin, yMax, height - margin.bottom, margin.top);
  return (
    <figure style={{ margin: 0 }}>
      <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby="cost-title cost-desc">
        <title id="cost-title">Modeled operating cost against mean cycle time</title>
        <desc id="cost-desc">
          {items.map((item) => `${label(item.strategyId)}: ${fmtMinutes(item.averageCycleTime)}, ${fmtMoney(item.totalModeledCost, currency)}`).join("; ")}
        </desc>
        <g className="grid">
          {niceTicks(xMin, xMax, 5).map((tick) => (
            <line key={`x${tick}`} x1={x(tick)} x2={x(tick)} y1={margin.top} y2={height - margin.bottom} />
          ))}
          {niceTicks(yMin, yMax, 4).map((tick) => (
            <line key={`y${tick}`} x1={margin.left} x2={width - margin.right} y1={y(tick)} y2={y(tick)} />
          ))}
        </g>
        {niceTicks(xMin, xMax, 5).map((tick) => (
          <text key={`xl${tick}`} x={x(tick)} y={height - margin.bottom + 16} textAnchor="middle">{fmtMinutes(tick)}</text>
        ))}
        {niceTicks(yMin, yMax, 4).map((tick) => (
          <text key={`yl${tick}`} x={margin.left - 8} y={y(tick) + 4} textAnchor="end">{fmtMoney(tick, currency)}</text>
        ))}
        <text x={(margin.left + width - margin.right) / 2} y={height - 6} textAnchor="middle" className="label-strong">Mean cycle time → slower</text>
        <text x={14} y={(margin.top + height - margin.bottom) / 2} textAnchor="middle" className="label-strong" transform={`rotate(-90 14 ${(margin.top + height - margin.bottom) / 2})`}>
          Operating cost → higher
        </text>
        {items.map((item, index) => {
          const same = items.filter((other) => Math.abs(x(other.averageCycleTime) - x(item.averageCycleTime)) < 4 && Math.abs(y(other.totalModeledCost) - y(item.totalModeledCost)) < 4);
          const first = same[0] === item;
          const cx = x(item.averageCycleTime);
          const anchor = cx > width * 0.65 ? "end" : "start";
          return (
            <g key={item.strategyId}>
              <circle cx={cx + (same.indexOf(item) * 6)} cy={y(item.totalModeledCost)} r="7" className={`fill-${item.strategyId}`} stroke="var(--surface)" strokeWidth="2" />
              {first ? (
                <text x={anchor === "end" ? cx - 12 : cx + 12} y={y(item.totalModeledCost) - 10} textAnchor={anchor} className="label-strong">
                  {same.map((other) => label(other.strategyId)).join(" = ")}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <figcaption className="hint">
        Both axes describe the same simulated workload. Cost is modeled operating expenditure for that workload; it excludes one-time implementation,
        which is shown separately in the table. Lower-left is faster and cheaper to run.
      </figcaption>
    </figure>
  );
}

function BreakEvenChart({ breakEven, currency, parameter }) {
  const points = breakEven?.points ?? [];
  if (!points.length) return null;
  const width = 520;
  const height = 240;
  const margin = { left: 76, right: 20, top: 16, bottom: 44 };
  const xs = points.map((point) => point.parameterValue);
  const ys = [...points.map((point) => point.netBenefit ?? 0), 0];
  const yPad = (Math.max(...ys) - Math.min(...ys)) * 0.15 || Math.abs(ys[0]) * 0.2 || 1;
  const x = scale(Math.min(...xs), Math.max(...xs), margin.left, width - margin.right);
  const y = scale(Math.min(...ys) - yPad, Math.max(...ys) + yPad, height - margin.bottom, margin.top);
  const isRate = parameter === "realizationRate";
  const fmtX = (value) => (isRate ? fmtPercent(value) : fmtMoney(value, currency));
  const path = points.map((point, index) => `${index ? "L" : "M"}${x(point.parameterValue)},${y(point.netBenefit ?? 0)}`).join(" ");
  return (
    <figure style={{ margin: 0 }}>
      <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby="be-title be-desc">
        <title id="be-title">Net benefit across {EXPLORE_PARAMETERS[parameter] ?? parameter}</title>
        <desc id="be-desc">{points.map((point) => `${fmtX(point.parameterValue)}: ${fmtMoney(point.netBenefit, currency)}`).join("; ")}</desc>
        <g className="grid">
          {niceTicks(Math.min(...ys) - yPad, Math.max(...ys) + yPad, 4).map((tick) => (
            <line key={tick} x1={margin.left} x2={width - margin.right} y1={y(tick)} y2={y(tick)} />
          ))}
        </g>
        {niceTicks(Math.min(...ys) - yPad, Math.max(...ys) + yPad, 4).map((tick) => (
          <text key={tick} x={margin.left - 8} y={y(tick) + 4} textAnchor="end">{fmtMoney(tick, currency)}</text>
        ))}
        <line className="zero" x1={margin.left} x2={width - margin.right} y1={y(0)} y2={y(0)} />
        <text x={width - margin.right} y={y(0) - 6} textAnchor="end" className="label-strong">break-even</text>
        {points.filter((_, index) => index % 2 === 0 || points.length <= 5).map((point) => (
          <text key={point.parameterValue} x={x(point.parameterValue)} y={height - margin.bottom + 16} textAnchor="middle">{fmtX(point.parameterValue)}</text>
        ))}
        {isNum(breakEven.currentValue) ? (
          <g>
            <line x1={x(breakEven.currentValue)} x2={x(breakEven.currentValue)} y1={margin.top} y2={height - margin.bottom} stroke="var(--text-subtle)" strokeDasharray="2 3" />
            <text x={x(breakEven.currentValue) + 4} y={margin.top + 10}>your value</text>
          </g>
        ) : null}
        <path d={path} fill="none" stroke="var(--link)" strokeWidth="2" />
        {points.map((point) => (
          <circle key={point.parameterValue} cx={x(point.parameterValue)} cy={y(point.netBenefit ?? 0)} r="3.5" fill="var(--link)" />
        ))}
        <text x={(margin.left + width - margin.right) / 2} y={height - 6} textAnchor="middle" className="label-strong">{EXPLORE_PARAMETERS[parameter] ?? parameter}</text>
      </svg>
    </figure>
  );
}

export function DecisionPanel({
  experiment,
  economics,
  assumptions,
  constraints,
  exploreParameter,
  exploreStrategy,
  exploreRange,
  objective,
  guided,
  onAssumptions,
  onConstraints,
  onEvaluate,
  onExplore,
  onExploreParameter,
  onExploreStrategy,
  onGoToDecision,
}) {
  const currency = assumptions.currency;
  const bound = economicsBoundToExperiment(experiment, economics);
  const classified = financialClassification(economics, bound);
  const emphasis = new Set(suggestedFinancialEmphasis(objective));
  const strategies = [...(economics.evidence?.strategies ?? [])].sort((a, b) => ORDER.indexOf(a.strategyId) - ORDER.indexOf(b.strategyId));
  const pilots = strategies.filter((item) => item.decisionState === "suitable_for_controlled_pilot_evaluation");
  const withheldNotes = [...new Set(strategies.flatMap((item) => item.notes ?? []).filter((note) => /withheld|not cash|omitted/i.test(note)))];
  const recurring = assumptions.evaluationBasis === "recurring_period";
  const focus = (key) => (emphasis.has(key) ? " · relevant to your question" : "");
  const ran = economics.explore;

  if (!experiment.evidence) {
    return (
      <div className="stack-lg">
        <SpaceHead eyebrow="Investment" title="Is it worth paying for?" />
        <Empty title="Run an experiment first">Financial figures are only computed on signed results of a current operational experiment.</Empty>
      </div>
    );
  }

  const rowsSpec = [
    ["group", "Expenditure"],
    ["Operating expenditure", (row) => fmtMoney(row?.existingOperatingExpenditure, currency), "Modeled cost of running this workload."],
    ["Additional staffing", (row) => fmtMoney(row?.incrementalStaffingCost, currency)],
    ["Additional AI cost", (row) => fmtMoney(row?.incrementalAiCost, currency)],
    ["One-time implementation", (row) => fmtMoney(row?.oneTimeImplementationExpenditure, currency)],
    ["Cost per successful request", (row) => fmtMoney(row?.costPerSuccessfulCompletion, currency)],
    ["group", "Capacity"],
    ["Released staff hours", (row) => (isNum(row?.releasedHumanHours) ? `${fmtNumber(row.releasedHumanHours, 1)} h` : "—"), "Time freed up. Not cash unless you choose how it is realized."],
    ["group", "Cash"],
    ["Realizable cash benefit", (row) => fmtMoney(row?.realizableCashBenefit, currency)],
    ["Net financial benefit", (row) => fmtMoney(row?.netBenefit, currency), "Realizable cash minus additional and one-time expenditure."],
    ["group", "Return"],
    ["ROI", (row) => (isNum(row?.roi) ? fmtPercent(row.roi, 1) : "Withheld")],
    ["Payback", payback],
  ];

  return (
    <div className="stack-lg">
      <SpaceHead eyebrow="Investment" title="Is it worth paying for?">
        Financial assumptions are yours. Changing them recomputes economics on the same signed operational evidence, without rerunning the simulation.
      </SpaceHead>
      {experiment.status === "stale" ? <Callout tone="warning">Operational results are outdated. Rerun the experiment before evaluating economics.</Callout> : null}
      {!bound ? (
        <Callout tone="danger" title="Not shown as one evaluation">
          These financial figures belong to a different operational experiment, or the identity is missing.
        </Callout>
      ) : null}

        <section className="panel stack" aria-label="Financial assumptions">
          <header>
            <h3>Your financial assumptions</h3>
            <p>Owned by you. Values in {currency}.</p>
          </header>
          <Segmented
            legend="Evaluation basis"
            name="basis"
            value={assumptions.evaluationBasis}
            options={[
              { value: "fixed_workload", label: "Fixed workload" },
              { value: "recurring_period", label: "Recurring period" },
            ]}
            onChange={(value) => onAssumptions({ evaluationBasis: value })}
            hint={
              recurring
                ? "Scales per-request results to your expected monthly demand. Needed for ROI and payback."
                : "Costs only the simulated workload. Not annualized, so ROI and payback are withheld."
            }
          />
          <div className="cols" style={{ "--col-min": "220px" }}>
          <NumberField id="eco-demand" label={`Expected demand per month${focus("expectedDemandPerMonth")}`} unit="requests" value={assumptions.expectedDemandPerMonth} onChange={(v) => onAssumptions({ expectedDemandPerMonth: v })} hint={recurring ? null : "Used only on a recurring-period basis."} />
          <NumberField id="eco-staff" label={`Staff cost per FTE-month${focus("monthlyStaffCostPerFte")}`} unit={currency} value={assumptions.monthlyStaffCostPerFte} onChange={(v) => onAssumptions({ monthlyStaffCostPerFte: v })} />
          <NumberField id="eco-sub" label={`AI subscription per month${focus("aiSubscriptionMonthly")}`} unit={currency} value={assumptions.aiSubscriptionMonthly} onChange={(v) => onAssumptions({ aiSubscriptionMonthly: v })} />
          <NumberField id="eco-case" label={`AI cost per automated request${focus("aiCostPerAutomatedCase")}`} unit={currency} value={assumptions.aiCostPerAutomatedCase} onChange={(v) => onAssumptions({ aiCostPerAutomatedCase: v })} />
          <NumberField id="eco-impl" label={`One-time AI implementation${focus("implementationCost")}`} unit={currency} value={assumptions.implementationCost} onChange={(v) => onAssumptions({ implementationCost: v })} />
          <NumberField id="eco-months" label="Evaluation period" unit="months" value={assumptions.evaluationMonths} onChange={(v) => onAssumptions({ evaluationMonths: v })} />
          <label className="field">
            <span className="field-label">How released time becomes cash{focus("realizationMechanism")}</span>
            <select value={assumptions.realizationMechanism} onChange={(event) => onAssumptions({ realizationMechanism: event.target.value })}>
              <option value="none">It doesn’t — time savings are not cash</option>
              <option value="avoided_hiring">Avoided hiring</option>
              <option value="reduced_overtime">Reduced overtime</option>
              <option value="reduced_outsourcing">Reduced outsourcing</option>
              <option value="realizable_payroll_reduction">Realizable payroll reduction</option>
            </select>
          </label>
          <NumberField
            id="eco-rate"
            label={`Share of released time realized as savings${focus("realizationRate")}`}
            unit="%"
            value={isNum(assumptions.realizationRate) ? Number((assumptions.realizationRate * 100).toFixed(4)) : null}
            onChange={(v) => onAssumptions({ realizationRate: v == null ? v : v / 100 })}
          />
          </div>
          <label className="check">
            <input type="checkbox" checked={assumptions.valueReleasedCapacity} onChange={(event) => onAssumptions({ valueReleasedCapacity: event.target.checked })} />
            <span>Show the theoretical value of released capacity (not cash)</span>
          </label>
          <Disclosure summary="Decision constraints" meta="optional">
            {[
              ["maximumImplementationCost", "Max implementation", currency],
              ["maximumRecurringMonthly", "Max extra monthly spend", currency],
              ["maximumCycleTime", "Max cycle time", "min"],
              ["minimumCompletions", "Min completions", "requests"],
              ["maximumPaybackMonths", "Max payback", "months"],
            ].map(([key, name, unit]) => (
              <NumberField key={key} id={`c-${key}`} label={name} unit={unit} value={constraints[key] === "" ? null : constraints[key]} onChange={(v) => onConstraints({ [key]: v == null ? "" : v })} />
            ))}
          </Disclosure>
          <div className="row">
          <button className="primary btn-lg" type="button" onClick={onEvaluate} disabled={economics.status === "running"}>
            {economics.status === "running" ? "Evaluating…" : economics.evidence ? "Recalculate investment" : "Evaluate investment"}
          </button>
          </div>
        </section>
        <div className="stack-lg">
          {economics.status === "running" ? <Busy>Evaluating economics on the signed experiment…</Busy> : null}
          {economics.message ? <Callout tone={economics.status === "failed" ? "danger" : "warning"}>{economics.message}</Callout> : null}
          {economics.evidence && bound ? (
            <>
              <section className="headline" data-tone={classified.kind === "attractive" ? "information" : "neutral"} aria-label="Financial verdict">
                <div className="row">
                  <p className="eyebrow" style={{ margin: 0 }}>Financial verdict</p>
                  <Pill tone="information" plain>{economics.evidence.measurementMode === "recurring_period" ? "Recurring period" : "Fixed workload"}</Pill>
                </div>
                <p className="statement">{withLabels(classified.explanation)}</p>
                {classified.kind === "all_losses" ? (
                  <p className="hint">Least unfavourable: {label(classified.leastUnfavorableId)}. That is a ranking, not an attractive investment.</p>
                ) : null}
              </section>

              {pilots.length ? (
                <Callout tone="discovery" title={`Why ${pilots.map((item) => label(item.strategyId)).join(" and ")} can still suit a controlled pilot`}>
                  <p>
                    It improves the modeled operation, but under your assumptions there is no established positive financial return.
                    A bounded pilot tests the uncertain inputs (for example real handling-time reduction and how released time is used) before
                    the full investment. A pilot candidate is not a financially attractive investment.
                  </p>
                </Callout>
              ) : null}

              <section className="section">
                <header>
                  <h3>Financial comparison</h3>
                  <p>Expenditure, released capacity and cash are kept apart: released hours are never counted as cash.</p>
                </header>
                <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable table">
                  <table className="data">
                    <thead>
                      <tr>
                        <th scope="col">Per strategy</th>
                        {strategies.map((item) => (
                          <th scope="col" key={item.strategyId}><span className="row" style={{ justifyContent: "flex-end" }}><Swatch id={item.strategyId} />{label(item.strategyId)}</span></th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rowsSpec.map(([name, render, note]) =>
                        name === "group" ? (
                          <tr className="group" key={render}>
                            <th scope="rowgroup" colSpan={strategies.length + 1}>{render}</th>
                          </tr>
                        ) : (
                          <tr key={name}>
                            <td className="label">
                              {name}
                              {note && guided ? <span className="sub">{note}</span> : null}
                            </td>
                            {strategies.map((item) => (
                              <td key={item.strategyId}>{render(item)}</td>
                            ))}
                          </tr>
                        ),
                      )}
                      <tr className="group">
                        <th scope="rowgroup" colSpan={strategies.length + 1}>Assessment</th>
                      </tr>
                      <tr>
                        <td className="label">Under your assumptions</td>
                        {strategies.map((item) => {
                          const state = stateLabel(item.decisionState);
                          return (
                            <td key={item.strategyId}><Pill tone={state.tone}>{state.text}</Pill></td>
                          );
                        })}
                      </tr>
                    </tbody>
                  </table>
                </div>
                {withheldNotes.length ? (
                  <Callout tone="neutral" title="Why some figures are withheld">
                    <ul style={{ margin: 0, paddingLeft: 18 }}>
                      {withheldNotes.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </Callout>
                ) : null}
              </section>

              <div className="split-even">
              <section className="panel stack">
                <header>
                  <h3>Speed against running cost</h3>
                  <p>Each point is one strategy on the same workload.</p>
                </header>
                <CostChart strategies={strategies} currency={currency} />
              </section>

              <section className="panel stack">
                <header>
                  <h3>Break-even explorer</h3>
                  <p>Financial only: reuses the operational evidence and varies one assumption.</p>
                </header>
                <div className="row" style={{ alignItems: "flex-end" }}>
                  <Segmented
                    legend="Strategy"
                    name="explore-strategy"
                    value={exploreStrategy}
                    options={["human-expansion", "ai-assisted", "hybrid"].filter((id) => strategies.some((item) => item.strategyId === id)).map((id) => ({ value: id, label: label(id) }))}
                    onChange={onExploreStrategy}
                  />
                  <label className="field" style={{ minWidth: 220 }}>
                    <span className="field-label">Tested assumption</span>
                    <select value={exploreParameter} onChange={(event) => onExploreParameter(event.target.value)}>
                      {Object.entries(EXPLORE_PARAMETERS).map(([id, name]) => (
                        <option key={id} value={id} disabled={exploreStrategy === "human-expansion" && (id === "aiSubscriptionMonthly" || id === "aiCostPerAutomatedCase")}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button className="secondary" type="button" onClick={onExplore} disabled={economics.status === "running"}>Explore range</button>
                </div>
                <p className="hint">
                  Tests {EXPLORE_PARAMETERS[exploreParameter]} for {label(exploreStrategy)} from{" "}
                  {exploreParameter === "realizationRate" ? fmtPercent(exploreRange.low) : fmtMoney(exploreRange.low, currency)} to{" "}
                  {exploreParameter === "realizationRate" ? fmtPercent(exploreRange.high) : fmtMoney(exploreRange.high, currency)} in 7 steps.
                </p>
                {economics.evidence.breakEven ? (
                  <div className="stack-sm">
                    <div className="row">
                      <Pill tone={economics.evidence.breakEven.thresholdStatus === "no_break_even_in_range" ? "neutral" : "information"}>
                        {economics.evidence.breakEven.thresholdStatus.replaceAll("_", " ")}
                      </Pill>
                      <span className="hint">
                        {ran ? `${label(ran.strategyId)} · ${EXPLORE_PARAMETERS[ran.parameter] ?? ran.parameter}. ` : ""}
                        {economics.evidence.breakEven.explanation}
                        {isNum(economics.evidence.breakEven.threshold) ? ` Break-even near ${fmtNumber(economics.evidence.breakEven.threshold, 2)}.` : ""}
                      </span>
                    </div>
                    {ran && (ran.strategyId !== exploreStrategy || ran.parameter !== exploreParameter) ? (
                      <Callout tone="warning">The chart shows your previous selection. Explore again to test the current one.</Callout>
                    ) : null}
                    <BreakEvenChart breakEven={economics.evidence.breakEven} currency={currency} parameter={ran?.parameter ?? economics.evidence.breakEven.parameter} />
                  </div>
                ) : null}
              </section>

              </div>
              <Disclosure summary="Decision brief" meta="plain-text summary">
                <pre className="brief">{decisionBriefText(economics.evidence.brief)}</pre>
              </Disclosure>
              <div className="runbar">
                <div className="grow">
                  <strong>Next: make your decision</strong>
                  <div className="hint">The strongest operational result and the most attractive investment can differ. You choose.</div>
                </div>
                <button className="primary btn-lg" type="button" onClick={onGoToDecision}>Go to Decision</button>
              </div>
            </>
          ) : !economics.evidence ? (
            <Empty title="No investment evaluation yet">Set your financial assumptions, then evaluate. Nothing is computed until you do.</Empty>
          ) : null}
        </div>

    </div>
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
  constraints,
  transform,
  assumptionsApproved,
  guided,
  onDecision,
  onAcknowledge,
}) {
  const operational = strongestOperationalAlternative(experiment.evidence);
  const bound = economicsBoundToExperiment(experiment, economics);
  const financial = financiallyAttractiveAlternative(economics, bound);
  const classified = financialClassification(economics, bound);
  const stale = decisionIsStale(decision, calibration, experiment, economics);
  const lifecycle = decisionLifecycleState(decision, calibration, experiment, economics);
  const evidence = experiment.evidence;
  const baseMean = evidence?.baselineMetrics?.averageCycleTime?.mean;
  const opAlt = evidence?.alternatives?.find((item) => item.alternativeId === operational.id);
  const opMean = opAlt?.systemMetrics?.averageCycleTime?.mean;
  const opImproves = isNum(opMean) && isNum(baseMean) && opMean < baseMean;
  const objective = OBJECTIVES.find((item) => item.id === preferences.objective);
  const declaredConstraints = Object.entries(constraints ?? {}).filter(([, value]) => value !== "" && value != null);
  const options = [
    { id: "baseline", state: "selected", label: "Keep the current operation", detail: "Selects today’s operation as the alternative." },
    ...(evidence?.alternatives ?? [])
      .filter((item) => item.status === "valid")
      .map((item) => ({ id: item.alternativeId, state: "selected", label: label(item.alternativeId), detail: item.interventionName })),
    { id: "investigate", state: "investigate_further", label: "Investigate further", detail: "Gather more evidence before choosing." },
    { id: "maintain", state: "no_intervention_justified", label: "No intervention is justified", detail: "Maintain the current operation." },
    { id: "pilot", state: "pilot", label: "Run a bounded pilot", detail: "Test the uncertain assumptions first." },
    { id: "none", state: "no_decision_yet", label: "No decision yet", detail: "Leave the decision open." },
  ];
  const cards = preferences.decisionPriority === "financial" ? ["financial", "operational", "user"] : ["operational", "financial", "user"];

  function bind(patch) {
    onDecision({ ...patch, objective: preferences.objective, ...decisionEvidenceBinding(calibration, experiment, economics) });
  }

  function choose(option) {
    if (option.state === "selected") bind({ selectedAlternativeId: option.id, decisionState: "selected" });
    else if (option.state === "no_intervention_justified") bind({ decisionState: "no_intervention_justified", selectedAlternativeId: "baseline" });
    else if (option.state === "pilot") bind({ decisionState: "pilot" });
    else bind({ decisionState: option.state, selectedAlternativeId: null });
  }

  function isChosen(option) {
    if (option.state === "selected") return decision.decisionState === "selected" && decision.selectedAlternativeId === option.id;
    return decision.decisionState === option.state;
  }

  const chosen = options.find(isChosen);

  function downloadExport() {
    const payload = portableAnalysis({ preferences, sourceMode, calibration, assumptionsApproved, transform, experiment, assumptions, economics, decision });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "opstwin-analysis.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!evidence) {
    return (
      <div className="stack-lg">
        <SpaceHead eyebrow="Decision" title="Your decision" />
        <Empty title="Evidence comes first">A decision record attaches to a current operational experiment. Run one in the Transformation Lab.</Empty>
      </div>
    );
  }

  const limitations = [
    evidence.exploratory ? "The model is exploratory: it has not passed independent historical validation." : null,
    sourceMode === "synthetic" ? "The data is a synthetic demonstration, not your operation." : null,
    operational.inconclusive ? "The strongest operational difference is inconclusive in paired runs." : null,
    (evidence.experiment?.runCount ?? 0) < 8 ? `Only ${evidence.experiment?.runCount} paired runs: an exploratory sample.` : null,
    !economics.evidence ? "No investment evaluation is attached yet." : null,
    economics.evidence && classified.withheld ? "ROI and payback are withheld on the current evaluation basis." : null,
    experiment.status === "stale" ? "Operational results are outdated." : null,
  ].filter(Boolean);

  const tradeoffs = [];
  if (opImproves && financial.id && financial.id !== operational.id) {
    tradeoffs.push(`The fastest modeled option (${label(operational.id)}) is not the most financially attractive one (${label(financial.id)}).`);
  } else if (opImproves && financial.id === operational.id) {
    tradeoffs.push(`${label(operational.id)} is both the fastest modeled option and financially attractive under your assumptions.`);
  } else if (opImproves && economics.evidence) {
    tradeoffs.push(`${label(operational.id)} improves the modeled operation, but no option has an established positive financial return under your assumptions.`);
  }
  tradeoffs.push("Keeping the current operation is a valid choice. An operational improvement is not necessarily a good investment.");

  const card = (kind) => {
    if (kind === "operational") {
      return (
        <section className="assessment" key="operational" aria-label="Strongest modeled operational alternative">
          <p className="eyebrow">Strongest modeled operation</p>
          <span className="verdict">{opImproves ? label(operational.id) : "No alternative improved cycle time"}</span>
          {opImproves ? (
            <span className="hint">
              {fmtMinutes(opMean)} vs. {fmtMinutes(baseMean)} today ({fmtSignedPercent(relative(baseMean, opMean))})
            </span>
          ) : null}
          {opImproves ? <Pill tone={operational.inconclusive ? "warning" : "success"}>{operational.inconclusive ? "Inconclusive" : "Supported by paired runs"}</Pill> : null}
          <span className="hint">Analysis, not your decision.</span>
        </section>
      );
    }
    if (kind === "financial") {
      return (
        <section className="assessment" key="financial" aria-label="Financially attractive intervention">
          <p className="eyebrow">Financially attractive intervention</p>
          <span className="verdict">{financial.id ? label(financial.id) : economics.evidence ? "None under your assumptions" : "Not evaluated"}</span>
          <span className="hint">{withLabels(classified.explanation)}</span>
          {financial.id && financial.withheld ? <Pill tone="warning">ROI and payback withheld</Pill> : null}
        </section>
      );
    }
    return (
      <section className="assessment" data-kind="user" key="user" aria-label="Your decision">
        <p className="eyebrow">Your decision</p>
        <span className="verdict">{chosen && chosen.state !== "no_decision_yet" ? chosen.label : "Not decided"}</span>
        <Pill tone={lifecycle === "recorded" ? "success" : lifecycle === "requires_review" ? "warning" : "neutral"}>
          {lifecycle === "recorded" ? "Current" : lifecycle === "requires_review" ? "Requires review" : "Open"}
        </Pill>
        <span className="hint">Only you set this. Nothing is pre-selected.</span>
      </section>
    );
  };

  return (
    <div className="stack-lg">
      <SpaceHead eyebrow="Decision" title="Your decision">
        Three separate assessments. OpsTwin does not pick an option, execute changes, or treat an old choice as validated after the evidence changes.
      </SpaceHead>

      <div className="record-state" data-state={lifecycle === "recorded" ? "recorded" : stale ? "requires_review" : "none"} role="status">
        <span className="big" aria-hidden="true">{lifecycle === "recorded" ? "✓" : stale ? "!" : "○"}</span>
        <span>
          {lifecycle === "recorded"
            ? "Current decision — bound to the experiment and model you are looking at."
            : stale
              ? "Requires review — the evidence changed after you recorded this. Your previous rationale is kept as reference only."
              : "No decision recorded yet."}
          {lifecycle === "recorded" || stale ? <span className="code advanced-only" style={{ display: "block", fontWeight: 400 }}>experiment {String(decision.experimentId ?? "none")}</span> : null}
        </span>
      </div>

      <div className="cols assessments">{cards.map(card)}</div>

      <div className="split-even">
        <section className="panel stack">
          <header>
            <h3>What you are deciding</h3>
          </header>
          <dl className="facts">
            <dt>Question</dt>
            <dd>{objective?.label ?? "Not chosen (does not change numbers)"}</dd>
            <dt>Constraints</dt>
            <dd>{declaredConstraints.length ? declaredConstraints.map(([key, value]) => `${key.replace(/([A-Z])/g, " $1").toLowerCase()} ${value}`).join(", ") : "None declared"}</dd>
            <dt>Evaluation basis</dt>
            <dd>{assumptions.evaluationBasis === "recurring_period" ? "Recurring period" : "Fixed workload"}</dd>
            <dt className="advanced-only">Experiment identity</dt>
            <dd className="advanced-only code">{experimentIdentityOf(experiment) ?? "none"}</dd>
          </dl>
          <h4>Trade-offs</h4>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {tradeoffs.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="panel stack">
          <header>
            <h3>Limitations that affect this decision</h3>
          </header>
          {limitations.length ? (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="hint">No material limitation was flagged for this evidence.</p>
          )}
          <p className="hint">
            What could change it: demand, staffing, AI coverage, how released time is realized, and the evaluation basis. Financial changes reuse the operational
            evidence; operational changes need a new simulation.
          </p>
        </section>
      </div>

      <section className="panel stack">
        <header>
          <h3>Record your decision</h3>
          <p>Any option is valid. Choosing records it against the current evidence.</p>
        </header>
        <div className="choices" style={{ "--choice-min": "210px" }} role="radiogroup" aria-label="Your decision">
          {options.map((option) => (
            <label className="choice" key={option.id}>
              <input type="radio" name="user-decision" checked={isChosen(option)} onChange={() => choose(option)} />
              <span className="choice-body">
                <span className="choice-title">
                  {option.state === "selected" ? <Swatch id={option.id} /> : null}
                  {option.label}
                  <span className="tick" aria-hidden="true">✓</span>
                </span>
                <span className="choice-detail">{option.detail}</span>
              </span>
            </label>
          ))}
        </div>
        <label className="field">
          <span className="field-label">Your rationale</span>
          <textarea rows="3" value={decision.userRationale} onChange={(event) => onDecision({ userRationale: event.target.value })} placeholder="Why this option, and what would make you revisit it?" />
        </label>
        <label className="check">
          <input type="checkbox" checked={decision.acknowledgedLimitations.includes("exploratory")} onChange={(event) => onAcknowledge(event.target.checked)} />
          <span>I acknowledge the exploratory limits, any withheld ROI, and that inconclusive comparisons are not recommendations.</span>
        </label>
      </section>

      <section className="runbar">
        <div className="grow">
          <strong>Take your analysis with you</strong>
          <div className="hint">
            Downloads opstwin-analysis.json: your question, model, experiment, economics, decision and freshness, with full precision. It is a record, not trusted evidence,
            and cannot bypass authorization or validation.
          </div>
        </div>
        <button className="secondary" type="button" onClick={downloadExport}>Download analysis (JSON)</button>
      </section>
      {guided ? null : <p className="hint">Session-only. Refreshing Jira discards the analysis. Raw values: {formatMetric(baseMean)} min baseline mean.</p>}
    </div>
  );
}
