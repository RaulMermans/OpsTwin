import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { afterCalibrationChange, afterConfigChange, afterFailedImport, afterFinancialChange, calibrationPayload, comparisonPayload, defaultConfig, defaultTransform, economicsPayload, hybridSupported, proposedArrivalMeanMinutes, selectedAlternatives, sourceLinkedCalibrationPayload, transformPayload } from "../../static/transformation-lab/src/labState.js";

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
  });
  assert.equal(stale.evidence.operationalExperimentIdentity, "abc");
  assert.equal(stale.status, "stale");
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
});

test("hybrid is omitted when the baseline has no completion route", () => {
  const calibration = { fixtureId: "cg3-golden-analytical", evidence: { hybridCompatible: false } };
  assert.equal(hybridSupported(calibration), false);
  const alternatives = selectedAlternatives(defaultTransform(), calibration);
  assert.equal(alternatives.some((item) => item.alternativeId === "hybrid"), false);
});
