import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { afterBaselineDraftChange, afterCalibrationChange, afterConfigChange, afterFailedImport, afterFinancialChange, afterSourceChangeDecision, afterSourceModeChange, activeSnapshot, calibrationPayload, canExecuteAgainstBaseline, comparisonIsInconclusive, comparisonPayload, defaultConfig, defaultDecisionRecord, defaultPreferences, defaultTransform, decisionIsStale, decisionEvidenceBinding, constructedModelApproval, economicsBoundToExperiment, economicsPayload, financialClassification, financiallyAttractiveAlternative, formatMetric, hybridSupported, originForSource, pairedImprovementCopy, portableAnalysis, processRepresentation, proposedArrivalMeanMinutes, reconstructionFailureStatus, recordedWorkExplanation, selectedAlternatives, sourceLinkedCalibrationPayload, spaceReadiness, suggestedTransformPatch, transformPayload } from "../../static/transformation-lab/src/labState.js";

test("configuration changes invalidate displayed evidence", () => {
  const stale = afterConfigChange({
    evidence: { baseSeed: 1 },
    status: "completed",
    message: null,
  });
  assert.equal(stale.evidence, null);
  assert.equal(stale.status, "ready");
});

test("failed imports do not keep the previous snapshot as current", () => {
  const result = afterFailedImport({ snapshotId: "old" });
  assert.equal(result.snapshot, null);
  assert.equal(result.stale, true);
});

test("calibration payloads are fixture identifiers only", () => {
  const payload = calibrationPayload("cg3-golden-analytical", true);
  assert.equal(payload.fixtureId, "cg3-golden-analytical");
  assert.equal(payload.approveLabAssumptions, true);
  assert.equal(calibrationPayload("cg3-golden-analytical").approveLabAssumptions, false);
  assert.equal("snapshot" in payload, false);
  assert.equal("projectKey" in payload, false);
  const stale = afterCalibrationChange({ evidence: { readinessStatus: "validated_for_defined_scope" }, status: "completed" });
  assert.equal(stale.evidence, null);
});

test("payloads stay on the synthetic catalog and omit project identity", () => {
  const capacity = comparisonPayload({ ...defaultConfig(), extraCapacity: 2 });
  assert.equal(capacity.intervention, "add-capacity");
  assert.equal(capacity.extraCapacity, 2);
  assert.equal("projectKey" in capacity, false);
  const triage = comparisonPayload({ ...defaultConfig(), intervention: "faster-triage", triageReductionPercent: 40 });
  assert.equal(triage.triageReductionPercent, 40);
});

test("transformation payloads stay on fixture identifiers and experiment volume", () => {
  const payload = transformPayload(
    { fixtureId: "cg5-hybrid-support", approveLabAssumptions: true, evidence: { hybridCompatible: true, constructedModel: {} } },
    defaultTransform(),
    "req-1",
  );
  assert.equal(payload.contractVersion, "cg5.v1");
  assert.equal(payload.fixtureId, "cg5-hybrid-support");
  assert.equal(payload.sourceMode, "synthetic");
  assert.equal(payload.execution.itemCount, 20);
  assert.notEqual(payload.execution.itemCount, 1);
  assert.equal(payload.alternatives.length, 3);
  const changed = transformPayload(
    { fixtureId: "cg5-hybrid-support", approveLabAssumptions: true, evidence: { hybridCompatible: true, constructedModel: {} } },
    { ...defaultTransform(), coverage: 0.75 },
    "req-1",
  );
  assert.notEqual(payload.experimentId, changed.experimentId);
  assert.equal(payload.requestId, "req-1");
  assert.equal("snapshot" in payload, false);
  assert.equal("baselineModel" in payload, false);
  assert.equal("projectKey" in payload, false);
});

