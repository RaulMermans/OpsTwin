export const INTERVENTIONS = {
  "add-capacity": {
    id: "add-capacity",
    label: "Increase human resource capacity",
    parameter: "extraCapacity",
    options: [1, 2],
  },
  "faster-triage": {
    id: "faster-triage",
    label: "Reduce triage processing duration",
    parameter: "triageReductionPercent",
    options: [10, 25, 40],
  },
};

export const SECTIONS = [
  { id: "operation", label: "My Operation" },
  { id: "lab", label: "Transformation Lab" },
  { id: "intelligence", label: "Intelligence" },
  { id: "investment", label: "Investment" },
  { id: "decision", label: "Decision" },
];

export const OBJECTIVES = [
  { id: "improve_service_performance", label: "Improve service performance", detail: "Waiting time and cycle time" },
  { id: "optimize_staffing", label: "Optimize staffing", detail: "Where extra people would matter" },
  { id: "evaluate_ai_investment", label: "Evaluate an AI investment", detail: "Hiring, assistance, and hybrid if routing allows" },
  { id: "reduce_operating_expenditure", label: "Reduce operating expenditure", detail: "Cash under declared costs" },
  { id: "prepare_for_demand", label: "Prepare for demand", detail: "Same capacity, declared demand change" },
  { id: "custom", label: "Custom question", detail: "You choose the comparison" },
];

export const SOURCE_CARDS = [
  ["jira", "Connect Jira data", "Authorized snapshot from this project. Exploratory unless holdout validation passes."],
  ["manual", "Describe the operation", "You supply demand and staffing. Not observed history."],
  ["csv", "Upload a CSV event log", "Template activities and timestamps. Upload is not historical validation."],
  ["synthetic", "Synthetic demonstration", "Server fixture. Not this project's history."],
];

export const GUIDED_MANUAL_FIELDS = [
  ["expectedVolume", "Requests in the period", "expectedVolume"],
  ["observationDays", "Period length (days)", "observationDays"],
  ["operatingHoursPerDay", "Operating hours per day", "operatingHoursPerDay"],
  ["triageCapacity", "People on intake", "triageCapacity"],
  ["resolutionCapacity", "People on resolution", "resolutionCapacity"],
  ["triageMeanMinutes", "Typical intake minutes", "triageMeanMinutes"],
  ["resolutionMeanMinutes", "Typical resolution minutes", "resolutionMeanMinutes"],
  ["triageToResolutionProbability", "Share needing specialist (0–1)", "triageToResolutionProbability"],
  ["slaMinutes", "SLA target (minutes)", "slaMinutes"],
];

export const ADVANCED_MANUAL_FIELDS = [
  ["expectedVolume", "expectedVolume"],
  ["observationDays", "observationDays"],
  ["operatingHoursPerDay", "operatingHoursPerDay"],
  ["triageCapacity", "triageCapacity"],
  ["resolutionCapacity", "resolutionCapacity"],
  ["triageMeanMinutes", "triageMeanMinutes"],
  ["resolutionMeanMinutes", "resolutionMeanMinutes"],
  ["triageToResolutionProbability", "triageToResolutionProbability"],
  ["slaMinutes", "slaMinutes"],
];

export const COLORS = {
  baseline: "#44546F",
  "human-expansion": "#0C66E4",
  "ai-assisted": "#5E4DB2",
  hybrid: "#E56910",
};

export function defaultConfig() {
  return {
    intervention: "add-capacity",
    extraCapacity: 1,
    triageReductionPercent: 25,
    runCount: 5,
  };
}

export function comparisonPayload(config) {
  if (config.intervention === "add-capacity") {
    return {
      intervention: "add-capacity",
      extraCapacity: config.extraCapacity,
      runCount: config.runCount,
    };
  }
  return {
    intervention: "faster-triage",
    triageReductionPercent: config.triageReductionPercent,
    runCount: config.runCount,
  };
}

