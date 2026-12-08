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
  ["jira", "Connect your Jira project", "Read-only records from this authenticated project. Descriptions, comments, and attachments are not retrieved. Limit 40 cases. Observed source; exploratory model unless holdout passes."],
  ["csv", "Upload operational data", "CSV event log, selected locally. Map columns, then confirm what leaves the browser. Max 400 rows / 128 KiB. Exploratory unless holdout passes."],
  ["manual", "Build your operation manually", "Enter volume, period, staffing, handling times, routing, and SLA. User-defined exploratory. No upload required."],
  ["synthetic", "Explore a synthetic demonstration", "Server fixture for learning the lab. Not your operation. Failed user imports are not replaced with this fixture."],
];

export const GUIDED_MANUAL_FIELDS = [
  ["expectedVolume", "How many requests do you receive during this period?", "expectedVolume"],
  ["observationDays", "Over how many days is that volume counted?", "observationDays"],
  ["operatingHoursPerDay", "Operating hours per day", "operatingHoursPerDay"],
  ["triageCapacity", "Available staff on intake", "triageCapacity"],
  ["resolutionCapacity", "Available staff on specialist resolution", "resolutionCapacity"],
  ["triageMeanMinutes", "Average handling time at intake (minutes)", "triageMeanMinutes"],
  ["resolutionMeanMinutes", "Average handling time at resolution (minutes)", "resolutionMeanMinutes"],
  ["triageToResolutionProbability", "What percentage of requests needs specialist support?", "triageToResolutionProbability", "percent"],
  ["slaMinutes", "Service target (minutes)", "slaMinutes"],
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

export function boundDraftFor(mode, details) {
  return { mode, ...details };
}

export function draftsEqual(left, right) {
  if (!left || !right) return false;
  return JSON.stringify(left) === JSON.stringify(right);
}

export function invalidateRequest(state, note) {
  if (!state) return { status: "ready", evidence: null, message: note ?? null, requestId: null };
  if (state.evidence) {
    return { status: "stale", evidence: state.evidence, message: note, requestId: null };
  }
  if (state.status === "running" || state.requestId) {
    return { status: "ready", evidence: null, message: note, requestId: null };
  }
  return { ...state, requestId: null, message: note ?? state.message };
}

export function afterBaselineDraftChange(calibration, experiment, economics, message, sensitivity) {
  const note = message ?? "Draft parameters changed. Reconstruct the model before running experiments.";
  return {
    calibration:
      calibration?.evidence?.constructedModel
        ? { ...calibration, status: "outdated", message: note }
        : calibration,
    experiment: invalidateRequest(experiment, note),
    economics: invalidateRequest(economics, note),
    sensitivity: invalidateRequest(sensitivity, note),
  };
}

export function canExecuteAgainstBaseline(calibration) {
  return (
    calibration?.status === "completed" &&
    Boolean(calibration?.evidence?.constructedModel) &&
    Boolean(calibration?.evidence?.modelFingerprint)
  );
}

export function reconstructionFailureStatus(calibration) {
  return calibration?.evidence?.constructedModel ? "outdated" : "failed";
}

export function experimentIdentityOf(experiment) {
  return experiment?.evidence?.experimentIdentity ?? experiment?.evidence?.experimentId ?? null;
}

export function economicIdentityOf(economics) {
  return (
    economics?.evidence?.economicEvaluationIdentity ??
    economics?.evidence?.economicEvaluationId ??
    economics?.evidence?.evaluationId ??
    null
  );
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
  if (previous?.status === "running" || (!previous?.evidence && previous?.requestId)) {
    return invalidateRequest(
      previous,
      "Economic evaluation was cancelled because financial assumptions changed. Operational evidence was kept.",
    );
  }
  if (!previous?.evidence) return previous;
  return {
    ...previous,
    status: "stale",
    requestId: null,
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

export function sourceLinkedCalibrationPayload(preview, staffing, mappingReviewed, statusMapping, snapshot, assumptionsApproved, useRecordedWork = false) {
  // ADR-031: recorded work is only used for an explicitly confirmed CSV event log; Jira never sends this.
  const recordedWork = useRecordedWork === true && preview?.sourceMode === "csv" && hasRecordedWork(snapshot ?? preview?.snapshot);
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
  if (recordedWork) {
    rows.push(["worklog.completeness", 1, "boolean"]);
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
      rationale: id === "worklog.completeness"
        ? "Analyst confirmed that recorded work in this file is complete, active handling time, attributed to the stage it was logged in."
        : id === "arrival.mean_interarrival_time" && arrivalValue === proposedArrival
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
      treatWorklogsAsProcessing: recordedWork,
      allowAssumptionBasedModel: true,
    },
    randomSeed: 20260327,
  };
}

export function hasRecordedWork(snapshot) {
  return (snapshot?.intervals ?? []).some((item) => item.intervalType === "recorded_work");
}

const MIN_RECORDED_WORK_EPISODES = 8;

// Explains, per stage, why recorded work did or did not set the processing time. Reads server evidence only.
export function recordedWorkExplanation(evidence, requested) {
  const estimates = evidence?.parameterEstimates ?? [];
  const diag = evidence?.diagnostics ?? {};
  return ["triage", "resolution"].map((stageId) => {
    const item = estimates.find((row) => row.parameterId === `${stageId}.processing_time.mean`);
    const label = stageId === "triage" ? "Intake" : "Specialist resolution";
    if (item?.estimationMethod === "worklog_episode_mean_exponential") {
      return { stageId, used: true, text: `${label}: estimated from ${item.sampleSize} recorded-work episodes in the calibration window.` };
    }
    if (!requested) {
      return { stageId, used: false, text: `${label}: approved assumption. Recorded work was not confirmed as active handling time.` };
    }
    const reasons = [];
    if (diag.worklogOverlapCount) reasons.push(`${diag.worklogOverlapCount} overlapping intervals`);
    if (diag.worklogInvalidCount) reasons.push(`${diag.worklogInvalidCount} invalid intervals`);
    if (Number.isFinite(item?.sampleSize) && item.sampleSize < MIN_RECORDED_WORK_EPISODES) {
      reasons.push(`${item.sampleSize} complete episodes in the calibration window (minimum ${MIN_RECORDED_WORK_EPISODES})`);
    }
    if (diag.worklogUnattributedCount) reasons.push(`${diag.worklogUnattributedCount} intervals not attributed to a mapped stage`);
    return {
      stageId,
      used: false,
      text: `${label}: approved assumption used instead${reasons.length ? ` — ${reasons.join("; ")}` : ""}.`,
    };
  });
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
  if (objective === "improve_service_performance") {
    return { includeCapacity: true, extraTriageCapacity: 1, extraResolutionCapacity: 1, includeAssisted: false, includeHybrid: false, sensitivityParameter: "extraResolutionCapacity" };
  }
  if (objective === "optimize_staffing") {
    return { includeCapacity: true, extraTriageCapacity: 1, extraResolutionCapacity: 1, includeAssisted: false, includeHybrid: false, sensitivityParameter: "extraResolutionCapacity" };
  }
  if (objective === "evaluate_ai_investment") {
    return { includeCapacity: true, extraTriageCapacity: 1, extraResolutionCapacity: 1, includeAssisted: true, includeHybrid: hybridOk === true, sensitivityParameter: "coverage" };
  }
  if (objective === "reduce_operating_expenditure") {
    return { includeCapacity: false, includeAssisted: true, includeHybrid: hybridOk === true, sensitivityParameter: "coverage" };
  }
  if (objective === "prepare_for_demand") {
    return { includeCapacity: true, extraTriageCapacity: 1, extraResolutionCapacity: 1, includeAssisted: false, includeHybrid: false, sensitivityParameter: "extraResolutionCapacity" };
  }
  return null;
}

export function suggestedFinancialEmphasis(objective) {
  if (objective === "reduce_operating_expenditure") return ["realizationMechanism", "realizationRate", "monthlyStaffCostPerFte", "evaluationBasis"];
  if (objective === "evaluate_ai_investment") return ["implementationCost", "aiSubscriptionMonthly", "aiCostPerAutomatedCase", "realizationMechanism"];
  if (objective === "optimize_staffing") return ["monthlyStaffCostPerFte", "realizationMechanism", "expectedDemandPerMonth"];
  if (objective === "prepare_for_demand") return ["expectedDemandPerMonth", "evaluationBasis", "evaluationMonths"];
  return ["evaluationBasis", "realizationMechanism"];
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
  const lab = !calibration?.evidence?.constructedModel ? "blocked" : calibration.status === "outdated" ? "stale" : "ready";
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
  if (mode === "jira") {
    return "Authorized Jira snapshot from the current project context. Exploratory unless independent holdout validation passes. Status residence is not processing time. Assignees are not FTE. Connection is not a constructed model.";
  }
  if (mode === "csv") {
    return "CSV event log only (multiple lifecycle events per case). Case-level summaries and aggregate spreadsheets are not converted into histories. UTC timestamps. Supported activities only. Upload is not historical validation.";
  }
  if (mode === "manual") {
    return "User-defined exploratory model. You declare demand, capacity, handling times, routing, and SLA. This is not observed history.";
  }
  return "Server-controlled synthetic fixture. Not this user's operation. It is not substituted when another source fails validation.";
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

export function financialClassification(economics, bound = true) {
  const withheld = economics?.evidence?.economicUncertainty === "roi_withheld";
  if (economics?.status === "stale") {
    return { kind: "stale", attractiveId: null, highestRankedId: null, leastUnfavorableId: null, withheld: true, explanation: "Economic results are stale. Recalculate before treating any alternative as financially attractive." };
  }
  if (economics?.status && economics.status !== "completed" && economics.status !== "partial") {
    return { kind: "unsupported", attractiveId: null, highestRankedId: null, leastUnfavorableId: null, withheld: true, explanation: "No current investment evaluation is available." };
  }
  if (!bound) {
    return { kind: "incompatible", attractiveId: null, highestRankedId: null, leastUnfavorableId: null, withheld: true, explanation: "Economics belong to a different operational experiment identity." };
  }
  if (!economics?.evidence) {
    return { kind: "unsupported", attractiveId: null, highestRankedId: null, leastUnfavorableId: null, withheld: true, explanation: "No investment evaluation is attached to the current experiment." };
  }
  const interventions = (economics.evidence.strategies ?? []).filter((item) => item.strategyId !== "baseline");
  const withNet = interventions.filter((item) => Number.isFinite(item.netBenefit));
  if (!interventions.length || !withNet.length) {
    return { kind: "inconclusive", attractiveId: null, highestRankedId: null, leastUnfavorableId: null, withheld: true, explanation: "Financial evidence is incomplete. Missing net benefit is not treated as zero." };
  }
  const ranked = [...withNet].sort((a, b) => b.netBenefit - a.netBenefit);
  const highest = ranked[0];
  const attractive = ranked.filter(
    (item) =>
      item.netBenefit > 0 &&
      item.decisionState === "economically_attractive_under_current_assumptions",
  );
  if (attractive.length) {
    const best = attractive[0];
    return { kind: "attractive", attractiveId: best.strategyId, highestRankedId: highest.strategyId, leastUnfavorableId: null, withheld, netBenefit: best.netBenefit, explanation: `${best.strategyId} has positive modeled net benefit under the declared constraints.` };
  }
  if (highest.netBenefit > 0) {
    return { kind: "operationally_insufficient", attractiveId: null, highestRankedId: highest.strategyId, leastUnfavorableId: null, withheld, netBenefit: highest.netBenefit, explanation: `${highest.strategyId} has the highest net benefit but does not meet the declared operational or investment constraints.` };
  }
  if (ranked.every((item) => item.netBenefit < 0)) {
    return { kind: "all_losses", attractiveId: null, highestRankedId: highest.strategyId, leastUnfavorableId: highest.strategyId, withheld, netBenefit: highest.netBenefit, explanation: "Every modeled intervention produces a negative net financial benefit. The current operation remains a valid alternative. Rank is not attractiveness." };
  }
  return { kind: "current_operation", attractiveId: null, highestRankedId: highest.strategyId, leastUnfavorableId: highest.strategyId, withheld, netBenefit: highest.netBenefit, explanation: "No intervention is financially attractive relative to maintaining the current operation." };
}

export function financiallyAttractiveAlternative(economics, bound = true) {
  const classified = financialClassification(economics, bound);
  if (classified.kind !== "attractive") {
    return { id: null, label: "none", withheld: classified.withheld, kind: classified.kind, highestRankedId: classified.highestRankedId, leastUnfavorableId: classified.leastUnfavorableId, explanation: classified.explanation };
  }
  return { id: classified.attractiveId, label: classified.attractiveId, withheld: classified.withheld, kind: classified.kind, netBenefit: classified.netBenefit, explanation: classified.explanation };
}

export function decisionIsStale(record, calibration, experiment, economics) {
  if (!record) return false;
  const recorded =
    Boolean(record.selectedAlternativeId) ||
    (record.decisionState && record.decisionState !== "no_decision_yet" && record.decisionState !== "undecided");
  if (!recorded) return false;
  if (record.decisionState === "requires_review") return true;
  if (!record.baselineFingerprint || !record.experimentId) return true;
  if (calibration?.status !== "completed") return true;
  if (experiment?.status !== "completed" && experiment?.status !== "partial") return true;
  const baseline = calibration?.evidence?.modelFingerprint ?? null;
  if (!baseline || record.baselineFingerprint !== baseline) return true;
  const experimentId = experimentIdentityOf(experiment);
  if (!experimentId || record.experimentId !== experimentId) return true;
  if (record.economicEvaluationId) {
    if (economics?.status !== "completed") return true;
    const economicId = economicIdentityOf(economics);
    if (!economicId || record.economicEvaluationId !== economicId) return true;
    if (!economicsBoundToExperiment(experiment, economics)) return true;
  }
  return false;
}

// Same identities decisionIsStale compares against (cg5 evidence carries both a request label and a hash).
export function decisionEvidenceBinding(calibration, experiment, economics) {
  return {
    baselineFingerprint: calibration?.evidence?.modelFingerprint ?? null,
    experimentId: experimentIdentityOf(experiment),
    economicEvaluationId: economicIdentityOf(economics),
  };
}

export function decisionLifecycleState(record, calibration, experiment, economics) {
  if (!record || record.decisionState === "no_decision_yet" || record.decisionState === "undecided") return "undecided";
  if (decisionIsStale(record, calibration, experiment, economics)) return "requires_review";
  if (record.decisionState === "under_review") return "under_review";
  return "recorded";
}

export function afterSourceChangeDecision(record) {
  if (!record || record.decisionState === "no_decision_yet" || record.decisionState === "undecided") {
    return defaultDecisionRecord();
  }
  return {
    ...defaultDecisionRecord(),
    decisionState: "requires_review",
    selectedAlternativeId: record.selectedAlternativeId,
    userRationale: record.userRationale,
    acknowledgedLimitations: record.acknowledgedLimitations ?? [],
    previousDecisionState: record.decisionState,
  };
}

export function economicsBoundToExperiment(experiment, economics) {
  if (!economics?.evidence) return true;
  const ops = experimentIdentityOf(experiment);
  const bound = economics.evidence.operationalExperimentIdentity;
  if (!ops || !bound) return false;
  return ops === bound;
}

export function scenarioComparisonRows(inventory, transform) {
  if (!inventory) return [];
  const rows = [
    {
      id: "baseline",
      label: "Current operation",
      triageCapacity: inventory.triageCapacity,
      resolutionCapacity: inventory.resolutionCapacity,
      routing: inventory.routingTriageToResolution,
      triageMean: inventory.triageMean,
      coverage: null,
      autoComplete: null,
    },
  ];
  if (transform.includeCapacity) {
    rows.push({
      id: "human-expansion",
      label: "Human expansion",
      triageCapacity: inventory.triageCapacity + (transform.extraTriageCapacity ?? 0),
      resolutionCapacity: inventory.resolutionCapacity + (transform.extraResolutionCapacity ?? 0),
      routing: inventory.routingTriageToResolution,
      triageMean: inventory.triageMean,
      coverage: null,
      autoComplete: null,
    });
  }
  if (transform.includeAssisted) {
    rows.push({
      id: "ai-assisted",
      label: "AI-assisted",
      triageCapacity: inventory.triageCapacity,
      resolutionCapacity: inventory.resolutionCapacity,
      routing: inventory.routingTriageToResolution,
      triageMean: inventory.triageMean,
      coverage: transform.coverage,
      autoComplete: null,
    });
  }
  if (transform.includeHybrid) {
    rows.push({
      id: "hybrid",
      label: "Hybrid",
      triageCapacity: inventory.triageCapacity,
      resolutionCapacity: inventory.resolutionCapacity,
      routing: inventory.routingTriageToResolution,
      triageMean: inventory.triageMean,
      coverage: null,
      autoComplete: transform.autoCompleteFraction,
    });
  }
  return rows;
}

export function declaredDemand({ sourceMode, manualSpec, jiraStaffing, snapshot, calibration }) {
  if (sourceMode === "manual") {
    const value = Number.isFinite(manualSpec?.expectedVolume) ? manualSpec.expectedVolume : null;
    return { value, origin: value == null ? "unknown" : "declared", periodDays: manualSpec?.observationDays ?? null };
  }
  const windowDemand = expectedDemandForWindow(jiraStaffing?.arrivalMeanMinutes, snapshot);
  if (windowDemand != null) {
    return { value: windowDemand, origin: "assumed_from_observation_window", periodDays: null };
  }
  const arrival = (calibration?.evidence?.parameterEstimates ?? []).find((item) =>
    String(item.parameterId ?? item.affectedParameter ?? "").includes("interarrival"),
  );
  const fromEstimate = expectedDemandForWindow(arrival?.value, snapshot);
  if (fromEstimate != null) {
    return { value: fromEstimate, origin: "estimated_from_arrival_assumption", periodDays: null };
  }
  return { value: null, origin: "unknown", periodDays: null };
}

export function processRepresentation({ sourceMode, manualSpec, jiraStaffing, calibration, snapshot }) {
  const inventory = calibration?.evidence?.baselineInventory;
  const constructed = Boolean(calibration?.evidence?.constructedModel) && calibration?.status === "completed";
  // Synthetic fixtures have no user draft; never show another source's draft as this operation.
  const draft = sourceMode === "manual" ? manualSpec : sourceMode === "synthetic" ? null : jiraStaffing;
  const demand = declaredDemand({ sourceMode, manualSpec, jiraStaffing, snapshot, calibration });
  const volume = demand.value;
  const routing = constructed
    ? inventory?.routingTriageToResolution
    : sourceMode === "manual"
      ? draft?.triageToResolutionProbability
      : draft?.routingProbability;
  return {
    kind: constructed ? "constructed" : "draft",
    sourceMode,
    volume,
    demandOrigin: demand.origin,
    observedCases: snapshot?.cases?.length ?? null,
    canonicalItemCount: inventory?.canonicalItemCount ?? null,
    observation: snapshot?.observationWindow ?? (sourceMode === "manual" ? { days: draft?.observationDays } : null),
    stages: [
      {
        id: "arrivals",
        label: "Incoming requests",
        volume,
        capacity: null,
        meanMinutes: null,
      },
      {
        id: "triage",
        label: "Triage",
        volume,
        capacity: constructed ? inventory?.triageCapacity : draft?.triageCapacity,
        meanMinutes: constructed ? inventory?.triageMean : draft?.triageMeanMinutes,
      },
      {
        id: "resolution",
        label: "Specialist resolution",
        volume: routing == null || volume == null ? null : volume * routing,
        capacity: constructed ? inventory?.resolutionCapacity : draft?.resolutionCapacity,
        meanMinutes: constructed ? inventory?.resolutionMean : draft?.resolutionMeanMinutes,
        routing,
      },
      {
        id: "completion",
        label: "Completion",
        volume: routing == null || volume == null ? null : volume,
        capacity: null,
        meanMinutes: null,
        directCompletion: routing == null ? null : 1 - routing,
      },
    ],
  };
}

export function experimentStatusLabel(experiment) {
  if (!experiment) return "Ready";
  if (experiment.status === "running") return "Running";
  if (experiment.status === "completed") return "Complete";
  if (experiment.status === "partial") return "Partial failure";
  if (experiment.status === "failed" || experiment.status === "timeout" || experiment.status === "invalid") return "Failed";
  if (experiment.status === "stale") return "Outdated";
  return "Ready";
}

export function constructedModelApproval(calibration) {
  const draft = calibration?.evidence?.constructedModel ? calibration?.boundDraft : null;
  if (!draft || draft.mode === "manual") return null;
  if (draft.mode === "synthetic") return draft.approveLabAssumptions === true;
  return draft.assumptionsApproved === true;
}

export function portableAnalysis(bundle) {
  const evidence = bundle.calibration?.evidence;
  const experimentEvidence = bundle.experiment?.evidence;
  const economicEvidence = bundle.economics?.evidence;
  const transform = bundle.transform ?? null;
  return {
    version: "px.analysis.v1",
    objective: bundle.preferences?.objective ?? null,
    source: {
      mode: bundle.sourceMode ?? null,
      classification: evidenceKindLabel({
        sourceMode: bundle.sourceMode,
        calibration: bundle.calibration,
        importState: bundle.importState,
      }),
      readiness: evidence?.readinessStatus ?? null,
    },
    baseline: {
      fingerprint: evidence?.modelFingerprint ?? null,
      status: bundle.calibration?.status ?? null,
      // Approval that bound the constructed model, per source; manual values are user-defined (no approval step).
      assumptionsApprovedForConstructedModel: constructedModelApproval(bundle.calibration),
      parameters: (evidence?.parameterEstimates ?? []).map((item) => ({
        parameterId: item.parameterId ?? null,
        value: item.value ?? null,
        unit: item.unit ?? null,
        origin: item.origin ?? null,
        identifiabilityStatus: item.identifiabilityStatus ?? null,
      })),
      inventory: evidence?.baselineInventory
        ? {
            triageCapacity: evidence.baselineInventory.triageCapacity ?? null,
            resolutionCapacity: evidence.baselineInventory.resolutionCapacity ?? null,
            routingTriageToResolution: evidence.baselineInventory.routingTriageToResolution ?? null,
            canonicalItemCount: evidence.baselineInventory.canonicalItemCount ?? null,
          }
        : null,
    },
    scenario: transform
      ? {
          includeCapacity: transform.includeCapacity,
          extraTriageCapacity: transform.extraTriageCapacity,
          extraResolutionCapacity: transform.extraResolutionCapacity,
          includeAssisted: transform.includeAssisted,
          stageId: transform.stageId,
          coverage: transform.coverage,
          processingReduction: transform.processingReduction,
          includeHybrid: transform.includeHybrid,
          autoCompleteFraction: transform.autoCompleteFraction,
        }
      : null,
    execution: {
      itemCount: transform?.itemCount ?? experimentEvidence?.experiment?.itemCount ?? null,
      runCount: transform?.runCount ?? experimentEvidence?.experiment?.runCount ?? null,
      baseSeed: experimentEvidence?.experiment?.baseSeed ?? 20261127,
    },
    operationalExperimentIdentity: experimentIdentityOf(bundle.experiment),
    economicEvaluationIdentity: economicIdentityOf(bundle.economics),
    freshness: {
      baseline: bundle.calibration?.status ?? null,
      experiment: bundle.experiment?.status ?? null,
      economics: bundle.economics?.status ?? null,
      decision: decisionLifecycleState(bundle.decision, bundle.calibration, bundle.experiment, bundle.economics),
    },
    operationalResults:
      experimentEvidence && (bundle.experiment?.status === "completed" || bundle.experiment?.status === "partial")
        ? {
            experimentStatus: experimentEvidence.experimentStatus ?? null,
            integrityStatus: experimentEvidence.integrityStatus ?? null,
            baselineMetrics: experimentEvidence.baselineMetrics ?? null,
            alternatives: (experimentEvidence.alternatives ?? []).map((item) => ({
              alternativeId: item.alternativeId,
              status: item.status,
              interventionName: item.interventionName ?? null,
              systemMetrics: item.systemMetrics ?? null,
              pairedCycleTime: item.pairedCycleTime ?? null,
              validPairedRunCount: item.validPairedRunCount ?? null,
            })),
          }
        : { status: bundle.experiment?.status ?? "none", note: "Operational results are not exported as current evidence." },
    economicAssumptions: financialPreferences(bundle.assumptions),
    economicResults:
      economicEvidence && bundle.economics?.status === "completed"
        ? {
            economicEvaluationIdentity: economicIdentityOf(bundle.economics),
            operationalExperimentIdentity: economicEvidence.operationalExperimentIdentity ?? null,
            economicUncertainty: economicEvidence.economicUncertainty ?? null,
            measurementMode: economicEvidence.measurementMode ?? null,
            strategies: (economicEvidence.strategies ?? []).map((item) => ({
              strategyId: item.strategyId,
              netBenefit: item.netBenefit ?? null,
              realizableCashBenefit: item.realizableCashBenefit ?? null,
              decisionState: item.decisionState ?? null,
            })),
          }
        : { status: bundle.economics?.status ?? "none", note: "Economic results are not exported as current evidence." },
    decision: {
      decisionState: bundle.decision?.decisionState ?? "no_decision_yet",
      selectedAlternativeId: bundle.decision?.selectedAlternativeId ?? null,
      userRationale: bundle.decision?.userRationale ?? "",
      stale: decisionIsStale(bundle.decision, bundle.calibration, bundle.experiment, bundle.economics),
    },
    limitations: [
      ...(evidence?.disclosures ?? []),
      ...(experimentEvidence?.disclosures ?? []),
      "Exported analysis is not trusted runtime evidence and cannot bypass authorization.",
    ],
  };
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