test("financial assumption changes keep operational evidence stale-only", () => {
  const stale = afterFinancialChange({
    evidence: { operationalExperimentIdentity: "abc" },
    status: "completed",
    message: null,
    requestId: "eco-req",
  });
  assert.equal(stale.evidence.operationalExperimentIdentity, "abc");
  assert.equal(stale.status, "stale");
  assert.equal(stale.requestId, null);
});

test("empty mapping state still sends suggested statuses", () => {
  const payload = sourceLinkedCalibrationPayload(
    { snapshotFingerprint: "abc", suggestedMapping: { statuses: [{ statusId: "s-open", role: "queue", stageId: null }] } },
    { triageCapacity: 1, resolutionCapacity: 1, triageMeanMinutes: 8, resolutionMeanMinutes: 20, arrivalMeanMinutes: 8640 },
    true,
    [],
    null,
    true,
  );
  assert.equal(payload.operationalMapping.statuses[0].statusId, "s-open");
  assert.equal(payload.operationalMapping.reviewed, true);
  assert.equal(payload.assumptionSet.every((item) => item.approvalStatus === "approved"), true);
});

test("missing snapshot context does not invent a 60-minute arrival", () => {
  const fiveCases = {
    cases: [{}, {}, {}, {}, {}],
    observationWindow: { start: "2026-11-03T08:00:00.000Z", end: "2026-12-03T08:00:00.000Z" },
  };
  assert.equal(Math.round(proposedArrivalMeanMinutes(fiveCases)), 8640);
  assert.equal(proposedArrivalMeanMinutes(null), null);
  const payload = sourceLinkedCalibrationPayload(
    { snapshotFingerprint: "abc", suggestedMapping: { statuses: [{ statusId: "s-open", role: "queue", stageId: null }] } },
    { triageCapacity: 1, resolutionCapacity: 1, triageMeanMinutes: 8, resolutionMeanMinutes: 20 },
    true,
    [],
    null,
    false,
  );
  assert.equal(payload.assumptionSet.some((item) => item.assumptionId === "arrival.mean_interarrival_time"), false);
  assert.equal(payload.assumptionSet.every((item) => item.approvalStatus === "proposed"), true);
});

test("reviewed mapping edits are sent instead of untouched suggestions", () => {
  const payload = sourceLinkedCalibrationPayload(
    { snapshotFingerprint: "abc", suggestedMapping: { statuses: [{ statusId: "s-res", role: "completed", stageId: null }] } },
    { triageCapacity: 1, resolutionCapacity: 1, triageMeanMinutes: 8, resolutionMeanMinutes: 20, arrivalMeanMinutes: 60 },
    true,
    [{ statusId: "s-res", role: "processing", stageId: "resolution" }],
    null,
    true,
  );
  assert.equal(payload.operationalMapping.statuses[0].role, "processing");
  assert.equal(payload.operationalMapping.statuses[0].stageId, "resolution");
  assert.equal(payload.operationalMapping.reviewed, true);
});

test("non-synthetic economics omit the synthetic fixture identity", () => {
  const experiment = {
    evidence: {
      experimentIdentity: "a".repeat(32),
      evidenceToken: "ev1.token",
    },
  };
  const assumptions = { evaluationBasis: "fixed_workload" };
  const manual = economicsPayload(
    { fixtureId: "cg5-hybrid-support", sourceMode: "manual", evidence: { hybridCompatible: true, constructedModel: {} } },
    defaultTransform(),
    experiment,
    assumptions,
    {},
    "req-e",
  );
  assert.equal(manual.fixtureId, undefined);
  assert.equal(manual.sourceMode, "manual");
  const synthetic = economicsPayload(
    { fixtureId: "cg5-hybrid-support", sourceMode: "synthetic", evidence: { hybridCompatible: true, constructedModel: {} } },
    defaultTransform(),
    experiment,
    assumptions,
    {},
    "req-e",
  );
  assert.equal(synthetic.fixtureId, "cg5-hybrid-support");
});