export function afterConfigChange(previous) {
  if (!previous.evidence) return previous;
  return { ...previous, evidence: null, status: "ready", message: "Previous results are stale because the configuration changed." };
}

export const WINDOW_PRESETS = [30, 60, 90];

export function defaultImportConfig() {
  return { windowDays: 30 };
}

export function afterFailedImport(previousSnapshot) {
  return { snapshot: null, previousSnapshot: previousSnapshot ?? null, stale: Boolean(previousSnapshot) };
}

export function metricById(snapshot, metricId) {
  return snapshot?.descriptiveEvidence?.find((item) => item.metricId === metricId) ?? null;
}

export function calibrationPayload(fixtureId, approveLabAssumptions = false) {
  return {
    fixtureId,
    approveLabAssumptions,
    randomSeed: 20260327,
  };
}

export function afterCalibrationChange(previous) {
  if (!previous?.evidence) return previous;
  return {
    ...previous,
    evidence: null,
    status: "ready",
    message: "Previous calibration results are stale because the configuration changed.",
  };
}

export function defaultTransform() {
  return {
    includeCapacity: true,
    includeAssisted: true,
    includeHybrid: true,
    extraTriageCapacity: 1,
    extraResolutionCapacity: 1,
    stageId: "triage",
    coverage: 0.5,
    processingReduction: 0.4,
    reviewOverheadMinutes: 0.25,
    autoCompleteFraction: 0.25,
    itemCount: 20,
    runCount: 5,
    sensitivityParameter: "coverage",
  };
}

export function hybridSupported(calibration) {
  if (calibration?.evidence?.hybridCompatible === true) return true;
  return calibration?.evidence?.baselineInventory?.hybridCompatible === true;
}

export function selectedAlternatives(transform, calibration) {
  const alternatives = [];
  if (transform.includeCapacity) {
    alternatives.push({
      alternativeId: "human-expansion",
      intervention: {
        kind: "capacity",
        extraTriageCapacity: transform.extraTriageCapacity,
        extraResolutionCapacity: transform.extraResolutionCapacity,
      },
    });
  }
  if (transform.includeAssisted) {
    alternatives.push({
      alternativeId: "ai-assisted",
      intervention: {
        kind: "ai_assisted",
        stageId: transform.stageId,
        coverage: transform.coverage,
        processingReduction: transform.processingReduction,
        reviewOverheadMinutes: transform.reviewOverheadMinutes,
      },
    });
  }
  if (transform.includeHybrid && hybridSupported(calibration)) {
    alternatives.push({
      alternativeId: "hybrid",
      intervention: {
        kind: "hybrid",
        autoCompleteFraction: transform.autoCompleteFraction,
        coverage: 0,
        processingReduction: 0,
        reviewOverheadMinutes: 0,
      },
    });
  }
  return alternatives;
}

