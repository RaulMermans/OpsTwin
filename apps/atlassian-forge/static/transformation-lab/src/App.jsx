import { useEffect, useRef, useState } from "react";
import { invoke, view } from "@forge/bridge";
import { DecisionPanel, DecisionWorkspace } from "./decision.jsx";
import { ResultsPanel } from "./results.jsx";
import { CsvImportPanel } from "./csvPanel.jsx";
import {
  INTERVENTIONS,
  OBJECTIVES,
  SECTIONS,
  SOURCE_CARDS,
  GUIDED_MANUAL_FIELDS,
  ADVANCED_MANUAL_FIELDS,
  WINDOW_PRESETS,
  afterBaselineDraftChange,
  afterCalibrationChange,
  afterConfigChange,
  afterFailedImport,
  afterFinancialChange,
  afterSourceChangeDecision,
  afterSourceModeChange,
  activeSnapshot,
  applyCongestedResearchVolume,
  baselineStatusLabel,
  boundDraftFor,
  canExecuteAgainstBaseline,
  economicIdentityOf,
  reconstructionFailureStatus,
  calibrationPayload,
  comparisonPayload,
  defaultAssumptions,
  defaultConfig,
  defaultConstraints,
  defaultDecisionRecord,
  defaultImportConfig,
  defaultManualSpec,
  defaultPreferences,
  defaultTransform,
  evidenceKindLabel,
  experimentStatusLabel,
  originChipLabel,
  originForSource,
  portableAnalysis,
  processRepresentation,
  scenarioComparisonRows,
  sourceLinkedCalibrationPayload,
  expectedDemandForWindow,
  proposedArrivalMeanMinutes,
  economicsPayload,
  hybridSupported,
  invalidateRequest,
  metricById,
  formatMetric,
  selectedAlternatives,
  sensitivityPayload,
  sourceSemantics,
  spaceBlocker,
  spaceReadiness,
  suggestionCopy,
  suggestedTransformPatch,
  transformPayload,
} from "./labState.js";

function metric(value) {
  return formatMetric(value);
}

function qualityLine(item) {
  const measured = item.value === null || item.value === undefined ? "n/a" : Number(item.value).toFixed(3);
  return `${item.metricId}: ${item.status} (${measured}) — ${item.explanation}`;
}