test("custom UI exposes product-max execution volume", () => {
  const app = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../../static/transformation-lab/src/App.jsx"), "utf8");
  assert.match(app, /\[20, 40, 80\]/);
  assert.match(app, /\[2, 5, 8\]/);
  assert.match(app, /afterSourceModeChange/);
  assert.match(app, /sourceEpoch/);
  assert.match(app, /My Operation/);
  assert.match(app, /view.theme/);
  assert.match(app, /CsvImportPanel/);
  assert.match(app, /invalidateRequest/);
  assert.match(app, /function updateTransform[\s\S]*setExperiment\(\(previous\) => invalidateRequest\(previous/);
});

test("source changes discard incompatible operational evidence and keep financial preferences", () => {
  const next = afterSourceModeChange("csv", {
    implementationCost: 18000,
    aiSubscriptionMonthly: 900,
    origin: "source_linked_exploratory",
    expectedDemandPerMonth: 800,
  });
  assert.equal(next.calibration.evidence, null);
  assert.equal(next.calibration.sourceMode, "csv");
  assert.equal(next.importState.snapshot, null);
  assert.equal(next.experiment.evidence, null);
  assert.equal(next.economics.evidence, null);
  assert.equal(next.mappingReviewed, false);
  assert.equal(next.assumptionsApproved, false);
  assert.equal(next.assumptions.origin, originForSource("csv"));
  assert.equal(next.assumptions.implementationCost, 18000);
  assert.equal(next.assumptions.aiSubscriptionMonthly, 900);
  assert.notEqual(next.assumptions.expectedDemandPerMonth, 800);
});

test("active snapshot is source-exclusive", () => {
  const jiraImport = { snapshot: { cases: [{ id: "jira" }] }, mode: "live" };
  const csvCalibration = { sourceMode: "csv", evidence: { snapshot: { cases: [{ id: "csv" }] } } };
  assert.equal(activeSnapshot("csv", jiraImport, csvCalibration).cases[0].id, "csv");
  assert.equal(activeSnapshot("jira", jiraImport, csvCalibration).cases[0].id, "jira");
  assert.equal(activeSnapshot("manual", jiraImport, csvCalibration), null);
});

test("tiny non-zero metrics are not formatted as zero", () => {
  assert.equal(formatMetric(0), "0.000");
  assert.match(formatMetric(0.00004), /e-/i);
});

test("CSV construct payload does not inherit a Jira fingerprint default", () => {
  const csvSnapshot = { contentFingerprint: "c".repeat(64), cases: [{}], observationWindow: { start: "2026-01-01T00:00:00.000Z", end: "2026-01-31T00:00:00.000Z" } };
  const payload = sourceLinkedCalibrationPayload(
    { snapshotFingerprint: "j".repeat(64), snapshot: { contentFingerprint: "j".repeat(64) } },
    { triageCapacity: 1, resolutionCapacity: 1, triageMeanMinutes: 8, resolutionMeanMinutes: 20 },
    true,
    [],
    csvSnapshot,
    true,
  );
  assert.equal(payload.snapshotFingerprint, "c".repeat(64));
});

test("paired improvement copy uses run counts instead of a probability slogan", () => {
  assert.equal(pairedImprovementCopy({ validPairedRunCount: 8, probabilityOfImprovement: 0.625 }), "Improved in 5 of 8 runs");
  assert.equal(comparisonIsInconclusive({ pairedCycleTime: { lower: -1, upper: 2 }, probabilityOfImprovement: 0.5 }), true);
  assert.equal(comparisonIsInconclusive({ pairedCycleTime: { lower: -4, upper: -1 }, probabilityOfImprovement: 1 }), false);
});

test("objective suggestions never force hybrid when the baseline cannot support it", () => {
  const patch = suggestedTransformPatch("evaluate_ai_investment", false);
  assert.equal(patch.includeAssisted, true);
  assert.equal(patch.includeHybrid, false);
  assert.equal(defaultPreferences().objective, null);
});

test("space readiness explains blockers without requiring a constructed model", () => {
  const readiness = spaceReadiness({
    phase: "ready",
    calibration: { evidence: null },
    experiment: { status: "ready" },
    economics: { status: "ready" },
  });
  assert.equal(readiness.lab, "blocked");
  assert.equal(readiness.intelligence, "blocked");
});

test("economics from another experiment identity are not treated as bound", () => {
  assert.equal(
    economicsBoundToExperiment(
      { evidence: { experimentIdentity: "a" } },
      { evidence: { operationalExperimentIdentity: "b" } },
    ),
    false,
  );
});

test("loss-making interventions are not labeled financially attractive", () => {
  const economics = {
    evidence: {
      economicUncertainty: "roi_withheld",
      strategies: [
        { strategyId: "baseline", netBenefit: 0, decisionState: "not_justified_under_the_selected_assumptions" },
        { strategyId: "ai-assisted", netBenefit: -12000, decisionState: "not_justified_under_the_selected_assumptions" },
        { strategyId: "hybrid", netBenefit: -18000, decisionState: "not_justified_under_the_selected_assumptions" },
      ],
    },
  };
  const attractive = financiallyAttractiveAlternative(economics);
  assert.equal(attractive.id, null);
  assert.equal(attractive.kind, "all_losses");
  assert.equal(attractive.leastUnfavorableId, "ai-assisted");
  const positive = financiallyAttractiveAlternative({
    evidence: {
      economicUncertainty: "roi_withheld",
      strategies: [
        { strategyId: "baseline", netBenefit: 0, decisionState: "not_justified_under_the_selected_assumptions" },
        { strategyId: "human-expansion", netBenefit: 4000, decisionState: "economically_attractive_under_current_assumptions" },
      ],
    },
  });
  assert.equal(positive.id, "human-expansion");
  const capacityOnly = financialClassification({
    evidence: {
      strategies: [
        { strategyId: "ai-assisted", netBenefit: 2000, decisionState: "capacity_releasing_without_cash_savings", realizableCashBenefit: 0 },
      ],
    },
  });
  assert.equal(capacityOnly.kind, "operationally_insufficient");
  assert.equal(capacityOnly.attractiveId, null);
  const missingRoi = financialClassification({ evidence: { economicUncertainty: "roi_withheld", strategies: [] } });
  assert.equal(missingRoi.kind, "inconclusive");
  const invalid = financialClassification({ evidence: { strategies: [{ strategyId: "hybrid" }] } });
  assert.equal(invalid.kind, "inconclusive");
  const incompatible = financialClassification({ evidence: { strategies: [{ strategyId: "hybrid", netBenefit: 1, decisionState: "economically_attractive_under_current_assumptions" }] } }, false);
  assert.equal(incompatible.kind, "incompatible");
  const opsFail = financialClassification({
    evidence: {
      strategies: [
        { strategyId: "ai-assisted", netBenefit: 5000, decisionState: "not_justified_under_the_selected_assumptions" },
      ],
    },
  });
  assert.equal(opsFail.kind, "operationally_insufficient");
  const opsWin = financialClassification({
    evidence: {
      strategies: [{ strategyId: "human-expansion", netBenefit: -8000, decisionState: "operationally_beneficial_financially_unattractive" }],
    },
  });
  assert.equal(opsWin.kind, "all_losses");
  assert.equal(opsWin.attractiveId, null);
});

test("missing evidence identities fail closed for decisions and economics", () => {
  const record = {
    ...defaultDecisionRecord(),
    decisionState: "selected",
    selectedAlternativeId: "human-expansion",
    baselineFingerprint: "abc",
    experimentId: "exp-1",
    economicEvaluationId: "eco-1",
  };
  assert.equal(decisionIsStale(record, { evidence: { modelFingerprint: "abc" } }, { evidence: { experimentId: "exp-1" } }, { evidence: { evaluationId: "eco-1" } }), true);
  assert.equal(
    decisionIsStale(
      record,
      { status: "completed", evidence: { modelFingerprint: "abc" } },
      { status: "completed", evidence: { experimentId: "exp-1", experimentIdentity: "exp-1" } },
      { status: "completed", evidence: { economicEvaluationIdentity: "eco-1", operationalExperimentIdentity: "exp-1" } },
    ),
    false,
  );
  assert.equal(decisionIsStale(record, { evidence: { modelFingerprint: "abc" } }, { status: "stale", evidence: { experimentId: "exp-1" } }, { evidence: { evaluationId: "eco-1", operationalExperimentIdentity: "exp-1" } }), true);
  assert.equal(decisionIsStale({ ...record, economicEvaluationId: null }, { evidence: null }, { evidence: { experimentId: "exp-1" } }, { evidence: null }), true);
  const reviewed = afterSourceChangeDecision(record);
  assert.equal(reviewed.decisionState, "requires_review");
  assert.equal(reviewed.userRationale, record.userRationale);
});

test("draft parameter changes mark the constructed baseline outdated", () => {
  const next = afterBaselineDraftChange(
    { status: "completed", evidence: { constructedModel: {}, modelFingerprint: "fp1" } },
    { status: "completed", evidence: { experimentId: "e1" }, requestId: "r1" },
    { status: "completed", evidence: { evaluationId: "eco" } },
  );
  assert.equal(next.calibration.status, "outdated");
  assert.equal(next.experiment.status, "stale");
  assert.equal(next.experiment.evidence.experimentId, "e1");
  assert.equal(canExecuteAgainstBaseline(next.calibration), false);
  assert.equal(canExecuteAgainstBaseline({ status: "completed", evidence: { constructedModel: {}, modelFingerprint: "fp1" } }), true);
  assert.equal(canExecuteAgainstBaseline({ status: "preview", evidence: { constructedModel: {}, modelFingerprint: "fp1" } }), false);
  assert.equal(canExecuteAgainstBaseline({ status: "failed", evidence: { constructedModel: {}, modelFingerprint: "fp1" } }), false);
  assert.equal(reconstructionFailureStatus({ evidence: { constructedModel: {} } }), "outdated");
  assert.equal(reconstructionFailureStatus({ evidence: null }), "failed");
});

test("process representation distinguishes draft from constructed inventory", () => {
  const draft = processRepresentation({
    sourceMode: "manual",
    manualSpec: { expectedVolume: 1200, observationDays: 30, triageCapacity: 1, resolutionCapacity: 1, triageMeanMinutes: 12, resolutionMeanMinutes: 40, triageToResolutionProbability: 0.9 },
    calibration: { status: "outdated", evidence: { constructedModel: {}, baselineInventory: { canonicalItemCount: 80, triageCapacity: 1, resolutionCapacity: 1, routingTriageToResolution: 0.9 } } },
    snapshot: null,
    jiraStaffing: {},
  });
  assert.equal(draft.kind, "draft");
  assert.equal(draft.volume, 1200);
  const built = processRepresentation({
    sourceMode: "manual",
    manualSpec: { expectedVolume: 1200 },
    calibration: { status: "completed", evidence: { constructedModel: {}, baselineInventory: { canonicalItemCount: 80, triageCapacity: 1 } } },
    snapshot: null,
    jiraStaffing: {},
  });
  assert.equal(built.kind, "constructed");
  assert.equal(built.volume, 1200);
  assert.equal(built.canonicalItemCount, 80);
  assert.equal(built.demandOrigin, "declared");
});

test("stale economics and identity-less decisions are not accepted as current", () => {
  const attractive = {
    status: "stale",
    evidence: {
      strategies: [{ strategyId: "ai-assisted", netBenefit: 4000, decisionState: "economically_attractive_under_current_assumptions" }],
    },
  };
  assert.equal(financialClassification(attractive).kind, "stale");
  assert.equal(financiallyAttractiveAlternative(attractive).id, null);
  assert.equal(
    decisionIsStale(
      { decisionState: "selected", selectedAlternativeId: "human-expansion" },
      { status: "completed", evidence: { modelFingerprint: "abc" } },
      { status: "completed", evidence: { experimentIdentity: "exp-1" } },
      { status: "completed", evidence: { economicEvaluationIdentity: "eco-1", operationalExperimentIdentity: "exp-1" } },
    ),
    true,
  );
});

test("portable analysis uses an explicit schema and economicEvaluationIdentity", () => {
  const exported = portableAnalysis({
    preferences: { objective: "evaluate_ai_investment" },
    sourceMode: "manual",
    calibration: {
      status: "completed",
      evidence: {
        modelFingerprint: "fp",
        evidenceToken: "secret",
        baselineToken: "tok",
        parameterEstimates: [{ parameterId: "triage.capacity", value: 1, unit: "servers", origin: "user_defined" }],
      },
    },
    transform: { itemCount: 20, runCount: 5, includeCapacity: true, extraTriageCapacity: 1, extraResolutionCapacity: 1 },
    experiment: {
      status: "completed",
      evidence: { experimentIdentity: "e1", evidenceToken: "keep-out", alternatives: [], baselineMetrics: {}, experiment: { itemCount: 20, runCount: 5, baseSeed: 20261127 } },
    },
    economics: {
      status: "completed",
      evidence: { economicEvaluationIdentity: "eco", operationalExperimentIdentity: "e1", strategies: [{ strategyId: "hybrid", netBenefit: -1 }] },
    },
    decision: { decisionState: "selected", selectedAlternativeId: "baseline", userRationale: "wait", baselineFingerprint: "fp", experimentId: "e1" },
    assumptions: { hmac: "nope", currency: "EUR", monthlyStaffCostPerFte: 6500 },
  });
  assert.equal(exported.baseline.fingerprint, "fp");
  assert.equal(exported.economicEvaluationIdentity, "eco");
  assert.equal(exported.economicAssumptions.hmac, undefined);
  assert.equal(exported.economicAssumptions.currency, "EUR");
  assert.equal(exported.operationalResults.evidenceToken, undefined);
  assert.equal(JSON.stringify(exported).includes("secret"), false);
  assert.equal(exported.freshness.experiment, "completed");
});

test("hybrid is omitted when the baseline has no completion route", () => {
  const calibration = { fixtureId: "cg3-golden-analytical", evidence: { hybridCompatible: false } };
  assert.equal(hybridSupported(calibration), false);
  const alternatives = selectedAlternatives(defaultTransform(), calibration);
  assert.equal(alternatives.some((item) => item.alternativeId === "hybrid"), false);
});

test("CE-0: a newly recorded decision binds the identities freshness checks against", () => {
  // cg5 evidence carries a request label (experimentId) and a hash (experimentIdentity).
  const calibration = { status: "completed", evidence: { modelFingerprint: "fp", constructedModel: {} } };
  const experiment = { status: "completed", evidence: { experimentId: "jira-lab:label", experimentIdentity: "hash-1" } };
  const economics = { status: "completed", evidence: { economicEvaluationIdentity: "eco-1", operationalExperimentIdentity: "hash-1" } };
  const record = { ...defaultDecisionRecord(), decisionState: "selected", selectedAlternativeId: "human-expansion", userRationale: "mine", ...decisionEvidenceBinding(calibration, experiment, economics) };
  assert.equal(decisionIsStale(record, calibration, experiment, economics), false);
  assert.equal(portableAnalysis({ calibration, experiment, economics, decision: record }).freshness.decision, "recorded");
  // Material operational change: experiment becomes stale.
  assert.equal(decisionIsStale(record, calibration, { ...experiment, status: "stale" }, economics), true);
  // Financial change: recalculated economics get a new identity.
  const recalculated = { status: "completed", evidence: { economicEvaluationIdentity: "eco-2", operationalExperimentIdentity: "hash-1" } };
  assert.equal(decisionIsStale(record, calibration, experiment, recalculated), true);
});

test("CE-0: exported approval reflects the approval that bound the constructed model", () => {
  const built = (boundDraft) => ({ status: "completed", evidence: { modelFingerprint: "fp", constructedModel: {} }, boundDraft });
  assert.equal(constructedModelApproval(built({ mode: "synthetic", approveLabAssumptions: true })), true);
  assert.equal(constructedModelApproval(built({ mode: "csv", assumptionsApproved: false })), false);
  assert.equal(constructedModelApproval(built({ mode: "jira", assumptionsApproved: true })), true);
  assert.equal(constructedModelApproval(built({ mode: "manual" })), null);
  assert.equal(constructedModelApproval({ evidence: null, boundDraft: { mode: "csv", assumptionsApproved: true } }), null);
  // The live Jira/CSV checkbox does not override a synthetic model's bound approval.
  const exported = portableAnalysis({ calibration: built({ mode: "synthetic", approveLabAssumptions: true }), assumptionsApproved: false });
  assert.equal(exported.baseline.assumptionsApprovedForConstructedModel, true);
  assert.equal("approved" in exported.baseline, false);
});

test("CE-0: an unconstructed synthetic source does not show the Jira/CSV draft as its operation", () => {
  const jiraStaffing = { triageCapacity: 2, resolutionCapacity: 3, triageMeanMinutes: 8, resolutionMeanMinutes: 20, routingProbability: 1 };
  const synthetic = processRepresentation({ sourceMode: "synthetic", manualSpec: {}, jiraStaffing, calibration: { status: "none", evidence: null }, snapshot: null });
  assert.equal(synthetic.stages[1].capacity, undefined);
  assert.equal(synthetic.stages[2].meanMinutes, undefined);
  assert.equal(synthetic.stages[2].routing, undefined);
  const csv = processRepresentation({ sourceMode: "csv", manualSpec: {}, jiraStaffing, calibration: { status: "none", evidence: null }, snapshot: null });
  assert.equal(csv.stages[1].capacity, 2);
});

test("ADR-031: recorded work is requested only for a confirmed CSV log", () => {
  const staffing = { triageCapacity: 1, resolutionCapacity: 1, triageMeanMinutes: 8, resolutionMeanMinutes: 20, routingProbability: 1 };
  const snapshot = { contentFingerprint: "f", intervals: [{ intervalType: "recorded_work" }] };
  const csv = { sourceMode: "csv", snapshot };
  const confirmed = sourceLinkedCalibrationPayload(csv, staffing, true, [], snapshot, true, true);
  assert.equal(confirmed.estimationConfiguration.treatWorklogsAsProcessing, true);
  assert.ok(confirmed.assumptionSet.some((row) => row.assumptionId === "worklog.completeness" && row.proposedValue === 1));
  for (const [preview, use] of [[csv, false], [{ sourceMode: "jira", snapshot }, true], [{ sourceMode: "csv", snapshot: { intervals: [] } }, true]]) {
    const payload = sourceLinkedCalibrationPayload(preview, staffing, true, [], preview.snapshot, true, use);
    assert.equal(payload.estimationConfiguration.treatWorklogsAsProcessing, false);
    assert.ok(!payload.assumptionSet.some((row) => row.assumptionId === "worklog.completeness"));
  }
  const used = recordedWorkExplanation({ parameterEstimates: [{ parameterId: "triage.processing_time.mean", estimationMethod: "worklog_episode_mean_exponential", sampleSize: 14 }, { parameterId: "resolution.processing_time.mean", estimationMethod: "approved_assumption", sampleSize: 3 }] }, true);
  assert.equal(used[0].used, true);
  assert.match(used[1].text, /3 complete episodes .*minimum 8/);
});