function compactId(parts) {
  const raw = parts.join(":");
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function experimentIdFor(calibration, transform, alternatives) {
  const digest = compactId([
    calibration.sourceMode || "synthetic",
    calibration.fixtureId || "none",
    String(transform.itemCount),
    String(transform.runCount),
    JSON.stringify(alternatives),
  ]);
  return `${calibration.fixtureId || "baseline"}:${transform.itemCount}x${transform.runCount}:${digest}`;
}

export function defaultManualSpec() {
  return {
    expectedVolume: 400,
    observationDays: 30,
    operatingHoursPerDay: 8,
    triageCapacity: 2,
    resolutionCapacity: 3,
    triageMeanMinutes: 8,
    resolutionMeanMinutes: 20,
    triageToResolutionProbability: 0.7,
    slaMinutes: 240,
  };
}

export const CSV_TEMPLATE = `case_id,activity,timestamp,work_duration_minutes,processing_stage,outcome
CASE-1,created,2026-01-05T08:00:00.000Z,,,
CASE-1,triage_started,2026-01-05T08:04:00.000Z,5,triage,
CASE-1,triage_completed,2026-01-05T08:10:00.000Z,,,
CASE-1,resolution_started,2026-01-05T08:12:00.000Z,18,resolution,
CASE-1,resolved,2026-01-05T08:35:00.000Z,,,completed
CASE-2,created,2026-01-05T09:00:00.000Z,,,
CASE-2,triage_started,2026-01-05T09:06:00.000Z,7,triage,
CASE-2,resolved,2026-01-05T09:20:00.000Z,,,completed
`;

export function defaultAssumptions(inventory) {
  return {
    schemaVersion: "cg7.v1",
    currency: "EUR",
    origin: "synthetic_demonstration",
    evaluationBasis: "fixed_workload",
    expectedDemandPerMonth: 400,
    evaluationMonths: 12,
    monthlyStaffCostPerFte: 6500,
    paidHoursPerMonth: 160,
    baselineTriageFte: inventory?.triageCapacity ?? 1,
    baselineResolutionFte: inventory?.resolutionCapacity ?? 1,
    aiSubscriptionMonthly: 800,
    aiCostPerAutomatedCase: 0,
    implementationCost: 12000,
    realizationMechanism: "none",
    realizationRate: 0,
    valueReleasedCapacity: false,
  };
}

export function defaultConstraints() {
  return {
    maximumImplementationCost: "",
    maximumRecurringMonthly: "",
    maximumCycleTime: "",
    minimumCompletions: "",
    maximumPaybackMonths: "",
  };
}

export function economicsPayload(calibration, transform, experiment, assumptions, constraints, requestId, explore) {
  const alternatives = selectedAlternatives(transform, calibration);
  const payload = {
    contractVersion: "cg7.v1",
    fixtureId: (calibration.sourceMode || "synthetic") === "synthetic" ? calibration.fixtureId : undefined,
    alternatives,
    execution: {
      itemCount: transform.itemCount,
      runCount: transform.runCount,
      baseSeed: 20261127,
    },
    experimentIdentity: experiment.evidence.experimentIdentity,
    evidenceToken: experiment.evidence.evidenceToken,
    sourceMode: calibration.sourceMode || "synthetic",
    assumptions,
    constraints: Object.fromEntries(
      Object.entries(constraints)
        .filter(([, value]) => value !== "" && value != null)
        .map(([key, value]) => [key, Number(value)]),
    ),
    requestId,
  };
  if (explore) payload.explore = explore;
  return payload;
}

export function afterFinancialChange(previous) {
  if (!previous?.evidence) return previous;
  return {
    ...previous,
    status: "stale",
    message: "Economic results are stale because financial assumptions changed. Operational evidence was kept.",
  };
}

export function decisionBriefText(brief) {
  if (!brief) return "";
  return [
    `Baseline: ${brief.baseline}`,
    `Strategies: ${(brief.strategies ?? []).join(", ")}`,
    "",
    "Operational findings",
    ...(brief.operationalFindings ?? []),
    "",
    "Economic findings",
    ...(brief.economicFindings ?? []),
    "",
    "Key assumptions",
    ...(brief.keyAssumptions ?? []),
    "",
    brief.breakEven ? `Break-even: ${brief.breakEven}` : null,
    "",
    "Material risks",
    ...(brief.materialRisks ?? []),
    "",
    `Next action: ${brief.suggestedNextAction}`,
  ]
    .filter((line) => line != null)
    .join("\n");
}

export function transformPayload(calibration, transform, requestId) {
  const alternatives = selectedAlternatives(transform, calibration);
  return {
    contractVersion: "cg5.v1",
    fixtureId: calibration.fixtureId,
    sourceMode: calibration.sourceMode || "synthetic",
    baselineToken: calibration.evidence?.baselineToken,
    approveLabAssumptions: calibration.approveLabAssumptions,
    randomSeed: 20260327,
    alternatives,
    execution: {
      itemCount: transform.itemCount,
      runCount: transform.runCount,
      baseSeed: 20261127,
    },
    experimentId: experimentIdFor(calibration, transform, alternatives),
    requestId,
  };
}

export function sensitivityPayload(calibration, transform, requestId) {
  const parameter = transform.sensitivityParameter;
  const values =
    parameter === "coverage"
      ? [0.25, 0.5, 0.75]
      : parameter === "processingReduction"
        ? [0.2, 0.4, 0.6]
        : parameter === "autoCompleteFraction"
          ? [0.1, 0.25, 0.4]
          : [1, 2, 3];
  const alternatives = values.map((value, index) => {
    const labels = ["low", "base", "high"];
    if (parameter === "extraResolutionCapacity") {
      return {
        alternativeId: `capacity-${labels[index]}`,
        intervention: { kind: "capacity", extraTriageCapacity: 0, extraResolutionCapacity: value },
      };
    }
    if (parameter === "autoCompleteFraction") {
      return {
        alternativeId: `hybrid-${labels[index]}`,
        intervention: {
          kind: "hybrid",
          autoCompleteFraction: value,
          coverage: 0,
          processingReduction: 0,
          reviewOverheadMinutes: 0,
        },
      };
    }
    return {
      alternativeId: `assisted-${labels[index]}`,
      intervention: {
        kind: "ai_assisted",
        stageId: transform.stageId,
        coverage: parameter === "coverage" ? value : transform.coverage,
        processingReduction: parameter === "processingReduction" ? value : transform.processingReduction,
        reviewOverheadMinutes: transform.reviewOverheadMinutes,
      },
    };
  });
  return {
    contractVersion: "cg5.v1",
    fixtureId: calibration.fixtureId,
    approveLabAssumptions: calibration.approveLabAssumptions,
    randomSeed: 20260327,
    alternatives,
    execution: {
      itemCount: transform.itemCount,
      runCount: transform.runCount,
      baseSeed: 20261127,
    },
    experimentId: `sensitivity:${parameter}:${experimentIdFor(calibration, transform, alternatives)}`,
    requestId,
  };
}

export function formatMetric(value, digits = 3) {
  if (value === null || value === undefined || Number.isNaN(value)) return "unavailable";
  const number = Number(value);
  if (number !== 0 && Math.abs(number) < 10 ** -digits) return number.toExponential(2);
  return number.toFixed(digits);
}

const FINANCIAL_PREFERENCE_KEYS = [
  "currency",
  "evaluationMonths",
  "monthlyStaffCostPerFte",
  "paidHoursPerMonth",
  "aiSubscriptionMonthly",
  "aiCostPerAutomatedCase",
  "implementationCost",
  "realizationMechanism",
  "realizationRate",
  "valueReleasedCapacity",
];

export function financialPreferences(assumptions) {
  if (!assumptions) return {};
  return Object.fromEntries(
    FINANCIAL_PREFERENCE_KEYS.filter((key) => assumptions[key] !== undefined).map((key) => [key, assumptions[key]]),
  );
}

export function afterSourceModeChange(nextMode, assumptions) {
  return {
    calibration: {
      status: "ready",
      evidence: null,
      message: `Source changed to ${nextMode}. Previous operational evidence was discarded.`,
      fixtureId: "cg5-hybrid-support",
      approveLabAssumptions: false,
      sourceMode: nextMode,
    },
    importState: { status: "none", snapshot: null, message: null, stale: true, mode: null },
    experiment: {
      status: "ready",
      evidence: null,
      message: "Source changed. Previous experiment results were discarded.",
      requestId: null,
    },
    economics: { status: "ready", evidence: null, message: null, requestId: null },
    sensitivity: { status: "ready", evidence: null, message: null, requestId: null },
    mappingReviewed: false,
    assumptionsApproved: false,
    statusMapping: [],
    assumptions: {
      ...defaultAssumptions(),
      ...financialPreferences(assumptions),
      origin: originForSource(nextMode),
    },
    jiraStaffing: {
      triageCapacity: 2,
      resolutionCapacity: 3,
      triageMeanMinutes: 8,
      resolutionMeanMinutes: 20,
      arrivalMeanMinutes: null,
      routingProbability: 1,
    },
  };
}

export function activeSnapshot(sourceMode, importState, calibration) {
  if (sourceMode === "jira") {
    if (importState?.mode === "synthetic-demo") return null;
    return importState?.snapshot ?? null;
  }
  if (sourceMode === "csv" && calibration?.sourceMode === "csv") {
    return calibration.evidence?.snapshot ?? null;
  }
  if (sourceMode === "synthetic" && importState?.mode === "synthetic-demo") {
    return importState.snapshot ?? null;
  }
  return null;
}

export function formatInterval(metric) {
  if (!metric || metric.lower == null || metric.upper == null) return "unavailable";
  return `${formatMetric(metric.lower)} to ${formatMetric(metric.upper)}`;
}

export function originForSource(mode) {
  if (mode === "manual") return "user_defined_exploratory";
  if (mode === "jira") return "source_linked_exploratory";
  if (mode === "csv") return "csv_exploratory";
  return "synthetic_demonstration";
}

export function proposedArrivalMeanMinutes(snapshot) {
  const cases = snapshot?.cases?.length || 0;
  const start = Date.parse(snapshot?.observationWindow?.start || "");
  const end = Date.parse(snapshot?.observationWindow?.end || "");
  if (!cases || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
  return Math.max(1, (end - start) / 60000 / cases);
}

export function expectedDemandForWindow(meanMinutes, snapshot) {
  const start = Date.parse(snapshot?.observationWindow?.start || "");
  const end = Date.parse(snapshot?.observationWindow?.end || "");
  if (!Number.isFinite(meanMinutes) || meanMinutes <= 0 || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return null;
  }
  return (end - start) / 60000 / meanMinutes;
}

export function sourceLinkedCalibrationPayload(preview, staffing, mappingReviewed, statusMapping, snapshot, assumptionsApproved) {
  const mapping = {
    mappingVersion: "status-role.1",
    statuses:
      statusMapping && statusMapping.length
        ? statusMapping
        : preview?.suggestedMapping?.statuses ?? [],
    requestTypeClasses: preview?.suggestedMapping?.requestTypeClasses ?? {},
  };
  const reviewedSnapshot = snapshot ?? preview?.snapshot ?? null;
  const fingerprint = reviewedSnapshot?.contentFingerprint ?? preview?.snapshotFingerprint ?? null;
  const proposedArrival = proposedArrivalMeanMinutes(reviewedSnapshot);
  const arrivalValue = Number.isFinite(staffing?.arrivalMeanMinutes) ? staffing.arrivalMeanMinutes : proposedArrival;
  const routingValue = Number.isFinite(staffing?.routingProbability) ? staffing.routingProbability : null;
  const approval = assumptionsApproved === true ? "approved" : "proposed";
  const rows = [
    ["triage.processing_time.mean", staffing.triageMeanMinutes, "minutes"],
    ["resolution.processing_time.mean", staffing.resolutionMeanMinutes, "minutes"],
    ["resource.triage-team.capacity", staffing.triageCapacity, "servers"],
    ["resource.resolution-team.capacity", staffing.resolutionCapacity, "servers"],
  ];
  if (Number.isFinite(arrivalValue)) {
    rows.unshift(["arrival.mean_interarrival_time", arrivalValue, "minutes"]);
  }
  if (Number.isFinite(routingValue)) {
    rows.push(["routing.triage_to_resolution", routingValue, "probability"]);
  }
  return {
    snapshotReference: fingerprint ?? "unreviewed",
    snapshotFingerprint: fingerprint,
    operationalMapping: {
      mappingVersion: "status-role.1",
      reviewed: mappingReviewed === true,
      requestTypeClasses: mapping.requestTypeClasses ?? {},
      statuses: (mapping.statuses ?? []).map((item) => ({
        statusId: item.statusId,
        role: item.role,
        stageId: item.stageId ?? null,
        reviewed: mappingReviewed === true,
      })),
    },
    assumptionSet: rows.map(([id, value, unit]) => ({
      assumptionId: id,
      affectedParameter: id,
      proposedValue: value,
      unit,
      rationale: id === "arrival.mean_interarrival_time" && arrivalValue === proposedArrival
        ? "Proposed from snapshot case count and observation duration. Not an empirical Poisson MLE."
        : "Explicit analyst assumption. Status residence is not used as processing time.",
      source: "analyst",
      approvalStatus: approval,
      revision: 1,
      limitations: ["Not inferred from assignees or dwell time."],
      evidenceAvailable: "none identifiable",
      operationalConsequence: "Binds the executed exploratory model.",
    })),
    estimationConfiguration: {
      treatWorklogsAsProcessing: false,
      allowAssumptionBasedModel: true,
    },
    randomSeed: 20260327,
  };
}

export function defaultPreferences() {
  return {
    version: "1.0",
    objective: null,
    decisionPriority: "balanced",
    experienceLevel: "guided",
    preferredMetrics: [],
    constraints: {},
    onboardingCompleted: false,
    dismissedSuggestions: false,
  };
}

export function defaultDecisionRecord() {
  return {
    objective: null,
    baselineFingerprint: null,
    experimentId: null,
    economicEvaluationId: null,
    selectedAlternativeId: null,
    decisionState: "no_decision_yet",
    userRationale: "",
    acknowledgedLimitations: [],
  };
}

export function suggestedTransformPatch(objective, hybridOk) {
  if (objective === "improve_service_performance" || objective === "optimize_staffing") {
    return { includeCapacity: true, extraTriageCapacity: 1, extraResolutionCapacity: 1, includeAssisted: false, includeHybrid: false };
  }
  if (objective === "evaluate_ai_investment") {
    return { includeCapacity: true, extraTriageCapacity: 1, extraResolutionCapacity: 1, includeAssisted: true, includeHybrid: hybridOk === true };
  }
  if (objective === "reduce_operating_expenditure") {
    return { includeCapacity: false, includeAssisted: true, includeHybrid: hybridOk === true };
  }
  if (objective === "prepare_for_demand") {
    return { includeCapacity: true, extraTriageCapacity: 1, extraResolutionCapacity: 1, includeAssisted: false, includeHybrid: false };
  }
  return null;
}

export function suggestionCopy(objective, hybridOk, baselineKnown = false) {
  if (objective === "improve_service_performance") {
    return "Suggested catalog: extra intake and resolution staff versus current. You can edit or dismiss this.";
  }
  if (objective === "optimize_staffing") {
    return "Suggested catalog: extra triage versus extra resolution versus both. You can edit or dismiss this.";
  }
  if (objective === "evaluate_ai_investment") {
    if (baselineKnown && !hybridOk) {
      return "Suggested catalog: human expansion and AI-assisted processing. Hybrid is unavailable on this baseline because there is no existing auto-complete route. Selecting this objective does not recommend AI.";
    }
    return "Suggested catalog: human expansion, AI-assisted processing, and hybrid automation if the constructed baseline has an existing completion route. Selecting this objective does not recommend AI.";
  }
  if (objective === "reduce_operating_expenditure") {
    return "Suggested catalog: current versus the cheapest compatible AI-capable alternative. Cash results still need investment evaluation.";
  }
  if (objective === "prepare_for_demand") {
    return "Demand is an assumption on My Operation. Compatible experiment: extra staff if demand rises. Changing this suggestion does not alter observed evidence.";
  }
  return "No catalog suggestion until you pick a comparison.";
}

export const METRIC_ORDER = {
  improve_service_performance: ["averageCycleTime", "waiting", "utilization", "completedItems", "completionRate", "terminallyFailedItems", "slaAttainment"],
  optimize_staffing: ["waiting", "averageCycleTime", "utilization", "completedItems", "completionRate", "terminallyFailedItems", "slaAttainment"],
  evaluate_ai_investment: ["averageCycleTime", "paired", "completedItems", "utilization", "completionRate", "terminallyFailedItems", "slaAttainment"],
  reduce_operating_expenditure: ["completedItems", "averageCycleTime", "utilization", "waiting", "completionRate", "terminallyFailedItems", "slaAttainment"],
  prepare_for_demand: ["completedItems", "averageCycleTime", "waiting", "completionRate", "utilization", "terminallyFailedItems", "slaAttainment"],
  custom: ["averageCycleTime", "completionRate", "completedItems", "terminallyFailedItems", "slaAttainment", "waiting", "utilization"],
};

export function pairedImprovementCopy(alternative) {
  const n = alternative?.validPairedRunCount;
  const p = alternative?.probabilityOfImprovement;
  if (!Number.isFinite(n) || n < 1 || !Number.isFinite(p)) return "unavailable";
  const improved = Number.isFinite(alternative.improvedCount) ? alternative.improvedCount : Math.round(p * n);
  return `Improved in ${improved} of ${n} runs`;
}

export function comparisonIsInconclusive(alternative) {
  const interval = alternative?.pairedCycleTime;
  const crosses =
    interval &&
    Number.isFinite(interval.lower) &&
    Number.isFinite(interval.upper) &&
    interval.lower <= 0 &&
    interval.upper >= 0;
  const frequency = alternative?.probabilityOfImprovement;
  const mixed = frequency != null && frequency > 0.2 && frequency < 0.8;
  return Boolean(crosses || mixed);
}

export function spaceReadiness({ phase, calibration, experiment, economics }) {
  const operation = phase === "ready" ? "ready" : phase === "loading-project" ? "blocked" : "failed";
  const lab = !calibration?.evidence?.constructedModel ? "blocked" : "ready";
  const intelligence =
    experiment?.status === "failed" || experiment?.status === "timeout"
      ? "failed"
      : experiment?.status === "stale"
        ? "stale"
        : experiment?.status === "completed" || experiment?.status === "partial"
          ? "complete"
          : "blocked";
  const investment =
    economics?.status === "failed"
      ? "failed"
      : economics?.status === "stale"
        ? "stale"
        : economics?.status === "completed"
          ? "complete"
          : experiment?.status === "completed" || experiment?.status === "partial"
            ? "ready"
            : "blocked";
  const decision =
    intelligence === "blocked" ? "blocked" : intelligence === "stale" || investment === "stale" ? "stale" : "ready";
  return { operation, lab, intelligence, investment, decision };
}

export function spaceBlocker(id, readiness) {
  if (readiness[id] !== "blocked") return null;
  if (id === "operation") return "Project access is required before this workspace can load.";
  if (id === "lab") return "Construct a baseline in My Operation first. Clicking here does not construct one.";
  if (id === "intelligence") return "Run a transformation experiment first. This space does not invent results.";
  if (id === "investment") return "Run an operational experiment first. Financial numbers are not combined from a different configuration.";
  if (id === "decision") return "Operational evidence is required before a decision record can be attached.";
  return null;
}

export function originChipLabel(origin) {
  if (origin === "observed" || origin === "empirical") return "Observed";
  if (origin === "estimated" || origin === "calibrated") return "Estimated";
  if (origin === "approved_assumption" || origin === "user_approved_assumption" || origin === "analyst") return "Assumed";
  if (origin === "user_defined" || origin === "user_defined_exploratory") return "User-defined";
  if (origin === "synthetic" || origin === "synthetic_demonstration" || origin === "fixture") return "Synthetic";
  if (!origin) return "Unknown";
  return origin.replaceAll("_", " ");
}

export function sourceSemantics(mode) {
  if (mode === "jira") return "Authorized Jira snapshot. Exploratory unless independent holdout validation passes. Status residence is not processing time. Assignees are not FTE.";
  if (mode === "csv") return "CSV event log, same Core model family. Completeness follows the template. Upload is not historical validation.";
  if (mode === "manual") return "User-defined exploratory model. Not observed history.";
  return "Server-controlled synthetic fixture. Not this user's operation.";
}

export function evidenceKindLabel({ sourceMode, calibration, importState }) {
  if (sourceMode === "synthetic" || importState?.mode === "synthetic-demo") return "Synthetic fixture";
  if (sourceMode === "manual") return "User-defined exploratory model";
  if (calibration?.evidence?.readinessStatus === "validated_for_defined_scope") return "Observed data (holdout passed for a defined scope)";
  if (sourceMode === "jira" || sourceMode === "csv") return "Observed source, exploratory model";
  return "Unclassified";
}

export function strongestOperationalAlternative(evidence) {
  const valid = (evidence?.alternatives ?? []).filter((item) => item.status === "valid");
  if (!valid.length) return { id: null, label: "none", inconclusive: true };
  const ranked = [...valid].sort((a, b) => {
    const left = a.systemMetrics?.averageCycleTime?.mean ?? Infinity;
    const right = b.systemMetrics?.averageCycleTime?.mean ?? Infinity;
    return left - right;
  });
  const best = ranked[0];
  return {
    id: best.alternativeId,
    label: best.interventionName ?? best.alternativeId,
    inconclusive: comparisonIsInconclusive(best),
  };
}

export function financiallyAttractiveAlternative(economics) {
  const rows = (economics?.evidence?.strategies ?? []).filter((item) => item.strategyId !== "baseline" && Number.isFinite(item.netBenefit));
  if (!rows.length) return { id: null, label: "none", withheld: true };
  const ranked = [...rows].sort((a, b) => b.netBenefit - a.netBenefit);
  const best = ranked[0];
  return { id: best.strategyId, label: best.strategyId, withheld: economics.evidence?.economicUncertainty === "roi_withheld", netBenefit: best.netBenefit };
}

export function decisionIsStale(record, calibration, experiment, economics) {
  if (!record?.experimentId && !record?.baselineFingerprint) return false;
  const baseline = calibration?.evidence?.modelFingerprint ?? null;
  const experimentId = experiment?.evidence?.experimentId ?? experiment?.evidence?.experimentIdentity ?? null;
  const economicId = economics?.evidence?.evaluationId ?? economics?.evidence?.economicEvaluationId ?? null;
  if (record.baselineFingerprint && baseline && record.baselineFingerprint !== baseline) return true;
  if (record.experimentId && experimentId && record.experimentId !== experimentId) return true;
  if (record.economicEvaluationId && economicId && record.economicEvaluationId !== economicId) return true;
  return false;
}

export function economicsBoundToExperiment(experiment, economics) {
  const ops = experiment?.evidence?.experimentIdentity ?? experiment?.evidence?.experimentId;
  const bound = economics?.evidence?.operationalExperimentIdentity;
  if (!ops || !bound) return true;
  return ops === bound;
}

export function applyCongestedResearchVolume() {
  return { itemCount: 80, runCount: 8 };
}

export function baselineStatusLabel(evidence) {
  if (!evidence) return "Not constructed";
  if (evidence.readinessStatus === "mapping_required") return "Operational mapping required";
  if (evidence.readinessStatus === "assumptions_required") return "Approved assumptions required";
  if (!evidence.constructedModel) {
    return evidence.blockedReason || evidence.failureClass || "Insufficient evidence";
  }
  if (evidence.readinessStatus === "validated_for_defined_scope") {
    return "Historical validation passed for a defined scope";
  }
  if (evidence.readinessStatus === "validation_failed") return "Historical validation failed";
  if (evidence.validationReport?.overallOutcome === "inconclusive") return "Historical validation inconclusive";
  if ((evidence.parameterEstimates ?? []).some((item) => item.origin === "approved_assumption")) {
    return "Exploratory model (assumptions required)";
  }
  return "Model constructed";
}