function newRequestId() {
  return `req-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function OperationSummary({ preferences, sourceMode, calibration, snapshot, manualSpec, jiraStaffing, importState }) {
  const process = processRepresentation({ sourceMode, manualSpec, jiraStaffing, calibration, snapshot });
  const inventory = calibration?.evidence?.baselineInventory;
  return (
    <dl>
      <dt>Objective</dt>
      <dd>{preferences.objective ?? "not selected"}</dd>
      <dt>Active source</dt>
      <dd>{sourceMode}</dd>
      <dt>Declared or assumed demand</dt>
      <dd>
        {process.volume == null
          ? "unavailable"
          : `${formatMetric(process.volume, 1)} (${process.demandOrigin.replaceAll("_", " ")})`}
      </dd>
      <dt>Observed cases</dt>
      <dd>{process.observedCases == null ? "unavailable" : process.observedCases}</dd>
      <dt>Canonical model item count</dt>
      <dd>{process.canonicalItemCount == null ? "unavailable — not demand" : process.canonicalItemCount}</dd>
      <dt>Observation period</dt>
      <dd>
        {snapshot?.observationWindow
          ? `${snapshot.observationWindow.start} → ${snapshot.observationWindow.end}`
          : sourceMode === "manual"
            ? `${manualSpec.observationDays} days`
            : "unavailable"}
      </dd>
      <dt>Intake staff</dt>
      <dd>{inventory?.triageCapacity ?? (sourceMode === "manual" ? manualSpec.triageCapacity : jiraStaffing.triageCapacity) ?? "unavailable"}</dd>
      <dt>Resolution staff</dt>
      <dd>{inventory?.resolutionCapacity ?? (sourceMode === "manual" ? manualSpec.resolutionCapacity : jiraStaffing.resolutionCapacity) ?? "unavailable"}</dd>
      <dt>Model classification</dt>
      <dd>{evidenceKindLabel({ sourceMode, calibration, importState })}</dd>
      <dt>Historical validation</dt>
      <dd>{calibration?.evidence?.validationReport?.overallOutcome ?? "not validated"}</dd>
      <dt>Model readiness</dt>
      <dd>{calibration?.status === "outdated" ? "Outdated — reconstruct" : baselineStatusLabel(calibration?.evidence)}</dd>
    </dl>
  );
}

function ProcessStrip({ sourceMode, manualSpec, jiraStaffing, calibration, snapshot, guided }) {
  const process = processRepresentation({ sourceMode, manualSpec, jiraStaffing, calibration, snapshot });
  return (
    <div className="pipeline" aria-label={process.kind === "constructed" ? "Constructed process" : "Proposed draft process"}>
      {process.stages.map((stage) => (
        <div className="stage" key={stage.id}>
          <strong>{stage.label}</strong>
          <p>{process.kind === "constructed" ? "Constructed model" : "Proposed draft — not a validated model"}</p>
          <p>Demand at stage: {stage.volume == null ? "unavailable" : formatMetric(stage.volume, 1)}</p>
          {stage.capacity != null ? <p>Staff: {stage.capacity}</p> : null}
          {stage.meanMinutes != null ? <p>{guided ? "Average handling time" : "Service-time mean"}: {formatMetric(stage.meanMinutes, 1)} min</p> : null}
          {stage.routing != null ? <p>Specialist routing: {formatMetric(stage.routing * 100, 1)}%</p> : null}
          {stage.directCompletion != null ? <p>Supported direct completion: {formatMetric(stage.directCompletion * 100, 1)}%</p> : null}
        </div>
      ))}
    </div>
  );
}

export function App() {
  const [section, setSection] = useState("operation");
  const [operationPane, setOperationPane] = useState("start");
  const [preferences, setPreferences] = useState(defaultPreferences());
  const [decision, setDecision] = useState(defaultDecisionRecord());
  const [navNotice, setNavNotice] = useState(null);
  const [phase, setPhase] = useState("initial");
  const [identity, setIdentity] = useState(null);
  const [project, setProject] = useState(null);
  const [requestTypes, setRequestTypes] = useState(null);
  const [config, setConfig] = useState(defaultConfig());
  const [importConfig, setImportConfig] = useState(defaultImportConfig());
  const [run, setRun] = useState({ status: "ready", evidence: null, message: null, remoteStatus: "not checked" });
  const [calibration, setCalibration] = useState({
    status: "ready",
    evidence: null,
    message: null,
    fixtureId: "cg5-hybrid-support",
    approveLabAssumptions: false,
    sourceMode: "synthetic",
  });
  const [transform, setTransform] = useState(defaultTransform());
  const [experiment, setExperiment] = useState({ status: "ready", evidence: null, message: null, requestId: null });
  const [sensitivity, setSensitivity] = useState({ status: "ready", evidence: null, message: null, requestId: null });
  const [assumptions, setAssumptions] = useState(defaultAssumptions());
  const [constraints, setConstraints] = useState(defaultConstraints());
  const [exploreParameter, setExploreParameter] = useState("aiSubscriptionMonthly");
  const [exploreStrategy, setExploreStrategy] = useState("hybrid");
  const [economics, setEconomics] = useState({ status: "ready", evidence: null, message: null, requestId: null });
  const [sourceMode, setSourceMode] = useState("synthetic");
  const [manualSpec, setManualSpec] = useState(defaultManualSpec());
  const [csvText, setCsvText] = useState("");
  const [csvDraft, setCsvDraft] = useState(null);
  const [jiraStaffing, setJiraStaffing] = useState({
    triageCapacity: 2,
    resolutionCapacity: 3,
    triageMeanMinutes: 8,
    resolutionMeanMinutes: 20,
    arrivalMeanMinutes: null,
    routingProbability: 1,
  });
  const [mappingReviewed, setMappingReviewed] = useState(false);
  const [assumptionsApproved, setAssumptionsApproved] = useState(false);
  const [statusMapping, setStatusMapping] = useState([]);
  const calibrating = useRef(false);
  const experimenting = useRef(false);
  const sourceEpoch = useRef(0);
  const [importState, setImportState] = useState({
    status: "none",
    snapshot: null,
    message: null,
    stale: false,
    mode: null,
  });
  const running = useRef(false);
  const importing = useRef(false);

  useEffect(() => {
    let cancelled = false;
    view.theme?.enable?.().catch(() => {});
    setPhase("loading-project");
    Promise.all([invoke("getLabIdentity"), invoke("getProjectSnapshot"), invoke("getRequestTypes"), view.getContext()])
      .then(([lab, snapshot, types, context]) => {
        if (cancelled) return;
        setIdentity({ ...lab, moduleType: context?.extension?.type ?? null });
        setProject(snapshot);
        setRequestTypes(types);
        if (snapshot?.kind === "untrusted_project" || snapshot?.kind === "missing_context") {
          setPhase("project-denied");
          return;
        }
        if (snapshot?.classification === "permission_denied" || snapshot?.classification === "authentication_failed") {
          setPhase("project-denied");
          return;
        }
        if (snapshot?.classification === "ok") {
          setPhase("ready");
          return;
        }
        setPhase("project-denied");
      })
      .catch((caught) => {
        if (!cancelled) {
          setPhase("failed");
          setRun((current) => ({
            ...current,
            status: "failed",
            message: caught instanceof Error ? caught.message : "The lab could not load project context.",
          }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function updateConfig(patch) {
    setConfig((current) => {
      const next = { ...current, ...patch };
      setRun((previous) => afterConfigChange(previous));
      return next;
    });
  }

  async function runComparison() {
    if (running.current || phase !== "ready") return;
    running.current = true;
    setRun({ status: "running", evidence: null, message: null, remoteStatus: "invoking" });
    try {
      const result = await invoke("runSyntheticComparison", comparisonPayload(config));
      if (result?.status === "ok" && result.evidence) {
        setRun({
          status: "completed",
          evidence: result.evidence,
          message: null,
          remoteStatus: "authenticated",
        });
      } else if (result?.classification === "timeout") {
        setRun({ status: "timeout", evidence: null, message: result.message, remoteStatus: "failed" });
      } else if (result?.kind === "untrusted_project" || result?.kind === "missing_context") {
        setPhase("project-denied");
        setRun({ status: "failed", evidence: null, message: result.message, remoteStatus: "blocked" });
      } else {
        setRun({
          status: "failed",
          evidence: null,
          message: result?.message ?? "The comparison could not be completed.",
          remoteStatus: "failed",
        });
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "The comparison could not be completed.";
      const timeout = /timed out/i.test(message);
      setRun({
        status: timeout ? "timeout" : "failed",
        evidence: null,
        message,
        remoteStatus: "failed",
      });
    } finally {
      running.current = false;
    }
  }

  async function runImport() {
    if (importing.current || phase !== "ready") return;
    if (sourceMode !== "jira") return;
    importing.current = true;
    sourceEpoch.current += 1;
    const epoch = sourceEpoch.current;
    const previous = importState.snapshot;
    setImportState({ status: "running", snapshot: null, message: null, stale: false, mode: "live", stage: "starting" });
    try {
      const result = await invoke("importOperationalSnapshot", { windowDays: importConfig.windowDays });
      if (epoch !== sourceEpoch.current) return;
      if (result?.kind === "untrusted_project" || result?.kind === "missing_context") {
        setPhase("project-denied");
        setImportState({ status: "failed", ...afterFailedImport(previous), message: result.message, mode: "live" });
        applyDraftInvalidation("Jira reimport failed. The previous snapshot is not current.");
      } else if (result?.status === "completed" || result?.status === "partial") {
        setImportState({
          status: result.status,
          snapshot: result.snapshot,
          message: result.status === "partial" ? "Import finished with incomplete extraction." : null,
          stale: false,
          mode: "live",
          stage: result.stage,
        });
        setJiraStaffing((current) => {
          const proposed = proposedArrivalMeanMinutes(result.snapshot);
          if (current.arrivalMeanMinutes == null && proposed != null) {
            return { ...current, arrivalMeanMinutes: proposed };
          }
          return current;
        });
        applyDraftInvalidation("Jira records changed. Reconstruct the model before using previous results.");
      } else {
        setImportState({
          status: result?.classification === "rate_limited" ? "rate_limited" : result?.classification === "timeout" ? "timeout" : "failed",
          ...afterFailedImport(previous),
          message: result?.message ?? "Import failed.",
          mode: "live",
        });
        applyDraftInvalidation("Jira reimport failed. The previous snapshot is not current. Reconstruct after a successful import.");
      }
    } catch (caught) {
      if (epoch !== sourceEpoch.current) return;
      setImportState({
        status: "failed",
        ...afterFailedImport(previous),
        message: caught instanceof Error ? caught.message : "Import failed.",
        mode: "live",
      });
      applyDraftInvalidation("Jira reimport failed. The previous snapshot is not current. Reconstruct after a successful import.");
    } finally {
      importing.current = false;
    }
  }

  async function runSyntheticDemo() {
    if (importing.current || phase !== "ready") return;
    if (sourceMode !== "synthetic") return;
    importing.current = true;
    const epoch = sourceEpoch.current;
    setImportState({ status: "running", snapshot: null, message: null, stale: false, mode: "synthetic-demo" });
    try {
      const result = await invoke("loadSyntheticOperationalDemo", { profile: "golden" });
      if (epoch !== sourceEpoch.current) return;
      if (result?.status === "completed" && result.snapshot) {
        setImportState({
          status: "completed",
          snapshot: result.snapshot,
          message: "Synthetic demonstration data. Not this Jira project's history.",
          stale: false,
          mode: "synthetic-demo",
        });
      } else {
        setImportState({ status: "failed", snapshot: null, stale: false, message: result?.message ?? "Synthetic demo failed.", mode: "synthetic-demo" });
      }
    } catch (caught) {
      if (epoch !== sourceEpoch.current) return;
      setImportState({
        status: "failed",
        snapshot: null,
        stale: false,
        message: caught instanceof Error ? caught.message : "Synthetic demo failed.",
        mode: "synthetic-demo",
      });
    } finally {
      importing.current = false;
    }
  }

  function selectSource(id) {
    setSection("operation");
    setOperationPane(id === "manual" || id === "synthetic" ? "baseline" : "data");
    if (id === sourceMode) return;
    sourceEpoch.current += 1;
    const next = afterSourceModeChange(id, assumptions);
    setSourceMode(id);
    setCalibration(next.calibration);
    setImportState(next.importState);
    setExperiment(next.experiment);
    setEconomics(next.economics);
    setSensitivity(next.sensitivity);
    setMappingReviewed(next.mappingReviewed);
    setAssumptionsApproved(next.assumptionsApproved);
    setStatusMapping(next.statusMapping);
    setAssumptions(next.assumptions);
    setJiraStaffing(next.jiraStaffing);
    setDecision((current) => afterSourceChangeDecision(current));
    setCsvText("");
    setCsvDraft(null);
  }

  function applyDraftInvalidation(message) {
    sourceEpoch.current += 1;
    const note = message ?? "Draft parameters changed. Reconstruct the model before running experiments.";
    setCalibration((current) => afterBaselineDraftChange(current, { evidence: null }, { evidence: null }, note).calibration);
    setExperiment((current) => invalidateRequest(current, note));
    setEconomics((current) => invalidateRequest(current, note));
    setSensitivity((current) => invalidateRequest(current, note));
  }

  function goTo(id) {
    const readiness = spaceReadiness({ phase, calibration, experiment, economics });
    setNavNotice(spaceBlocker(id, readiness));
    setSection(id);
    if (id === "operation") setOperationPane((current) => current || "start");
  }

  function applyBaselineResult(result, mode, epoch, boundDraft) {
    if (epoch !== sourceEpoch.current) return;
    if (result?.status === "review_required" || result?.kind === "missing_principal") {
      setCalibration((current) => ({
        ...current,
        status: current.evidence?.constructedModel ? "outdated" : result.status === "review_required" ? "preview" : "failed",
        message: result.message,
      }));
      if (result.status === "review_required") setMappingReviewed(false);
      return;
    }
    if (result?.status === "ok" && result.evidence) {
      setCalibration((current) => {
        if (!result.evidence.constructedModel && current.evidence?.constructedModel) {
          return {
            ...current,
            status: "outdated",
            sourceMode: mode,
            message: result.evidence.disclosure ?? "Inspection did not replace the constructed baseline. Reconstruct to apply new evidence.",
          };
        }
        return {
          ...current,
          status: result.evidence.constructedModel ? "completed" : "preview",
          evidence: result.evidence,
          sourceMode: mode,
          boundDraft: result.evidence.constructedModel ? boundDraft ?? current.boundDraft : current.boundDraft,
          message: result.evidence.disclosure,
        };
      });
      if (!result.evidence.constructedModel && Array.isArray(result.evidence.suggestedMapping?.statuses)) {
        setStatusMapping(result.evidence.suggestedMapping.statuses);
        setMappingReviewed(false);
      }
      if (result.evidence.constructedModel) {
        setAssumptions((current) => ({
          ...current,
          origin: originForSource(mode),
          baselineTriageFte: result.evidence.baselineInventory?.triageCapacity ?? current.baselineTriageFte,
          baselineResolutionFte: result.evidence.baselineInventory?.resolutionCapacity ?? current.baselineResolutionFte,
        }));
        setExperiment({ status: "ready", evidence: null, message: "Baseline changed. Previous experiment results are stale.", requestId: null });
        setEconomics({ status: "ready", evidence: null, message: null, requestId: null });
      }
      return;
    }
    setCalibration((current) => ({
      ...current,
      status: reconstructionFailureStatus(current),
      evidence: current.evidence,
      message: result?.message ?? "Baseline construction failed.",
    }));
  }

  async function runCalibration() {
    if (calibrating.current || phase !== "ready") return;
    const epoch = sourceEpoch.current;
    calibrating.current = true;
    setCalibration((current) => ({ ...current, status: "running", message: null, sourceMode: "synthetic" }));
    try {
      const result = await invoke("constructBaseline", {
        ...calibrationPayload(calibration.fixtureId, calibration.approveLabAssumptions),
        sourceMode: "synthetic",
      });
      applyBaselineResult(result, "synthetic", epoch, boundDraftFor("synthetic", { fixtureId: calibration.fixtureId, approveLabAssumptions: calibration.approveLabAssumptions }));
    } catch (caught) {
      if (epoch !== sourceEpoch.current) return;
      setCalibration((current) => ({
        ...current,
        status: reconstructionFailureStatus(current),
        evidence: current.evidence,
        message: caught instanceof Error ? caught.message : "Synthetic calibration failed.",
      }));
    } finally {
      calibrating.current = false;
    }
  }

  async function runManualBaseline() {
    if (calibrating.current || phase !== "ready") return;
    const epoch = sourceEpoch.current;
    calibrating.current = true;
    setCalibration((current) => ({ ...current, status: "running", message: null, sourceMode: "manual" }));
    try {
      const result = await invoke("constructBaseline", { sourceMode: "manual", manual: manualSpec });
      applyBaselineResult(result, "manual", epoch, boundDraftFor("manual", manualSpec));
    } catch (caught) {
      if (epoch !== sourceEpoch.current) return;
      setCalibration((current) => ({
        ...current,
        status: reconstructionFailureStatus(current),
        evidence: current.evidence,
        message: caught instanceof Error ? caught.message : "Manual baseline failed.",
      }));
    } finally {
      calibrating.current = false;
    }
  }

  async function runJiraBaseline(construct) {
    if (calibrating.current || phase !== "ready") return;
    if (sourceMode !== "jira") {
      setCalibration((current) => ({
        ...current,
        status: "failed",
        message: "Switch to the Jira source before inspecting or constructing a Jira baseline.",
      }));
      return;
    }
    if (!importState.snapshot || importState.mode === "synthetic-demo") {
      setCalibration((current) => ({
        ...current,
        status: "failed",
        message: "Import authorized Jira records first. Synthetic demonstration data is not substituted.",
      }));
      return;
    }
    const epoch = sourceEpoch.current;
    calibrating.current = true;
    setCalibration((current) => ({ ...current, status: "running", message: null, sourceMode: "jira" }));
    try {
      const result = await invoke("constructBaseline", {
        sourceMode: "jira",
        windowDays: importState.snapshot.importConfiguration?.windowDays ?? importConfig.windowDays,
        observationWindow: {
          ...importState.snapshot.observationWindow,
          windowDays: importState.snapshot.importConfiguration?.windowDays ?? importConfig.windowDays,
        },
        calibration: construct
          ? sourceLinkedCalibrationPayload(
              calibration.sourceMode === "jira" ? calibration.evidence : null,
              jiraStaffing,
              mappingReviewed,
              statusMapping,
              importState.snapshot,
              assumptionsApproved,
            )
          : undefined,
      });
      applyBaselineResult(
        result,
        "jira",
        epoch,
        boundDraftFor("jira", { staffing: jiraStaffing, mappingReviewed, assumptionsApproved, statusMapping, fingerprint: importState.snapshot?.contentFingerprint }),
      );
    } catch (caught) {
      if (epoch !== sourceEpoch.current) return;
      setCalibration((current) => ({
        ...current,
        status: reconstructionFailureStatus(current),
        evidence: current.evidence,
        message: caught instanceof Error ? caught.message : "Source-linked baseline failed.",
      }));
    } finally {
      calibrating.current = false;
    }
  }

  async function runCsvBaseline(construct) {
    if (calibrating.current || phase !== "ready") return;
    if (sourceMode !== "csv") {
      setCalibration((current) => ({
        ...current,
        status: "failed",
        message: "Switch to the CSV source before validating or constructing a CSV baseline.",
      }));
      return;
    }
    if (!csvDraft?.confirmed || !csvText) {
      setCalibration((current) => ({
        ...current,
        status: "failed",
        message: "Confirm the minimized CSV before validation or construction. The original spreadsheet is not sent.",
      }));
      return;
    }
    const epoch = sourceEpoch.current;
    calibrating.current = true;
    setCalibration((current) => ({ ...current, status: "running", message: null, sourceMode: "csv" }));
    const csvPreview = calibration.sourceMode === "csv" ? calibration.evidence : null;
    try {
      const result = await invoke("constructBaseline", {
        sourceMode: "csv",
        csvText,
        calibration: construct
          ? sourceLinkedCalibrationPayload(
              csvPreview,
              jiraStaffing,
              mappingReviewed,
              statusMapping,
              csvPreview?.snapshot,
              assumptionsApproved,
            )
          : undefined,
      });
      applyBaselineResult(
        result,
        "csv",
        epoch,
        boundDraftFor("csv", { staffing: jiraStaffing, mappingReviewed, assumptionsApproved, statusMapping }),
      );
    } catch (caught) {
      if (epoch !== sourceEpoch.current) return;
      setCalibration((current) => ({
        ...current,
        status: reconstructionFailureStatus(current),
        evidence: current.evidence,
        message: caught instanceof Error ? caught.message : "CSV baseline failed.",
      }));
    } finally {
      calibrating.current = false;
    }
  }

  function updateTransform(patch) {
    sourceEpoch.current += 1;
    setTransform((current) => ({ ...current, ...patch }));
    setExperiment((previous) =>
      previous.evidence
        ? { status: "stale", evidence: previous.evidence, message: "Results are stale because the configuration changed.", requestId: null }
        : previous,
    );
    setEconomics((previous) => invalidateRequest(previous, "Economic results are stale because operational inputs changed."));
    setSensitivity((previous) => invalidateRequest(previous, "Sensitivity results are stale because operational inputs changed."));
  }

  function updateAssumptions(patch) {
    setAssumptions((current) => ({ ...current, ...patch }));
    setEconomics((previous) => afterFinancialChange(previous));
  }

  function updateConstraints(patch) {
    setConstraints((current) => ({ ...current, ...patch }));
    setEconomics((previous) => afterFinancialChange(previous));
  }

  async function runExperiment() {
    if (experimenting.current || phase !== "ready") return;
    if (!canExecuteAgainstBaseline(calibration)) {
      setExperiment({
        status: "invalid",
        evidence: experiment.evidence,
        message: calibration.status === "outdated"
          ? "The constructed baseline is outdated. Reconstruct the model from the current draft before running experiments."
          : "Construct a baseline first. Interventions are not run against structurally invalid models.",
        requestId: experiment.requestId,
      });
      return;
    }
    const alternatives = selectedAlternatives(transform, calibration);
    if (alternatives.length === 0) {
      setExperiment({
        status: "invalid",
        evidence: null,
        message: "Select at least one compatible alternative.",
        requestId: null,
      });
      return;
    }
    const requestId = newRequestId();
    const epoch = sourceEpoch.current;
    experimenting.current = true;
    setExperiment({ status: "running", evidence: null, message: null, requestId });
    try {
      const result = await invoke("runTransformationExperiment", transformPayload(calibration, transform, requestId));
      setExperiment((current) => {
        if (current.requestId !== requestId || epoch !== sourceEpoch.current) {
          return current;
        }
        if (result?.status === "ok" && result.evidence) {
          return {
            status:
              result.evidence.experimentStatus === "complete"
                ? "completed"
                : result.evidence.experimentStatus,
            evidence: result.evidence,
            message: result.evidence.disclosure,
            requestId,
          };
        }
        return {
          status: result?.classification === "timeout" ? "timeout" : "failed",
          evidence: null,
          message: result?.message ?? "The transformation experiment failed.",
          requestId,
        };
      });
      if (result?.status === "ok" && epoch === sourceEpoch.current) {
        setEconomics({ status: "ready", evidence: null, message: "Operational evidence updated. Evaluate investment to refresh economics.", requestId: null });
        setSection("intelligence");
        setNavNotice(null);
      }
    } catch (caught) {
      setExperiment((current) =>
        current.requestId !== requestId || epoch !== sourceEpoch.current
          ? current
          : {
              status: /timed out/i.test(String(caught)) ? "timeout" : "failed",
              evidence: null,
              message: caught instanceof Error ? caught.message : "The transformation experiment failed.",
              requestId,
            },
      );
    } finally {
      experimenting.current = false;
    }
  }

  async function runSensitivity() {
    if (experimenting.current || phase !== "ready" || !canExecuteAgainstBaseline(calibration)) return;
    if (transform.sensitivityParameter === "autoCompleteFraction" && !hybridSupported(calibration)) {
      setSensitivity({
        status: "invalid",
        evidence: null,
        message: "This baseline does not support automated resolution. Select the hybrid-capable transformation baseline.",
        requestId: null,
      });
      return;
    }
    const requestId = newRequestId();
    const epoch = sourceEpoch.current;
    experimenting.current = true;
    setSensitivity({ status: "running", evidence: null, message: null, requestId });
    try {
      const result = await invoke("runTransformationExperiment", sensitivityPayload(calibration, transform, requestId));
      setSensitivity((current) => {
        if (current.requestId !== requestId || epoch !== sourceEpoch.current) return current;
        if (result?.status === "ok" && result.evidence) {
          return { status: "completed", evidence: result.evidence, message: null, requestId };
        }
        return { status: "failed", evidence: null, message: result?.message ?? "Sensitivity run failed.", requestId };
      });
    } catch (caught) {
      setSensitivity((current) =>
        current.requestId !== requestId || epoch !== sourceEpoch.current
          ? current
          : { status: "failed", evidence: null, message: caught instanceof Error ? caught.message : "Sensitivity run failed.", requestId },
      );
    } finally {
      experimenting.current = false;
    }
  }

  async function runEconomics(explore) {
    if (experimenting.current || phase !== "ready") return;
    if (!experiment.evidence || experiment.status === "stale" || experiment.status === "failed") {
      setEconomics({
        status: "invalid",
        evidence: economics.evidence,
        message: "Run a current transformation experiment before economic evaluation.",
        requestId: economics.requestId,
      });
      return;
    }
    if (experiment.evidence.experimentStatus === "failed") {
      setEconomics({
        status: "failed",
        evidence: null,
        message: "A failed experiment cannot produce an economic comparison.",
        requestId: null,
      });
      return;
    }
    const requestId = newRequestId();
    const epoch = sourceEpoch.current;
    experimenting.current = true;
    setEconomics({ status: "running", evidence: economics.evidence, message: null, requestId });
    try {
      const result = await invoke(
        "runEconomicEvaluation",
        economicsPayload(calibration, transform, experiment, assumptions, constraints, requestId, explore),
      );
      setEconomics((current) => {
        if (current.requestId !== requestId || epoch !== sourceEpoch.current) return current;
        if (result?.status === "ok" && result.evidence) {
          return { status: "completed", evidence: result.evidence, message: null, requestId };
        }
        return {
          status: "failed",
          evidence: current.evidence,
          message: result?.message ?? "The economic evaluation failed.",
          requestId,
        };
      });
    } catch (caught) {
      setEconomics((current) =>
        current.requestId !== requestId || epoch !== sourceEpoch.current
          ? current
          : {
              status: "failed",
              evidence: current.evidence,
              message: caught instanceof Error ? caught.message : "The economic evaluation failed.",
              requestId,
            },
      );
    } finally {
      experimenting.current = false;
    }
  }

  const intervention = INTERVENTIONS[config.intervention];
  const projectOk = project?.classification === "ok";
  const jiraStatus = projectOk ? "connected" : phase === "loading-project" ? "checking" : "blocked";
  const parameterValue =
    config.intervention === "add-capacity" ? config.extraCapacity : config.triageReductionPercent;
  const snapshot = activeSnapshot(sourceMode, importState, calibration);
  const cases = metricById(snapshot, "observed_case_count");
  const cycle = metricById(snapshot, "cycle_time_minutes");
  const liveEmpty = importState.status === "completed" && snapshot?.completenessStatus === "empty";
  const hybridOk = hybridSupported(calibration);
  const guided = preferences.experienceLevel === "guided";
  const readiness = spaceReadiness({ phase, calibration, experiment, economics });
  const nextAction =
    phase !== "ready"
      ? "Resolve project access."
      : !preferences.objective
        ? "Choose an objective. This orders suggestions and does not change numbers."
        : !calibration.evidence?.constructedModel
          ? "Choose a data source, construct a baseline, and review assumptions."
          : experiment.status !== "completed" && experiment.status !== "partial"
            ? "Configure alternatives in Transformation Lab and run the comparison."
            : economics.status === "completed"
              ? "Record your decision. OpsTwin does not choose for you."
              : "Inspect Intelligence, then evaluate investment assumptions.";

  return (
    <main className={`lab ${guided ? "guided" : "advanced"}`}>
      <p className="eyebrow">Development integration — Codegeist 2026 · CG-8 · PX-2.1</p>
      <h1>OpsTwin for Jira</h1>
      <h2>Simulate before you automate</h2>
      <p>
        Your operation. Your data. Your assumptions. Your experiments. Your decision. Compare human capacity, AI-assisted
        processing, and hybrid automation against one constructed baseline. User-defined models are exploratory unless
        independent historical validation is shown. Synthetic demonstration is optional and is not substituted when your
        data fails validation.
      </p>
      <div className="toolbar">
        <button
          type="button"
          aria-pressed={guided}
          onClick={() => setPreferences((current) => ({ ...current, experienceLevel: "guided" }))}
        >
          Guided
        </button>
        <button
          type="button"
          aria-pressed={!guided}
          onClick={() => setPreferences((current) => ({ ...current, experienceLevel: "advanced" }))}
        >
          Advanced
        </button>
        <span className="hint">Same analytical state. Changing mode does not reset parameters or results.</span>
      </div>

      <nav className="sections" aria-label="Workspace">
        {SECTIONS.map((item) => (
          <button key={item.id} type="button" onClick={() => goTo(item.id)} aria-current={section === item.id ? "page" : undefined}>
            {item.label}
            <small>{readiness[item.id]}</small>
          </button>
        ))}
      </nav>
      {navNotice ? <p className="status" role="status">{navNotice}</p> : null}

      {phase === "loading-project" ? <p>Loading project…</p> : null}
      {phase === "project-denied" ? <p className="alert" role="alert">{project?.message ?? "This user cannot access the current project."}</p> : null}
      {phase === "failed" ? <p className="alert" role="alert">{run.message}</p> : null}

      {section === "operation" && operationPane === "start" ? (
        <section>
          <div className="grid">
            <div className="card">
              <strong>Project</strong>
              {projectOk ? `${project.name} (${project.projectKey})` : identity?.projectKey ?? "not provided"}
            </div>
            <div className="card">
              <strong>Jira connection</strong>
              {jiraStatus}
            </div>
            <div className="card">
              <strong>Operational snapshot</strong>
              {importState.status === "none"
                ? "no live import"
                : `${importState.status}${importState.mode === "synthetic-demo" ? " (synthetic demonstration)" : ""}`}
            </div>
            <div className="card">
              <strong>Source</strong>
              {sourceMode} · {evidenceKindLabel({ sourceMode, calibration, importState })}
            </div>
            <div className="card">
              <strong>Baseline</strong>
              {baselineStatusLabel(calibration.evidence)}
            </div>
            <div className="card">
              <strong>Latest experiment</strong>
              {experiment.status === "completed" || experiment.status === "partial" ? experiment.status : "none in this session"}
            </div>
          </div>
          {importState.mode !== "synthetic-demo" && snapshot && !liveEmpty ? (
            <dl>
              <dt>Cases observed</dt>
              <dd>{cases?.value ?? snapshot.cases.length}</dd>
              <dt>Cycle time p50 (minutes)</dt>
              <dd>{cycle?.value?.p50 ?? "unavailable"}</dd>
              <dt>Open at window end</dt>
              <dd>{metricById(snapshot, "open_cases_at_window_end")?.value ?? "unavailable"}</dd>
              <dt>Resolved</dt>
              <dd>{metricById(snapshot, "resolution_count")?.value ?? "unavailable"}</dd>
            </dl>
          ) : (
            <p className="banner">
              {liveEmpty
                ? "The authorized query succeeded and observed no cases. Synthetic numbers are not substituted into this overview."
                : "No live operational history is shown here. Import this project's records, describe a user-defined model, or load a synthetic demonstration. Synthetic numbers are never substituted into an empty Jira snapshot."}
            </p>
          )}
          {(snapshot?.dataQuality ?? []).filter((item) => item.status === "fail" || item.status === "warning").length ? (
            <div className="status">
              {(snapshot.dataQuality ?? [])
                .filter((item) => item.status === "fail" || item.status === "warning")
                .map((item) => (
                  <p key={item.metricId}>{qualityLine(item)}</p>
                ))}
            </div>
          ) : null}
          <h3>What do you need to decide?</h3>
          <p>This choice orders suggested experiments, metric emphasis, and guidance. It does not change simulation math or hide an unfavorable result. AI is not auto-selected.</p>
          <div className="grid">
            {OBJECTIVES.map((item) => (
              <button
                key={item.id}
                type="button"
                className="card"
                aria-pressed={preferences.objective === item.id}
                onClick={() => {
                  setPreferences((current) => ({
                    ...current,
                    objective: item.id,
                    dismissedSuggestions: false,
                    onboardingCompleted: true,
                  }));
                  setDecision((current) =>
                    current.decisionState === "no_decision_yet" || current.decisionState === "undecided"
                      ? current
                      : { ...current, decisionState: "requires_review" },
                  );
                }}
              >
                <strong>{item.label}</strong>
                {item.detail}
              </button>
            ))}
          </div>
          {preferences.objective ? (
            <p className="banner">{suggestionCopy(preferences.objective, hybridOk, Boolean(calibration.evidence?.constructedModel))}</p>
          ) : (
            <p className="banner">You can skip this. Suggestions stay off until you pick an objective.</p>
          )}
          <button
            className="secondary"
            type="button"
            onClick={() =>
              setPreferences((current) => ({ ...current, objective: null, dismissedSuggestions: true, onboardingCompleted: true }))
            }
          >
            Skip objective
          </button>
          <label className="stack">
            Decision emphasis
            <select
              value={preferences.decisionPriority}
              onChange={(event) => {
                setPreferences((current) => ({ ...current, decisionPriority: event.target.value }));
                setDecision((current) =>
                  current.decisionState === "no_decision_yet" || current.decisionState === "undecided"
                    ? current
                    : { ...current, decisionState: "requires_review" },
                );
              }}
            >
              <option value="balanced">Balanced — operational and financial cards</option>
              <option value="operational">Operational first</option>
              <option value="financial">Financial first</option>
            </select>
          </label>
          <h3>Which operation is this?</h3>
          <div className="grid">
            {SOURCE_CARDS.map(([id, title, detail]) => (
              <button
                key={id}
                type="button"
                className="card"
                aria-pressed={sourceMode === id}
                onClick={() => selectSource(id)}
              >
                <strong>{title}</strong>
                {detail}
              </button>
            ))}
          </div>
          <p className="banner">{sourceSemantics(sourceMode)}</p>
          <OperationSummary
            preferences={preferences}
            sourceMode={sourceMode}
            calibration={calibration}
            snapshot={snapshot}
            manualSpec={manualSpec}
            jiraStaffing={jiraStaffing}
            importState={importState}
          />
          <p className="next">
            <strong>Next:</strong> {nextAction}
          </p>
          <button
            className="primary"
            type="button"
            onClick={() => {
              if (!calibration.evidence?.constructedModel) {
                setOperationPane(sourceMode === "manual" || sourceMode === "synthetic" ? "baseline" : "data");
                return;
              }
              goTo("lab");
            }}
          >
            Continue
          </button>
        </section>
      ) : null}

      {section === "operation" && operationPane !== "start" ? (
        <nav className="panes" aria-label="My Operation">
          {[
            ["start", "Objective & source"],
            ["data", "Active source"],
            ["baseline", "Operation & model"],
          ].map(([id, label]) => (
            <button key={id} type="button" onClick={() => setOperationPane(id)} aria-current={operationPane === id ? "true" : undefined}>
              {label}
            </button>
          ))}
        </nav>
      ) : null}

      {section === "operation" && operationPane === "data" && phase === "ready" ? (
        <section>
          <h3>Source evidence: {sourceMode}</h3>
          {sourceMode === "jira" ? (
            <>
          <p>
            Connected project {project?.name} ({project?.projectKey}). Service desk{" "}
            {requestTypes?.serviceDeskId ?? "not visible"}. Authorization follows the signed-in Jira user.
          </p>
          <p>Read-only import of issue metadata, changelogs, worklogs, and SLA cycles. Descriptions, comments, and attachments are not retrieved. Missing values are not shown as zero. Status residence is not processing time. Assignee counts are not staffing capacity.</p>
            </>
          ) : (
            <p>{sourceSemantics(sourceMode)}</p>
          )}
          {sourceMode === "jira" ? (
            <>
          <label className="stack">
            Observation window
            <select
              value={importConfig.windowDays}
              onChange={(event) => {
                setImportConfig({ windowDays: Number(event.target.value) });
                applyDraftInvalidation("Observation window changed. Re-import and reconstruct before using previous results.");
              }}
              disabled={importState.status === "running"}
            >
              {WINDOW_PRESETS.map((days) => (
                <option key={days} value={days}>
                  Last {days} days
                </option>
              ))}
            </select>
          </label>
          <button className="primary" type="button" onClick={runImport} disabled={importState.status === "running"}>
            {importState.status === "running" ? "Importing…" : "Import operational records"}
          </button>
            </>
          ) : null}
          {sourceMode === "jira" || sourceMode === "csv" ? (
          <p className="banner">
            CSV and Jira imports stay minimized: no descriptions, comments, attachments, or personal names are sent to the simulation remote.
            CSV files are parsed in the browser; only confirmed mapped columns are transmitted.
          </p>
          ) : null}
          {sourceMode === "csv" ? (
            <CsvImportPanel
              draft={csvDraft}
              consented={csvDraft?.confirmed ? csvDraft : null}
              busy={calibration.status === "running"}
              onDraftChange={setCsvDraft}
              onConsent={(next) => {
                setCsvDraft(next);
                setCsvText(next.canonical.csvText);
              }}
              onInvalidate={applyDraftInvalidation}
              onClear={() => {
                setCsvDraft(null);
                setCsvText("");
                applyDraftInvalidation("CSV import cleared. Previous CSV evidence is not current.");
              }}
              onValidate={() => runCsvBaseline(false)}
            />
          ) : null}
          {sourceMode === "synthetic" ? (
          <button className="secondary" type="button" onClick={runSyntheticDemo} disabled={importState.status === "running"}>
            Load synthetic demonstration data
          </button>
          ) : null}
          {sourceMode === "manual" ? (
            <p>Configure demand and staffing under Assumptions &amp; model. This page does not reuse Jira or CSV evidence.</p>
          ) : null}
          {importState.status === "running" ? <p>Import in progress{importState.stage ? `: ${importState.stage}` : ""}.</p> : null}
          {importState.status === "failed" || importState.status === "rate_limited" || importState.status === "timeout" ? (
            <p className="alert" role="alert">
              {importState.status}: {importState.message}
              {importState.stale ? " The previous snapshot is not shown as current." : ""}
            </p>
          ) : null}
          {snapshot ? (
            <>
              {importState.mode === "synthetic-demo" ? (
                <p className="status" role="status">Synthetic demonstration. These records are not this project&apos;s live history.</p>
              ) : null}
              {snapshot.completenessStatus === "empty" ? <p>Valid empty dataset: the query succeeded and observed no cases.</p> : null}
              {importState.status === "partial" ? <p className="status" role="status">Partial import. Extraction was truncated. This is not a complete dataset.</p> : null}
              {sourceMode === "jira" ? (
                <dl>
                  <dt>Import status</dt>
                  <dd>
                    {importState.status}
                    {importState.stage ? ` (${importState.stage})` : ""}
                  </dd>
                  <dt>Last successful import this session</dt>
                  <dd>
                    {importState.status === "completed" || importState.status === "partial"
                      ? `${snapshot.importCompletedAt ?? snapshot.importTimestamp ?? "recorded"} · ${snapshot.cases.length} cases retrieved`
                      : "none in this session"}
                  </dd>
                  <dt>Record limit</dt>
                  <dd>{snapshot.importConfiguration?.recordLimit ?? 40} eligible issues in the observation window, newest first. Truncation is not a full-month census.</dd>
                  <dt>Window represented</dt>
                  <dd>
                    {snapshot.extraction?.complete
                      ? "Extraction completed for the authorized query."
                      : `Incomplete (${snapshot.extraction?.truncatedReason ?? "truncated"}). Do not treat this sample as exhaustive demand.`}
                  </dd>
                  <dt>Enrichment</dt>
                  <dd>
                    changelog {snapshot.extraction?.changelogCompleteness ?? "unknown"}; worklog{" "}
                    {snapshot.extraction?.worklogCompleteness ?? "unknown"}; SLA {snapshot.extraction?.slaCompleteness ?? "unknown"}
                  </dd>
                </dl>
              ) : null}
              <h3>Descriptive evidence</h3>
              <dl>
                <dt>Cases observed</dt>
                <dd>{cases?.value ?? snapshot.cases.length}</dd>
                <dt>Lifecycle events</dt>
                <dd>{snapshot.events.length}</dd>
                <dt>Observation window</dt>
                <dd>
                  {snapshot.observationWindow.start} → {snapshot.observationWindow.end}
                </dd>
                <dt>Request-type mix</dt>
                <dd>{JSON.stringify(metricById(snapshot, "request_type_distribution")?.value ?? [])}</dd>
                <dt>Cycle time (p50 minutes)</dt>
                <dd>{cycle?.value?.p50 ?? "unavailable"}</dd>
                <dt>Open at window end</dt>
                <dd>{metricById(snapshot, "open_cases_at_window_end")?.value ?? "unavailable"}</dd>
                <dt>Resolved</dt>
                <dd>{metricById(snapshot, "resolution_count")?.value ?? "unavailable"}</dd>
                <dt>Worklog coverage</dt>
                <dd>{snapshot.extraction?.worklogCompleteness ?? "unavailable"}</dd>
                <dt>SLA evidence</dt>
                <dd>{snapshot.extraction?.slaCompleteness ?? "unavailable"}</dd>
              </dl>
              <h3>Data quality</h3>
              <ul>
                {snapshot.dataQuality.map((item) => (
                  <li key={item.metricId}>{qualityLine(item)}</li>
                ))}
              </ul>
              <p>{snapshot.limitations.join(" ")}</p>
              {snapshot.readiness === "insufficient_for_calibration" ? (
                <p>Evidence is insufficient for calibration: required process observations are missing or incomplete, so parameters cannot be estimated from this snapshot.</p>
              ) : null}
              <p className="banner">
                Live Jira records are minimized before remote calibration. Status residence is not processing time. A successful import is not historical validation.
              </p>
              {sourceMode === "jira" ? (
              <button className="primary" type="button" onClick={() => runJiraBaseline(false)} disabled={calibration.status === "running"}>
                Inspect source-linked mapping
              </button>
              ) : null}
            </>
          ) : (
            <p>No data imported.</p>
          )}
        </section>
      ) : null}

      {section === "operation" && operationPane === "baseline" && phase === "ready" ? (
        <section>
          <h3>Process representation</h3>
          <p>{calibration.status === "outdated" ? "Draft changed. The previous constructed baseline is outdated." : processRepresentation({ sourceMode, manualSpec, jiraStaffing, calibration, snapshot }).kind === "constructed" ? "Constructed model values." : "Proposed draft. This is not a validated model."}</p>
          <ProcessStrip
            sourceMode={sourceMode}
            manualSpec={manualSpec}
            jiraStaffing={jiraStaffing}
            calibration={calibration}
            snapshot={snapshot}
            guided={guided}
          />
          <p className="hint">
            Demand is declared or assumed for the observation period. Observed cases and canonical model item count are separate.
            Experiment workload is the Lab execution setting, not demand.
          </p>
          {calibration.status === "outdated" ? (
            <p className="status" role="status">
              Reconstruct the model before running experiments. Previous results remain visible as outdated evidence, not as the current operation.
            </p>
          ) : null}
          {sourceMode === "manual" ? (
            <>
          <h3>Operational parameters</h3>
          <p className="banner">User-defined exploratory model. Not observed history. Original source evidence is not overwritten when you change these values.</p>
          <div className="grid">
            {(guided ? GUIDED_MANUAL_FIELDS : ADVANCED_MANUAL_FIELDS.map(([key, id]) => [key, id])).map(([key, label, , kind]) => {
              const percent = kind === "percent";
              const display = percent ? (manualSpec[key] ?? 0) * 100 : manualSpec[key];
              return (
              <label key={key} className="stack">
                {label}
                <input
                  type="number"
                  step="any"
                  value={display}
                  onChange={(event) => {
                    const raw = Number(event.target.value);
                    const nextValue = percent ? raw / 100 : raw;
                    setManualSpec((current) => ({ ...current, [key]: nextValue }));
                    applyDraftInvalidation("Manual parameters changed. Reconstruct the model before running experiments.");
                  }}
                />
                {percent ? <span className="hint">Stored as probability {formatMetric(manualSpec[key], 4)} over {manualSpec.observationDays} days.</span> : null}
                {key === "expectedVolume" ? <span className="hint">Period remains {manualSpec.observationDays} days. Volume is not rounded into a different arrival mean here.</span> : null}
              </label>
              );
            })}
          </div>
          <button className="primary" type="button" onClick={runManualBaseline} disabled={calibration.status === "running"}>
            {calibration.status === "outdated" ? "Reconstruct user-defined baseline" : "Construct user-defined baseline"}
          </button>
            </>
          ) : null}
          {(sourceMode === "jira" || sourceMode === "csv") && calibration.sourceMode === sourceMode && (calibration.evidence?.suggestedMapping || (sourceMode === "jira" && importState.snapshot)) ? (
            <>
              <h3>Source-linked assumptions</h3>
              <p>Capacity, processing times, arrival, and routing are not inferred from assignees or status residence. Mapping review does not approve these values.</p>
              {(() => {
                const reviewed = sourceMode === "jira" ? importState.snapshot : calibration.evidence?.snapshot;
                const proposed = proposedArrivalMeanMinutes(reviewed);
                const demand = expectedDemandForWindow(jiraStaffing.arrivalMeanMinutes, reviewed);
                const proposedDemand = expectedDemandForWindow(proposed, reviewed);
                const estimated = Number.isFinite(jiraStaffing.arrivalMeanMinutes) && jiraStaffing.arrivalMeanMinutes === proposed;
                return (
                  <p>
                    Proposed interarrival from {reviewed?.cases?.length ?? 0} cases over the reviewed window:
                    {" "}
                    {proposed == null ? "unavailable (no silent default)" : `${proposed.toFixed(1)} minutes`}
                    {proposedDemand != null ? ` (${proposedDemand.toFixed(2)} expected requests in the window).` : "."}
                    {" "}
                    Current value is {estimated ? "the snapshot proposal (assumed, not an empirical rate)" : "a manual assumption"}
                    {demand != null ? ` implying ${demand.toFixed(2)} requests in the window.` : "."}
                  </p>
                );
              })()}
              <div className="grid">
                {[
                  ["arrivalMeanMinutes", guided ? "How many minutes typically pass between incoming requests?" : "Mean interarrival minutes"],
                  ["triageCapacity", guided ? "Available staff on intake" : "Triage staff"],
                  ["resolutionCapacity", guided ? "Available staff on specialist resolution" : "Resolution staff"],
                  ["triageMeanMinutes", guided ? "Average handling time at intake (minutes)" : "Triage minutes"],
                  ["resolutionMeanMinutes", guided ? "Average handling time at resolution (minutes)" : "Resolution minutes"],
                  ["routingProbability", guided ? "What percentage of requests needs specialist support?" : "P(triage → resolution)"],
                ].map(([key, label]) => (
                  <label key={key} className="stack">
                    {label}
                    <input
                      type="number"
                      step="any"
                      value={key === "routingProbability" && guided && jiraStaffing[key] != null ? jiraStaffing[key] * 100 : (jiraStaffing[key] ?? "")}
                      onChange={(event) => {
                        const raw = event.target.value === "" ? null : Number(event.target.value);
                        const value = key === "routingProbability" && guided && raw != null ? raw / 100 : raw;
                        setJiraStaffing((current) => ({ ...current, [key]: value }));
                        setAssumptionsApproved(false);
                        applyDraftInvalidation("Assumptions changed. Reconstruct the baseline before using results.");
                      }}
                    />
                  </label>
                ))}
              </div>
              <label className="inline">
                <input
                  type="checkbox"
                  checked={assumptionsApproved}
                  onChange={(event) => {
                    setAssumptionsApproved(event.target.checked);
                    applyDraftInvalidation("Assumption approval changed. Reconstruct the baseline before using results.");
                  }}
                />
                I approve these arrival, staffing, processing, and routing values as analyst assumptions for an exploratory model.
              </label>
              <h3>Operational mapping</h3>
              <p>Suggested mappings are not approved facts. Status residence is not processing time.</p>
              {(statusMapping.length ? statusMapping : calibration.evidence?.suggestedMapping?.statuses ?? []).map((item) => (
                <div className="grid" key={item.statusId}>
                  <span>{item.displayName || item.statusId}</span>
                  <label className="stack">
                    Role
                    <select
                      value={item.role}
                      onChange={(event) => {
                        const role = event.target.value;
                        setStatusMapping((current) => {
                          const base = current.length ? current : calibration.evidence?.suggestedMapping?.statuses ?? [];
                          return base.map((row) =>
                            row.statusId === item.statusId
                              ? {
                                  ...row,
                                  role,
                                  stageId: role === "processing" ? row.stageId || "triage" : null,
                                  reviewed: false,
                                }
                              : row,
                          );
                        });
                        setMappingReviewed(false);
                        applyDraftInvalidation("Mapping changed. Reconstruct the baseline before using results.");
                      }}
                    >
                      <option value="queue">Waiting</option>
                      <option value="processing">Processing</option>
                      <option value="completed">Completed</option>
                      <option value="excluded">Excluded</option>
                      <option value="unknown">Unknown</option>
                    </select>
                  </label>
                  {item.role === "processing" ? (
                    <label className="stack">
                      Stage
                      <select
                        value={item.stageId || "triage"}
                        onChange={(event) => {
                          const stageId = event.target.value;
                          setStatusMapping((current) => {
                            const base = current.length ? current : calibration.evidence?.suggestedMapping?.statuses ?? [];
                            return base.map((row) => (row.statusId === item.statusId ? { ...row, stageId, reviewed: false } : row));
                          });
                          setMappingReviewed(false);
                          applyDraftInvalidation("Processing-stage mapping changed. Reconstruct the baseline before using results.");
                        }}
                      >
                        <option value="triage">Triage processing</option>
                        <option value="resolution">Resolution processing</option>
                      </select>
                    </label>
                  ) : null}
                </div>
              ))}
              <label className="inline">
                <input
                  type="checkbox"
                  checked={mappingReviewed}
                  onChange={(event) => {
                    setMappingReviewed(event.target.checked);
                    if (!event.target.checked) {
                      applyDraftInvalidation("Mapping review was withdrawn. Reconstruct the baseline before using results.");
                    }
                  }}
                />
                I reviewed the operational mapping. Status residence is not processing time.
              </label>
              <button className="primary" type="button" onClick={() => (sourceMode === "csv" ? runCsvBaseline(true) : runJiraBaseline(true))} disabled={calibration.status === "running" || !mappingReviewed || !assumptionsApproved}>
                Construct source-linked baseline
              </button>
            </>
          ) : null}
          {sourceMode === "synthetic" ? (
            <>
          <h3>Demonstration fixture</h3>
          <label className="stack">
            Synthetic demonstration baseline
            <select
              value={calibration.fixtureId}
              onChange={(event) => {
                setCalibration((current) => afterCalibrationChange({ ...current, fixtureId: event.target.value }));
                setExperiment({ status: "ready", evidence: null, message: "Calibration changed. Previous experiment results are stale.", requestId: null });
              }}
              disabled={calibration.status === "running"}
            >
              <option value="cg5-hybrid-support">Hybrid-capable support operation (synthetic)</option>
              <option value="cg3-golden-analytical">Golden analytical (synthetic, no auto-complete route)</option>
              <option value="cg3-partially-observable">Partially observable (assumptions required)</option>
            </select>
          </label>
          <p>
            {calibration.fixtureId === "cg5-hybrid-support"
              ? "This template includes an existing triage route to both resolution and completion, so hybrid automation can shift that route."
              : calibration.fixtureId === "cg3-golden-analytical"
                ? "Golden routing completes only through resolution. Hybrid automation is structurally unavailable."
                : "This fixture cannot construct a model until laboratory assumptions are explicitly accepted."}
          </p>
          <label className="inline">
            <input
              type="checkbox"
              checked={calibration.approveLabAssumptions}
              onChange={(event) => {
                setCalibration((current) =>
                  afterCalibrationChange({ ...current, approveLabAssumptions: event.target.checked }),
                );
                setExperiment({ status: "ready", evidence: null, message: "Calibration changed. Previous experiment results are stale.", requestId: null });
              }}
              disabled={calibration.status === "running"}
            />
            I explicitly accept laboratory assumptions for this synthetic fixture
          </label>
          <button className="primary" type="button" onClick={runCalibration} disabled={calibration.status === "running"}>
            {calibration.status === "running" ? "Constructing baseline…" : "Construct baseline"}
          </button>
            </>
          ) : null}
          {calibration.status === "failed" ? <p className="alert" role="alert">{calibration.message}</p> : null}
          {calibration.evidence ? (
            <>
              <h3>Baseline status</h3>
              <dl>
                <dt>Status</dt>
                <dd>{baselineStatusLabel(calibration.evidence)}</dd>
                <dt>Readiness</dt>
                <dd>{calibration.evidence.readinessStatus}</dd>
                <dt>Failure class</dt>
                <dd>{calibration.evidence.failureClass ?? "none"}</dd>
                <dt>Blocked reason</dt>
                <dd>{calibration.evidence.blockedReason ?? "none"}</dd>
                <dt>Hybrid compatible</dt>
                <dd>{calibration.evidence.hybridCompatible ? "yes" : "no"}</dd>
                <dt>Model fingerprint</dt>
                <dd>{calibration.evidence.modelFingerprint ?? "none"}</dd>
              </dl>
              <h3>Assumption review</h3>
              <p>
                Assumptions are not auto-approved. Unknown parameters stay unknown until evidence supports an estimate or you supply a value.
                {guided ? " We can often observe when work enters and leaves a stage without knowing how much active staff time each request requires." : ""}
              </p>
              <table className="compare">
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Value</th>
                    <th>Unit</th>
                    <th>Origin</th>
                    <th>Identifiability</th>
                  </tr>
                </thead>
                <tbody>
                  {(calibration.evidence.parameterEstimates ?? []).map((item) => (
                    <tr key={item.parameterId}>
                      <td>{item.parameterId}</td>
                      <td>{item.value == null ? "unknown" : String(item.value)}</td>
                      <td>{item.unit ?? "—"}</td>
                      <td><span className="chip">{originChipLabel(item.origin)}</span></td>
                      <td>{item.identifiabilityStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <h3>Historical validation</h3>
              <p>
                {calibration.evidence.validationReport
                  ? `${calibration.evidence.validationReport.overallOutcome} (${calibration.evidence.validationReport.validationClass ?? calibration.evidence.validationReport.mode})`
                  : "No independent holdout report."}
              </p>
              {calibration.evidence.constructedModel ? (
                <button className="primary" type="button" onClick={() => goTo("lab")}>
                  Configure transformation experiment
                </button>
              ) : (
                <p>{calibration.evidence.blockedReason ?? "No model was constructed."}</p>
              )}
            </>
          ) : null}
        </section>
      ) : null}

      {section === "lab" && phase === "ready" ? (
        <section>
          {!calibration.evidence?.constructedModel ? (
            <p className="status" role="status">Construct a baseline first. The lab compares alternatives against one immutable constructed model.</p>
          ) : (
            <>
              <dl>
                <dt>Shared baseline</dt>
                <dd>{baselineStatusLabel(calibration.evidence)}</dd>
                <dt>Fingerprint</dt>
                <dd>{calibration.evidence.modelFingerprint}</dd>
                <dt>Evidence kind</dt>
                <dd>{evidenceKindLabel({ sourceMode, calibration, importState })}</dd>
              </dl>
              <p className="banner">
                Experimental overrides live only on this comparison. Original source evidence and the constructed baseline stay intact until you reconstruct.
              </p>
              {preferences.objective && !preferences.dismissedSuggestions ? (
                <div className="status" role="status">
                  <p>{suggestionCopy(preferences.objective, hybridOk, Boolean(calibration.evidence?.constructedModel))}</p>
                  <button
                    className="secondary"
                    type="button"
                    onClick={() => {
                      const patch = suggestedTransformPatch(preferences.objective, hybridOk);
                      if (patch) updateTransform(patch);
                    }}
                  >
                    Apply suggestion
                  </button>
                  <button
                    className="secondary"
                    type="button"
                    onClick={() => setPreferences((current) => ({ ...current, dismissedSuggestions: true }))}
                  >
                    Dismiss
                  </button>
                </div>
              ) : null}
              <p role="status">Experiment status: {experimentStatusLabel(experiment)}{calibration.status === "outdated" ? " — baseline outdated" : ""}</p>
              <h3>What changes</h3>
              <table className="compare">
                <thead>
                  <tr>
                    <th>Strategy</th>
                    <th>Intake staff</th>
                    <th>Resolution staff</th>
                    <th>AI coverage</th>
                    <th>Hybrid auto-complete</th>
                  </tr>
                </thead>
                <tbody>
                  {scenarioComparisonRows(calibration.evidence.baselineInventory, transform).map((row) => (
                    <tr key={row.id}>
                      <td>{row.label}</td>
                      <td>{row.triageCapacity ?? "unavailable"}</td>
                      <td>{row.resolutionCapacity ?? "unavailable"}</td>
                      <td>{row.coverage == null ? "unchanged" : `${Math.round(row.coverage * 100)}%`}</td>
                      <td>{row.autoComplete == null ? "unchanged" : `${Math.round(row.autoComplete * 100)}%`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="hint">Unchanged unless listed: demand, triage duration, routing. Values come from the constructed inventory and your selected catalog options.</p>
              <h3>Alternatives</h3>
              <label className="inline">
                <input type="checkbox" checked={transform.includeCapacity} onChange={(event) => updateTransform({ includeCapacity: event.target.checked })} disabled={experiment.status === "running"} />
                Human capacity expansion
              </label>
              {transform.includeCapacity ? (
                <>
                  <label className="stack">
                    Additional triage staff
                    <select value={transform.extraTriageCapacity} onChange={(event) => updateTransform({ extraTriageCapacity: Number(event.target.value) })} disabled={experiment.status === "running"}>
                      {[0, 1, 2, 3].map((value) => (
                        <option key={value} value={value}>+{value}</option>
                      ))}
                    </select>
                  </label>
                  <label className="stack">
                    Additional resolution staff
                    <select value={transform.extraResolutionCapacity} onChange={(event) => updateTransform({ extraResolutionCapacity: Number(event.target.value) })} disabled={experiment.status === "running"}>
                      {[0, 1, 2, 3].map((value) => (
                        <option key={value} value={value}>+{value}</option>
                      ))}
                    </select>
                  </label>
                </>
              ) : null}
              <label className="inline">
                <input type="checkbox" checked={transform.includeAssisted} onChange={(event) => updateTransform({ includeAssisted: event.target.checked })} disabled={experiment.status === "running"} />
                AI-assisted processing (effective-mean model)
              </label>
              {transform.includeAssisted ? (
                <>
                  <label className="stack">
                    Stage
                    <select value={transform.stageId} onChange={(event) => updateTransform({ stageId: event.target.value })} disabled={experiment.status === "running"}>
                      <option value="triage">Triage</option>
                      <option value="resolution">Resolution</option>
                    </select>
                  </label>
                  <label className="stack">
                    Coverage
                    <select value={transform.coverage} onChange={(event) => updateTransform({ coverage: Number(event.target.value) })} disabled={experiment.status === "running"}>
                      {[0.25, 0.5, 0.75, 1].map((value) => (
                        <option key={value} value={value}>{Math.round(value * 100)}%</option>
                      ))}
                    </select>
                  </label>
                  <label className="stack">
                    Processing-time reduction
                    <select value={transform.processingReduction} onChange={(event) => updateTransform({ processingReduction: Number(event.target.value) })} disabled={experiment.status === "running"}>
                      {[0.2, 0.4, 0.6].map((value) => (
                        <option key={value} value={value}>{Math.round(value * 100)}%</option>
                      ))}
                    </select>
                  </label>
                </>
              ) : null}
              <label className="inline">
                <input
                  type="checkbox"
                  checked={transform.includeHybrid && hybridOk}
                  onChange={(event) => updateTransform({ includeHybrid: event.target.checked })}
                  disabled={experiment.status === "running" || !hybridOk}
                />
                Hybrid automation (existing completion route)
              </label>
              {hybridOk ? (
                transform.includeHybrid ? (
                  <label className="stack">
                    Auto-complete fraction of the existing triage completion option
                    <select value={transform.autoCompleteFraction} onChange={(event) => updateTransform({ autoCompleteFraction: Number(event.target.value) })} disabled={experiment.status === "running"}>
                      {[0.1, 0.25, 0.4].map((value) => (
                        <option key={value} value={value}>{Math.round(value * 100)}%</option>
                      ))}
                    </select>
                  </label>
                ) : null
              ) : (
                <p className="status">
                  This baseline does not support automated resolution. Select the hybrid-capable transformation baseline.
                  <button className="secondary" type="button" onClick={() => { setSection("operation"); setOperationPane("baseline"); }}>
                    Open baseline selection
                  </button>
                </p>
              )}
              <h3>Execution</h3>
              <p>
                Shared demand, empty system, seed 20261127. Default analysis precision is 20 items × 5 replications.
                A larger sample is not automatically more accurate in every context; it costs more execution time and can represent a heavier workload.
                {transform.runCount < 8 ? " Evidence is exploratory at this replication count." : ""} Session-only: refreshing Jira discards results.
              </p>
              {guided ? (
                <p className="banner">
                  Guided uses the current item and replication counts ({transform.itemCount} × {transform.runCount}). Switch to Advanced to change volume. Default is not the 80×8 research demonstration.
                </p>
              ) : (
                <>
              <button
                className="secondary"
                type="button"
                onClick={() => updateTransform(applyCongestedResearchVolume())}
                disabled={experiment.status === "running"}
              >
                Use 80×8 research demonstration volume
              </button>
              <p className="hint">Optional reproducible volume from recorded research. Not this project&apos;s observed demand.</p>
                </>
              )}
              <label className={`stack ${guided ? "advanced-only" : ""}`}>
                Items
                <select value={transform.itemCount} onChange={(event) => updateTransform({ itemCount: Number(event.target.value) })} disabled={experiment.status === "running"}>
                  {[20, 40, 80].map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label className={`stack ${guided ? "advanced-only" : ""}`}>
                Replications
                <select value={transform.runCount} onChange={(event) => updateTransform({ runCount: Number(event.target.value) })} disabled={experiment.status === "running"}>
                  {[2, 5, 8].map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </label>
              <button className="primary" type="button" onClick={runExperiment} disabled={experiment.status === "running"}>
                {experiment.status === "running" ? "Running comparison…" : "Run multi-scenario experiment"}
              </button>
              {experiment.status === "running" ? <p className="banner">Simulation is running. The interface is waiting for the remote, not frozen.</p> : null}
              {experiment.status === "failed" || experiment.status === "timeout" || experiment.status === "invalid" ? (
                <p className="alert" role="alert">{experiment.message}</p>
              ) : null}
              {experiment.status === "stale" ? <p className="status">{experiment.message}</p> : null}
              <h3 className={guided ? "advanced-only" : undefined}>Assumption sensitivity</h3>
              <p className={guided ? "advanced-only" : undefined}>One parameter, three catalog values, same comparison engine. Distinct from Monte Carlo variability.</p>
              <label className={`stack ${guided ? "advanced-only" : ""}`}>
                Parameter
                <select value={transform.sensitivityParameter} onChange={(event) => updateTransform({ sensitivityParameter: event.target.value })} disabled={experiment.status === "running"}>
                  <option value="coverage">AI coverage</option>
                  <option value="processingReduction">AI processing-time reduction</option>
                  <option value="autoCompleteFraction">Automated completion fraction</option>
                  <option value="extraResolutionCapacity">Human resolution capacity</option>
                </select>
              </label>
              <button className={`secondary ${guided ? "advanced-only" : ""}`} type="button" onClick={runSensitivity} disabled={experiment.status === "running" || sensitivity.status === "running"}>
                {sensitivity.status === "running" ? "Running sensitivity…" : "Run sensitivity experiment"}
              </button>
              {sensitivity.status === "failed" || sensitivity.status === "invalid" ? <p className="alert" role="alert">{sensitivity.message}</p> : null}
              {sensitivity.evidence && !guided ? <ResultsPanel evidence={sensitivity.evidence} transform={transform} objective={preferences.objective} /> : null}
            </>
          )}
          {guided ? null : (
          <details>
            <summary>Legacy connectivity comparison (CG-1)</summary>
            <p>Synthetic Support Operations Product Baseline. This path does not use the calibrated model.</p>
            <label className="stack">
              Intervention
              <select value={config.intervention} onChange={(event) => updateConfig({ intervention: event.target.value })} disabled={run.status === "running"}>
                {Object.values(INTERVENTIONS).map((item) => (
                  <option key={item.id} value={item.id}>{item.label}</option>
                ))}
              </select>
            </label>
            <label className="stack">
              {config.intervention === "add-capacity" ? "Additional Level 1 capacity" : "Triage duration reduction"}
              <select
                value={parameterValue}
                onChange={(event) =>
                  updateConfig(
                    config.intervention === "add-capacity"
                      ? { extraCapacity: Number(event.target.value) }
                      : { triageReductionPercent: Number(event.target.value) },
                  )
                }
                disabled={run.status === "running"}
              >
                {intervention.options.map((option) => (
                  <option key={option} value={option}>
                    {config.intervention === "add-capacity" ? `+${option}` : `${option}%`}
                  </option>
                ))}
              </select>
            </label>
            <button className="secondary" type="button" onClick={runComparison} disabled={run.status === "running"}>
              {run.status === "running" ? "Running comparison…" : "Run connectivity comparison"}
            </button>
            {run.status === "completed" && run.evidence ? (
              <dl>
                <dt>Baseline cycle time</dt>
                <dd>{metric(run.evidence.baselineCycleTime?.mean)}</dd>
                <dt>Intervention cycle time</dt>
                <dd>{metric(run.evidence.scenarioCycleTime?.mean)}</dd>
                <dt>Integrity</dt>
                <dd>{run.evidence.integrityStatus}</dd>
              </dl>
            ) : null}
          </details>
          )}
        </section>
      ) : null}

      {section === "intelligence" && phase === "ready" ? (
        <>
          {experiment.status === "stale" || calibration.status === "outdated" ? (
            <p className="status" role="status">
              These operational results are outdated relative to the current draft or baseline. They are not current evidence.
            </p>
          ) : null}
          <ResultsPanel evidence={experiment.evidence} transform={transform} objective={preferences.objective} />
        </>
      ) : null}

      {section === "investment" && phase === "ready" ? (
        <DecisionPanel
          experiment={experiment}
          economics={economics}
          assumptions={assumptions}
          constraints={constraints}
          exploreParameter={exploreParameter}
          onAssumptions={updateAssumptions}
          onConstraints={updateConstraints}
          onEvaluate={() => runEconomics()}
          onExplore={() => {
            const current = Number(assumptions[exploreParameter] ?? 0);
            const high = exploreParameter === "realizationRate" ? 1 : Math.max(current * 2, current + 1);
            runEconomics({
              strategyId: exploreStrategy,
              parameter: exploreParameter,
              low: 0,
              high,
              pointCount: 7,
            });
          }}
          onExploreParameter={setExploreParameter}
          exploreStrategy={exploreStrategy}
          onExploreStrategy={setExploreStrategy}
          objective={preferences.objective}
        />
      ) : null}

      {section === "decision" && phase === "ready" ? (
        <DecisionWorkspace
          preferences={preferences}
          decision={decision}
          calibration={calibration}
          experiment={experiment}
          economics={economics}
          sourceMode={sourceMode}
          assumptions={assumptions}
          transform={transform}
          assumptionsApproved={assumptionsApproved}
          onDecision={(patch) => setDecision((current) => ({ ...current, ...patch }))}
          onAcknowledge={(checked) =>
            setDecision((current) => ({
              ...current,
              acknowledgedLimitations: checked ? ["exploratory"] : [],
            }))
          }
        />
      ) : null}

      <footer>
        <p>
          Minimized operational evidence may leave Forge for calibration and simulation. Arbitrary models are rejected.
          A faster task is not automatically a better operation.
        </p>
      </footer>
    </main>
  );
}
