import { useEffect, useRef, useState } from "react";
import { invoke, view } from "@forge/bridge";
import { DecisionPanel, DecisionWorkspace } from "./decision.jsx";
import { ResultsPanel } from "./results.jsx";
import { CsvImportPanel } from "./csvPanel.jsx";
import {
  Busy,
  Callout,
  Disclosure,
  Empty,
  NumberField,
  Origin,
  PARAMETER_INFO,
  Pill,
  STRATEGY_LABELS,
  Segmented,
  SpaceHead,
  Stat,
  Swatch,
  fmtCount,
  fmtMinutes,
  fmtNumber,
  fmtParameter,
  fmtPercent,
  identifiabilityLabel,
  isNum,
  parameterLabel,
} from "./ui.jsx";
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
  hasRecordedWork,
  recordedWorkExplanation,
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

const SOURCE_UI = {
  jira: { glyph: "J", short: "Read-only import of this project's request history.", meta: "Up to 40 recent cases · no descriptions, comments or attachments" },
  csv: { glyph: "↑", short: "Upload an event log exported from Jira or any other tool.", meta: "Mapped and minimized in your browser · up to 400 rows" },
  manual: { glyph: "✎", short: "Describe volume, staffing, and handling times yourself.", meta: "No upload · user-defined exploratory model" },
  synthetic: { glyph: "◇", short: "Learn the lab on a demonstration operation.", meta: "Not your operation · never replaces your data" },
};

const SOURCE_NAME = { jira: "Jira project", csv: "CSV event log", manual: "Manual model", synthetic: "Synthetic demo" };

const READINESS_TEXT = { ready: "Ready", blocked: "Needs earlier step", complete: "Complete", stale: "Outdated", failed: "Failed" };

const MANUAL_UNITS = {
  expectedVolume: "requests",
  observationDays: "days",
  operatingHoursPerDay: "h / day",
  triageCapacity: "people",
  resolutionCapacity: "people",
  triageMeanMinutes: "min",
  resolutionMeanMinutes: "min",
  triageToResolutionProbability: "%",
  slaMinutes: "min",
};

const MANUAL_GROUPS = [
  ["Demand", ["expectedVolume", "observationDays", "operatingHoursPerDay"]],
  ["Intake", ["triageCapacity", "triageMeanMinutes"]],
  ["Specialist resolution", ["triageToResolutionProbability", "resolutionCapacity", "resolutionMeanMinutes"]],
  ["Service target", ["slaMinutes"]],
];

function modelState(calibration) {
  if (calibration.status === "running") return { tone: "information", text: "Constructing model…" };
  if (calibration.status === "outdated") return { tone: "warning", text: "Model outdated — reconstruct" };
  if (calibration.evidence?.constructedModel) return { tone: "success", text: "Model constructed" };
  if (calibration.status === "failed") return { tone: "danger", text: "Construction failed" };
  return { tone: "neutral", text: "Draft — not constructed" };
}

const STAGE_NAMES = { triage: "Intake", resolution: "Specialist resolution" };

function ProcessFlow({ process, state, guided, workload, arrivalMinutes }) {
  const [, triageRaw, resolutionRaw] = process.stages;
  const triage = { ...triageRaw, label: STAGE_NAMES.triage };
  const resolution = { ...resolutionRaw, label: STAGE_NAMES.resolution };
  const routing = resolution.routing;
  const demandText = process.volume == null ? "Unknown" : fmtNumber(process.volume, 1);
  const demandOrigin = {
    declared: "declared by you",
    assumed_from_observation_window: "assumed from the observation window",
    estimated_from_arrival_assumption: "from the arrival assumption",
    unknown: "not available — not assumed",
  }[process.demandOrigin] ?? process.demandOrigin.replaceAll("_", " ");
  const node = (stage, extra) => (
    <div className="flow-node" key={stage.id}>
      <h4>{stage.label}</h4>
      <span className="flow-figure">
        {stage.capacity ?? "—"} <small>{stage.capacity === 1 ? "person" : "people"}</small>
      </span>
      <span className="flow-meta">{guided ? "Handling time" : "Service-time mean"} {fmtMinutes(stage.meanMinutes)}</span>
      {extra}
    </div>
  );
  return (
    <section className="panel stack" aria-label={state.text}>
      <header>
        <h3>How your operation works</h3>
        <Pill tone={state.tone}>{state.text}</Pill>
        <p>The only route this template supports: requests arrive, intake handles them, and a share goes on to specialist resolution.</p>
      </header>
      <div className="flow" tabIndex={0} role="region" aria-label="Process steps">
        <div className="flow-node" data-kind="terminal">
          <h4>Incoming requests</h4>
          {process.volume == null && isNum(arrivalMinutes) ? (
            <>
              <span className="flow-figure">1 <small>every {fmtMinutes(arrivalMinutes)}</small></span>
              <span className="flow-meta">mean time between requests in the model</span>
            </>
          ) : (
            <>
              <span className="flow-figure">{demandText}</span>
              <span className="flow-meta">{demandOrigin}</span>
            </>
          )}
        </div>
        <div className="flow-edge"><span>all</span></div>
        {node(triage, routing != null && routing < 1 ? <span className="flow-branch">{fmtPercent(1 - routing, 0)} complete at intake</span> : null)}
        <div className="flow-edge"><span>{routing == null ? "share unknown" : fmtPercent(routing, 0)}</span></div>
        {node(resolution)}
        <div className="flow-edge"><span>done</span></div>
        <div className="flow-node" data-kind="terminal">
          <h4>Completed</h4>
          <span className="flow-meta">Requests leave the model here.</span>
        </div>
      </div>
      <dl className="facts">
        <dt>Demand for the period</dt>
        <dd>{process.volume == null ? "Unknown — not assumed" : `${fmtNumber(process.volume, 1)} requests (${demandOrigin})`}</dd>
        <dt>Observed cases</dt>
        <dd>{process.observedCases == null ? "No records imported" : `${fmtCount(process.observedCases)} cases in the snapshot`}</dd>
        <dt>Experiment workload</dt>
        <dd>{workload} — a Lab setting, not demand</dd>
      </dl>
    </section>
  );
}

function AssumptionReview({ evidence, guided, recordedWork }) {
  const rows = evidence.parameterEstimates ?? [];
  const explanation = evidence.sourceMode === "csv" ? recordedWorkExplanation(evidence, recordedWork) : null;
  return (
    <section className="section">
      <header>
        <h3>Assumptions in the constructed model</h3>
        <p>Nothing is auto-approved. Values without evidence stay unknown until you supply them; OpsTwin never fills them with a default.</p>
      </header>
      {explanation ? (
        <Callout tone={explanation.some((item) => item.used) ? "information" : "neutral"} title="Recorded work in your CSV">
          {explanation.map((item) => (
            <p key={item.stageId}>{item.text}</p>
          ))}
        </Callout>
      ) : null}
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable table">
        <table className="data">
          <thead>
            <tr>
              <th scope="col">Parameter</th>
              <th scope="col">Value</th>
              <th scope="col">Origin</th>
              <th scope="col">Evidence</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              const info = PARAMETER_INFO[item.parameterId];
              const shown = fmtParameter(item.parameterId, item.value);
              return (
                <tr key={item.parameterId}>
                  <td className="label">
                    <span className="lead">{parameterLabel(item.parameterId)}</span>
                    {guided && info ? <span className="sub">{info.guidance}</span> : null}
                    <span className="sub code advanced-only">{item.parameterId}</span>
                  </td>
                  <td>
                    {shown ?? <span className="muted">Unknown — not assumed</span>}
                    {!guided && isNum(item.value) ? <span className="sub code">{String(item.value)} {item.unit ?? ""}</span> : null}
                  </td>
                  <td><Origin origin={item.origin} /></td>
                  <td>
                    {identifiabilityLabel(item.identifiabilityStatus)}
                    {isNum(item.sampleSize) && item.sampleSize > 0 && item.identifiabilityStatus === "identifiable" ? <span className="sub">n = {item.sampleSize}</span> : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function StrategyPanel({ id, title, active, onToggle, disabled, affects, changes, unchanged, children, note }) {
  const color = { "human-expansion": "var(--series-human)", "ai-assisted": "var(--series-ai)", hybrid: "var(--series-hybrid)" }[id];
  return (
    <section className="strategy" data-active={String(active)} style={{ "--strategy-color": color }} aria-label={title}>
      <header>
        <div>
          <h3>{title}</h3>
          <span className="hint">Affects: {affects}</span>
        </div>
        <label className="check">
          <input type="checkbox" checked={active} onChange={(event) => onToggle(event.target.checked)} disabled={disabled} />
          <span>Include</span>
        </label>
      </header>
      <dl className="strategy-what">
        <dt>Changes</dt>
        <dd>{changes}</dd>
        <dt>Unchanged</dt>
        <dd>{unchanged}</dd>
      </dl>
      <div className="strategy-controls">{children}</div>
      {note}
    </section>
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
  const [sourceChosen, setSourceChosen] = useState(false);
  const [useRecordedWork, setUseRecordedWork] = useState(false);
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
    setSourceChosen(true);
    if (id === sourceMode) return;
    setUseRecordedWork(false);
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
              useRecordedWork,
            )
          : undefined,
      });
      // The server drops the snapshot from a constructed model; keep the reviewed one for display.
      const kept =
        construct && result?.evidence && !result.evidence.snapshot && csvPreview?.snapshot
          ? { ...result, evidence: { ...result.evidence, snapshot: csvPreview.snapshot } }
          : result;
      applyBaselineResult(
        kept,
        "csv",
        epoch,
        boundDraftFor("csv", { staffing: jiraStaffing, mappingReviewed, assumptionsApproved, statusMapping, useRecordedWork }),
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
    setExperiment((previous) => invalidateRequest(previous, "Results are stale because the configuration changed."));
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
          return { status: "completed", evidence: result.evidence, message: null, requestId, explore: explore ?? null };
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
  const parameterValue =
    config.intervention === "add-capacity" ? config.extraCapacity : config.triageReductionPercent;
  const snapshot = activeSnapshot(sourceMode, importState, calibration);
  const cases = metricById(snapshot, "observed_case_count");
  const cycle = metricById(snapshot, "cycle_time_minutes");
  const liveEmpty = importState.status === "completed" && snapshot?.completenessStatus === "empty";
  const hybridOk = hybridSupported(calibration);
  const guided = preferences.experienceLevel === "guided";
  const readiness = spaceReadiness({ phase, calibration, experiment, economics });
  const constructed = Boolean(calibration.evidence?.constructedModel);
  const state = modelState(calibration);
  const process = processRepresentation({ sourceMode, manualSpec, jiraStaffing, calibration, snapshot });
  const workload = `${transform.itemCount} requests × ${transform.runCount} paired runs`;
  const busy = experiment.status === "running";
  const alternativesSelected = selectedAlternatives(transform, calibration);
  const csvHasRecordedWork = hasRecordedWork(calibration.sourceMode === "csv" ? calibration.evidence?.snapshot : null);
  const attention = [
    !preferences.objective && !preferences.dismissedSuggestions ? "Choose a question to tailor suggestions (optional)." : null,
    !sourceChosen ? "Choose how to bring your operation." : null,
    sourceChosen && sourceMode === "jira" && !importState.snapshot ? "Import this project's records." : null,
    sourceChosen && sourceMode === "csv" && !csvDraft?.confirmed ? "Upload, map and confirm a CSV event log." : null,
    sourceChosen && (sourceMode === "jira" || sourceMode === "csv") && !assumptionsApproved ? "Review and approve staffing and handling-time assumptions." : null,
    sourceChosen && sourceMode === "synthetic" && !calibration.approveLabAssumptions ? "Accept the laboratory assumptions." : null,
    sourceChosen && !constructed ? "Construct the model." : null,
    calibration.status === "outdated" ? "Reconstruct — the draft changed after construction." : null,
  ].filter(Boolean);
  const nextAction =
    phase !== "ready"
      ? "Resolve project access."
      : !sourceChosen
        ? "Choose a data source."
        : !constructed
          ? "Review assumptions and construct the model."
          : experiment.status !== "completed" && experiment.status !== "partial"
            ? "Configure alternatives and run the experiment."
            : economics.status === "completed"
              ? "Record your decision. OpsTwin does not choose for you."
              : "Read the findings, then evaluate the investment.";

  function continueFromOperation() {
    if (!sourceChosen) return;
    if (!constructed) {
      setOperationPane(sourceMode === "manual" || sourceMode === "synthetic" ? "baseline" : "data");
      return;
    }
    goTo("lab");
  }

  const operationPanes = [
    ["start", "Question & source"],
    ["data", "Data"],
    ["baseline", "Model & assumptions"],
  ];

  return (
    <div className={`lab-root ${guided ? "guided" : "advanced"}`}>
      <div className="shell">
        <header className="shell-header">
          <div className="brand">
            <h1>OpsTwin</h1>
            <span className="tagline">Simulate before you automate</span>
          </div>
          <div className="context" aria-label="Operation context">
            <Pill tone="information" plain>{sourceChosen ? SOURCE_NAME[sourceMode] : "No source chosen"}</Pill>
            <Pill tone={state.tone}>{state.text}</Pill>
            {projectOk ? <span className="hint">{project.name} ({project.projectKey})</span> : null}
            {constructed ? <span className="code advanced-only">model {String(calibration.evidence.modelFingerprint).slice(0, 12)}</span> : null}
          </div>
          <div className="mode-switch">
            <Segmented
              legend="Detail level"
              hideLegend
              name="experience"
              value={preferences.experienceLevel}
              options={[
                { value: "guided", label: "Guided" },
                { value: "advanced", label: "Advanced" },
              ]}
              onChange={(value) => setPreferences((current) => ({ ...current, experienceLevel: value }))}
            />
          </div>
        </header>

        <nav className="shell-nav" aria-label="Workspace">
          <ol>
            {SECTIONS.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="nav-item"
                  onClick={() => goTo(item.id)}
                  aria-current={section === item.id ? "page" : undefined}
                >
                  <span className="nav-step" data-state={readiness[item.id]} aria-hidden="true">
                    {readiness[item.id] === "complete" ? "✓" : index + 1}
                  </span>
                  <span className="nav-label">{item.label}</span>
                  <span className="nav-state" data-state={readiness[item.id]}>{READINESS_TEXT[readiness[item.id]] ?? readiness[item.id]}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <main className="shell-main">
          <div className="stack">
            {navNotice ? <Callout tone="warning" role="status">{navNotice}</Callout> : null}
            {phase === "loading-project" ? <Busy>Checking your access to this project…</Busy> : null}
            {phase === "project-denied" ? (
              <Callout tone="danger" title="Project access is required">{project?.message ?? "This user cannot access the current project."}</Callout>
            ) : null}
            {phase === "failed" ? <Callout tone="danger" title="The lab could not load">{run.message}</Callout> : null}

            {section === "operation" ? (
              <>
                <SpaceHead eyebrow="My Operation" title="What do you want to decide?">
                  Pick your question and bring your operation. OpsTwin builds a model of it so you can test changes before you make them.
                  Your data, assumptions and decision stay yours.
                </SpaceHead>
                <div className="row" role="tablist" aria-label="My Operation steps">
                  {operationPanes.map(([id, label], index) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={operationPane === id}
                      className={operationPane === id ? "btn btn-primary" : "btn btn-default"}
                      onClick={() => setOperationPane(id)}
                      disabled={id !== "start" && !sourceChosen}
                    >
                      {index + 1}. {label}
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            {section === "operation" && operationPane === "start" ? (
              <div className="split">
                <div className="stack-lg">
                  <section className="section">
                    <header>
                      <h3>Your question</h3>
                      <p>Orders suggestions and which results appear first. It never changes numbers or hides an unfavourable result. AI is not pre-selected.</p>
                    </header>
                    <div className="choices" style={{ "--choice-min": "200px" }} role="radiogroup" aria-label="Your question">
                      {OBJECTIVES.map((item) => (
                        <label className="choice" key={item.id}>
                          <input
                            type="radio"
                            name="objective"
                            checked={preferences.objective === item.id}
                            onChange={() => {
                              setPreferences((current) => ({ ...current, objective: item.id, dismissedSuggestions: false, onboardingCompleted: true }));
                              setDecision((current) =>
                                current.decisionState === "no_decision_yet" || current.decisionState === "undecided"
                                  ? current
                                  : { ...current, decisionState: "requires_review" },
                              );
                            }}
                          />
                          <span className="choice-body">
                            <span className="choice-title">{item.label}<span className="tick" aria-hidden="true">✓</span></span>
                            <span className="choice-detail">{item.detail}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                    <div className="row">
                      <span className="hint">
                        {preferences.objective
                          ? suggestionCopy(preferences.objective, hybridOk, constructed)
                          : "Optional. Suggestions stay off until you pick a question."}
                      </span>
                      <button
                        className="btn-subtle"
                        type="button"
                        onClick={() => setPreferences((current) => ({ ...current, objective: null, dismissedSuggestions: true, onboardingCompleted: true }))}
                      >
                        {preferences.objective ? "Clear question" : "Skip"}
                      </button>
                    </div>
                    <Segmented
                      legend="Decision emphasis"
                      name="emphasis"
                      value={preferences.decisionPriority}
                      options={[
                        { value: "balanced", label: "Balanced" },
                        { value: "operational", label: "Operational first" },
                        { value: "financial", label: "Financial first" },
                      ]}
                      onChange={(value) => {
                        setPreferences((current) => ({ ...current, decisionPriority: value }));
                        setDecision((current) =>
                          current.decisionState === "no_decision_yet" || current.decisionState === "undecided"
                            ? current
                            : { ...current, decisionState: "requires_review" },
                        );
                      }}
                      hint="Changes the order of the assessments in Decision. A recorded decision is marked for review."
                    />
                  </section>

                  <section className="section">
                    <header>
                      <h3>Your operation’s data</h3>
                      <p>Your own records come first. The synthetic demonstration is for learning and is never substituted for your data.</p>
                    </header>
                    <div className="choices" style={{ "--choice-min": "250px" }} role="radiogroup" aria-label="Data source">
                      {SOURCE_CARDS.map(([id, title, detail]) => (
                        <label className="choice choice-lg" key={id} title={detail}>
                          <input type="radio" name="source" checked={sourceChosen && sourceMode === id} onChange={() => selectSource(id)} />
                          <span className="choice-body">
                            <span className="choice-title">
                              <span className="glyph" aria-hidden="true">{SOURCE_UI[id].glyph}</span>
                              {title}
                              <span className="tick" aria-hidden="true">✓</span>
                            </span>
                            <span className="choice-detail">{SOURCE_UI[id].short}</span>
                            <span className="choice-meta">{SOURCE_UI[id].meta}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                    {sourceChosen ? (
                      <Callout tone={sourceMode === "synthetic" ? "discovery" : "information"}>
                        <p>{sourceSemantics(sourceMode)}</p>
                      </Callout>
                    ) : null}
                  </section>
                </div>

                <aside className="panel stack" aria-label="Your operation at a glance">
                  <header>
                    <h3>Your operation</h3>
                    <Pill tone={state.tone}>{state.text}</Pill>
                  </header>
                  <dl className="facts">
                    <dt>Question</dt>
                    <dd>{OBJECTIVES.find((item) => item.id === preferences.objective)?.label ?? "Not chosen"}</dd>
                    <dt>Source</dt>
                    <dd>{sourceChosen ? `${SOURCE_NAME[sourceMode]} · ${evidenceKindLabel({ sourceMode, calibration, importState })}` : "Not chosen"}</dd>
                    <dt>Demand</dt>
                    <dd>{process.volume == null ? "Unknown" : `${fmtNumber(process.volume, 1)} requests`}</dd>
                    <dt>Observed cases</dt>
                    <dd>{process.observedCases == null ? "None imported" : fmtCount(process.observedCases)}</dd>
                    <dt>Intake / specialist staff</dt>
                    <dd>
                      {sourceChosen
                        ? `${calibration.evidence?.baselineInventory?.triageCapacity ?? process.stages[1].capacity ?? "—"} / ${calibration.evidence?.baselineInventory?.resolutionCapacity ?? process.stages[2].capacity ?? "—"}`
                        : "—"}
                    </dd>
                    <dt>Historical validation</dt>
                    <dd>{calibration.evidence?.validationReport?.overallOutcome ? calibration.evidence.validationReport.overallOutcome.replaceAll("_", " ") : "Not validated"}</dd>
                  </dl>
                  {attention.length ? (
                    <div className="stack-sm">
                      <h4>Needs your attention</h4>
                      <ul className="hint" style={{ margin: 0, paddingLeft: 18 }}>
                        {attention.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <p className="hint"><strong>Next:</strong> {nextAction}</p>
                  <button className="primary btn-lg" type="button" onClick={continueFromOperation} disabled={!sourceChosen}>
                    {constructed ? "Continue to Transformation Lab" : "Continue"}
                  </button>
                </aside>
              </div>
            ) : null}

            {section === "operation" && operationPane === "data" && phase === "ready" ? (
              <div className="stack">
                {sourceMode === "jira" ? (
                  <section className="panel stack">
                    <header>
                      <h3>Import from {project?.name ?? "this project"}</h3>
                      <p>
                        Reads issue metadata, status history, worklogs and SLA cycles as you. Descriptions, comments and attachments are not retrieved.
                        Missing values are never shown as zero. Status residence is not processing time, and assignee counts are not staffing.
                      </p>
                    </header>
                    <div className="row">
                      <Segmented
                        legend="Observation window"
                        name="window"
                        value={importConfig.windowDays}
                        options={WINDOW_PRESETS.map((days) => ({ value: days, label: `${days} days` }))}
                        disabled={importState.status === "running"}
                        onChange={(days) => {
                          setImportConfig({ windowDays: days });
                          applyDraftInvalidation("Observation window changed. Re-import and reconstruct before using previous results.");
                        }}
                      />
                      <button className="primary" type="button" onClick={runImport} disabled={importState.status === "running"}>
                        {importState.status === "running" ? "Importing…" : "Import operational records"}
                      </button>
                    </div>
                    <span className="hint advanced-only">Service desk {requestTypes?.serviceDeskId ?? "not visible"}. Authorization follows the signed-in Jira user.</span>
                  </section>
                ) : null}
                {sourceMode === "csv" ? (
                  <section className="panel csv-panel">
                    <header>
                      <h3>Upload an event log</h3>
                      <p>
                        Parsed in your browser. After you confirm, only case id, activity, timestamp and optional recorded-work times are sent.
                        Other columns stay here. Mapped timestamps can still re-identify people.
                      </p>
                    </header>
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
                        setUseRecordedWork(false);
                        applyDraftInvalidation("CSV import cleared. Previous CSV evidence is not current.");
                      }}
                      onValidate={() => runCsvBaseline(false)}
                    />
                    {calibration.status === "failed" && calibration.sourceMode === "csv" ? (
                      <Callout tone="danger" title="OpsTwin could not use this file">{calibration.message}</Callout>
                    ) : null}
                  </section>
                ) : null}
                {sourceMode === "synthetic" ? (
                  <section className="panel stack">
                    <header>
                      <h3>Synthetic demonstration records</h3>
                      <p>Optional: load the demonstration event history to see what an import looks like. Not this project’s history.</p>
                    </header>
                    <div className="row">
                      <button className="secondary" type="button" onClick={runSyntheticDemo} disabled={importState.status === "running"}>
                        Load synthetic demonstration data
                      </button>
                      <button className="btn-subtle" type="button" onClick={() => setOperationPane("baseline")}>Go to the model</button>
                    </div>
                  </section>
                ) : null}
                {sourceMode === "manual" ? (
                  <Empty title="No data to import" action={<button className="primary" type="button" onClick={() => setOperationPane("baseline")}>Describe the operation</button>}>
                    A manual model uses the values you enter under Model &amp; assumptions. It does not reuse Jira or CSV evidence.
                  </Empty>
                ) : null}
                {importState.status === "running" ? <Busy>Importing{importState.stage ? ` — ${importState.stage}` : ""}…</Busy> : null}
                {importState.status === "failed" || importState.status === "rate_limited" || importState.status === "timeout" ? (
                  <Callout tone="danger" title={`Import ${importState.status.replaceAll("_", " ")}`}>
                    {importState.message}
                    {importState.stale ? " The previous snapshot is not shown as current." : ""}
                  </Callout>
                ) : null}
                {snapshot && sourceMode !== "manual" ? (
                  <section className="panel stack">
                    <header>
                      <h3>What the records show</h3>
                      {importState.mode === "synthetic-demo" ? <Pill tone="discovery">Synthetic demonstration</Pill> : null}
                      {importState.status === "partial" ? <Pill tone="warning">Partial — extraction truncated</Pill> : null}
                      <p>Descriptive evidence only. An import is not historical validation.</p>
                    </header>
                    {liveEmpty ? <Callout tone="information">The authorized query succeeded and observed no cases. Synthetic numbers are not substituted.</Callout> : null}
                    <div className="cols" style={{ "--col-min": "150px" }}>
                      <Stat label="Cases" value={fmtCount(cases?.value ?? snapshot.cases.length)} />
                      <Stat label="Lifecycle events" value={fmtCount(snapshot.events.length)} />
                      <Stat label="Median cycle time" value={cycle?.value?.p50 == null ? "—" : fmtMinutes(cycle.value.p50)} />
                      <Stat label="Resolved" value={fmtCount(metricById(snapshot, "resolution_count")?.value)} sub={`Open at window end: ${fmtCount(metricById(snapshot, "open_cases_at_window_end")?.value)}`} />
                    </div>
                    <dl className="facts">
                      <dt>Observation window</dt>
                      <dd>{snapshot.observationWindow.start} → {snapshot.observationWindow.end}</dd>
                      {sourceMode === "jira" ? (
                        <>
                          <dt>Completeness</dt>
                          <dd>
                            {snapshot.extraction?.complete
                              ? "Extraction completed for the authorized query."
                              : `Incomplete (${snapshot.extraction?.truncatedReason ?? "truncated"}). Not exhaustive demand.`}
                          </dd>
                          <dt>Record limit</dt>
                          <dd>{snapshot.importConfiguration?.recordLimit ?? 40} newest eligible issues. Truncation is not a full-period census.</dd>
                        </>
                      ) : null}
                      <dt>Recorded work</dt>
                      <dd>{snapshot.extraction?.worklogCompleteness ?? "unavailable"}</dd>
                      <dt>SLA evidence</dt>
                      <dd>{snapshot.extraction?.slaCompleteness ?? "unavailable"}</dd>
                      <dt className="advanced-only">Request-type mix</dt>
                      <dd className="advanced-only code">{JSON.stringify(metricById(snapshot, "request_type_distribution")?.value ?? [])}</dd>
                    </dl>
                    {(snapshot.dataQuality ?? []).some((item) => item.status === "fail" || item.status === "warning") ? (
                      <Callout tone="warning" title="Data quality">
                        <ul style={{ margin: 0, paddingLeft: 18 }}>
                          {snapshot.dataQuality
                            .filter((item) => item.status === "fail" || item.status === "warning")
                            .map((item) => (
                              <li key={item.metricId}>{qualityLine(item)}</li>
                            ))}
                        </ul>
                      </Callout>
                    ) : null}
                    {snapshot.readiness === "insufficient_for_calibration" ? (
                      <Callout tone="warning">Evidence is insufficient for calibration: required process observations are missing or incomplete.</Callout>
                    ) : null}
                    <Disclosure summary="All quality checks and limitations">
                      <ul style={{ margin: 0, paddingLeft: 18 }} className="hint">
                        {(snapshot.dataQuality ?? []).map((item) => (
                          <li key={item.metricId}>{qualityLine(item)}</li>
                        ))}
                      </ul>
                      <p className="hint">{(snapshot.limitations ?? []).join(" ")}</p>
                    </Disclosure>
                    {sourceMode === "jira" ? (
                      <div className="row">
                        <button className="primary" type="button" onClick={() => runJiraBaseline(false).then(() => setOperationPane("baseline"))} disabled={calibration.status === "running"}>
                          Review mapping and assumptions
                        </button>
                      </div>
                    ) : null}
                  </section>
                ) : null}
                {sourceMode === "csv" && calibration.sourceMode === "csv" && calibration.evidence ? (
                  <div className="row">
                    <button className="primary" type="button" onClick={() => setOperationPane("baseline")}>Review mapping and assumptions</button>
                  </div>
                ) : null}
              </div>
            ) : null}

            {section === "operation" && operationPane === "baseline" && phase === "ready" ? (
              <div className="stack-lg">
                <ProcessFlow
                  process={process}
                  state={state}
                  guided={guided}
                  workload={workload}
                  arrivalMinutes={
                    constructed
                      ? calibration.evidence.parameterEstimates?.find((item) => item.parameterId === "arrival.mean_interarrival_time")?.value
                      : sourceMode === "jira" || sourceMode === "csv"
                        ? jiraStaffing.arrivalMeanMinutes
                        : null
                  }
                />
                {calibration.status === "outdated" ? (
                  <Callout tone="warning" title="The model is outdated">
                    Your draft changed after construction. Reconstruct before running experiments. Earlier results stay visible as outdated evidence.
                  </Callout>
                ) : null}

                {sourceMode === "manual" ? (
                  <section className="panel stack">
                    <header>
                      <h3>Describe your operation</h3>
                      <Pill tone="neutral" plain>User-defined · exploratory</Pill>
                      <p>These are your declared values, not observed history. Changing them never overwrites source evidence.</p>
                    </header>
                    {MANUAL_GROUPS.map(([group, keys]) => (
                      <fieldset key={group} className="stack-sm" style={{ border: 0, padding: 0, margin: 0 }}>
                        <legend className="eyebrow">{group}</legend>
                        <div className="cols" style={{ "--col-min": "210px" }}>
                          {keys.map((key) => {
                            const guidedField = GUIDED_MANUAL_FIELDS.find(([fieldKey]) => fieldKey === key);
                            const percent = guidedField?.[3] === "percent";
                            const display = percent ? (manualSpec[key] ?? 0) * 100 : manualSpec[key];
                            return (
                              <NumberField
                                key={key}
                                id={`manual-${key}`}
                                label={guided ? guidedField?.[1] ?? key : key}
                                unit={MANUAL_UNITS[key]}
                                value={display}
                                onChange={(raw) => {
                                  const nextValue = raw == null ? null : percent ? raw / 100 : raw;
                                  setManualSpec((current) => ({ ...current, [key]: nextValue }));
                                  applyDraftInvalidation("Manual parameters changed. Reconstruct the model before running experiments.");
                                }}
                                hint={key === "expectedVolume" ? `Counted over ${manualSpec.observationDays} days.` : null}
                              />
                            );
                          })}
                        </div>
                      </fieldset>
                    ))}
                    <div className="row">
                      <button className="primary" type="button" onClick={runManualBaseline} disabled={calibration.status === "running"}>
                        {calibration.status === "running" ? "Constructing…" : calibration.status === "outdated" ? "Reconstruct model" : "Construct model"}
                      </button>
                    </div>
                  </section>
                ) : null}

                {(sourceMode === "jira" || sourceMode === "csv") && calibration.sourceMode === sourceMode && (calibration.evidence?.suggestedMapping || (sourceMode === "jira" && importState.snapshot)) ? (
                  <section className="panel stack">
                    <header>
                      <h3>Your assumptions</h3>
                      <p>Staffing and handling times are never inferred from assignees or from time spent in a status. You set them; approval binds them to the model.</p>
                    </header>
                    {(() => {
                      const reviewed = sourceMode === "jira" ? importState.snapshot : calibration.evidence?.snapshot;
                      const proposed = proposedArrivalMeanMinutes(reviewed);
                      const proposedDemand = expectedDemandForWindow(proposed, reviewed);
                      return (
                        <p className="hint">
                          Proposed time between requests from {reviewed?.cases?.length ?? 0} cases over the reviewed window:{" "}
                          {proposed == null ? "unavailable (no silent default; the server estimates it from the records if they allow)" : `${fmtMinutes(proposed)} (${fmtNumber(proposedDemand, 1)} requests in the window)`}.
                        </p>
                      );
                    })()}
                    <div className="cols" style={{ "--col-min": "210px" }}>
                      {[
                        ["arrivalMeanMinutes", "Time between incoming requests", "Mean interarrival minutes", "min"],
                        ["triageCapacity", "Intake staff", "Triage staff", "people"],
                        ["triageMeanMinutes", "Intake handling time", "Triage minutes", "min"],
                        ["routingProbability", "Share needing a specialist", "P(triage → resolution)", guided ? "%" : "p"],
                        ["resolutionCapacity", "Specialist staff", "Resolution staff", "people"],
                        ["resolutionMeanMinutes", "Specialist handling time", "Resolution minutes", "min"],
                      ].map(([key, guidedLabel, advancedLabel, unit]) => (
                        <NumberField
                          key={key}
                          id={`staffing-${key}`}
                          label={guided ? guidedLabel : advancedLabel}
                          unit={unit}
                          value={key === "routingProbability" && guided && jiraStaffing[key] != null ? jiraStaffing[key] * 100 : jiraStaffing[key]}
                          hint={
                            key === "arrivalMeanMinutes" && jiraStaffing[key] == null
                              ? "Empty: estimated from your records when they support it."
                              : (key === "triageMeanMinutes" || key === "resolutionMeanMinutes") && useRecordedWork
                                ? "Fallback if recorded work is insufficient."
                                : null
                          }
                          onChange={(raw) => {
                            const value = key === "routingProbability" && guided && raw != null ? raw / 100 : raw;
                            setJiraStaffing((current) => ({ ...current, [key]: value }));
                            setAssumptionsApproved(false);
                            applyDraftInvalidation("Assumptions changed. Reconstruct the baseline before using results.");
                          }}
                        />
                      ))}
                    </div>
                    {sourceMode === "csv" && csvHasRecordedWork ? (
                      <label className="check check-panel">
                        <input
                          type="checkbox"
                          checked={useRecordedWork}
                          onChange={(event) => {
                            setUseRecordedWork(event.target.checked);
                            applyDraftInvalidation("Recorded-work use changed. Reconstruct the baseline before using results.");
                          }}
                        />
                        <span>
                          <strong>Use recorded work to estimate handling times.</strong> I confirm the recorded work in this file is complete,
                          active handling time, logged against the stage where it happened. Stages with fewer than 8 valid episodes, or with
                          overlapping or invalid intervals, keep the values above.
                        </span>
                      </label>
                    ) : null}
                    <label className="check check-panel">
                      <input
                        type="checkbox"
                        checked={assumptionsApproved}
                        onChange={(event) => {
                          setAssumptionsApproved(event.target.checked);
                          applyDraftInvalidation("Assumption approval changed. Reconstruct the baseline before using results.");
                        }}
                      />
                      <span>I approve these arrival, staffing, handling-time and routing values as my assumptions for an exploratory model.</span>
                    </label>

                    <hr className="divider" />
                    <header>
                      <h4>Status mapping</h4>
                      <p>Suggested, not approved. Tell OpsTwin which statuses mean waiting, active processing, or done.</p>
                    </header>
                    <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable table">
                      <table className="data">
                        <thead>
                          <tr>
                            <th scope="col">Status</th>
                            <th scope="col">Meaning</th>
                            <th scope="col">Stage</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(statusMapping.length ? statusMapping : calibration.evidence?.suggestedMapping?.statuses ?? []).map((item) => (
                            <tr key={item.statusId}>
                              <td className="label">{item.displayName || item.statusId}</td>
                              <td>
                                <select
                                  aria-label={`Meaning of ${item.displayName || item.statusId}`}
                                  value={item.role}
                                  onChange={(event) => {
                                    const role = event.target.value;
                                    setStatusMapping((current) => {
                                      const base = current.length ? current : calibration.evidence?.suggestedMapping?.statuses ?? [];
                                      return base.map((row) =>
                                        row.statusId === item.statusId
                                          ? { ...row, role, stageId: role === "processing" ? row.stageId || "triage" : null, reviewed: false }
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
                              </td>
                              <td>
                                {item.role === "processing" ? (
                                  <select
                                    aria-label={`Stage for ${item.displayName || item.statusId}`}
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
                                    <option value="triage">Intake</option>
                                    <option value="resolution">Specialist resolution</option>
                                  </select>
                                ) : (
                                  <span className="muted">—</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <label className="check check-panel">
                      <input
                        type="checkbox"
                        checked={mappingReviewed}
                        onChange={(event) => {
                          setMappingReviewed(event.target.checked);
                          if (!event.target.checked) applyDraftInvalidation("Mapping review was withdrawn. Reconstruct the baseline before using results.");
                        }}
                      />
                      <span>I reviewed the status mapping. Time spent in a status is not processing time.</span>
                    </label>
                    <div className="row">
                      <button
                        className="primary"
                        type="button"
                        onClick={() => (sourceMode === "csv" ? runCsvBaseline(true) : runJiraBaseline(true))}
                        disabled={calibration.status === "running" || !mappingReviewed || !assumptionsApproved}
                      >
                        {calibration.status === "running" ? "Constructing…" : "Construct source-linked baseline"}
                      </button>
                      {!mappingReviewed || !assumptionsApproved ? <span className="hint">Approve your assumptions and review the mapping first.</span> : null}
                    </div>
                  </section>
                ) : null}
                {(sourceMode === "jira" || sourceMode === "csv") && !(calibration.sourceMode === sourceMode && (calibration.evidence?.suggestedMapping || (sourceMode === "jira" && importState.snapshot))) ? (
                  <Empty title="Bring your records first" action={<button className="primary" type="button" onClick={() => setOperationPane("data")}>Go to data</button>}>
                    {sourceMode === "jira" ? "Import this project's records" : "Upload, confirm and validate a CSV event log"} to review the mapping and assumptions.
                  </Empty>
                ) : null}

                {sourceMode === "synthetic" ? (
                  <section className="panel stack">
                    <header>
                      <h3>Demonstration operation</h3>
                      <Pill tone="discovery">Synthetic</Pill>
                      <p>A server-controlled fixture for learning the lab. Not your operation.</p>
                    </header>
                    <div className="choices" style={{ "--choice-min": "220px" }} role="radiogroup" aria-label="Demonstration operation">
                      {[
                        ["cg5-hybrid-support", "Hybrid-capable support", "Intake can route to resolution or straight to completion, so hybrid automation can be tested."],
                        ["cg3-golden-analytical", "Golden analytical", "Everything completes through resolution. Hybrid automation is structurally unavailable."],
                        ["cg3-partially-observable", "Partially observable", "Cannot construct until laboratory assumptions are accepted."],
                      ].map(([id, title, detail]) => (
                        <label className="choice" key={id}>
                          <input
                            type="radio"
                            name="fixture"
                            checked={calibration.fixtureId === id}
                            disabled={calibration.status === "running"}
                            onChange={() => {
                              setCalibration((current) => afterCalibrationChange({ ...current, fixtureId: id }));
                              setExperiment({ status: "ready", evidence: null, message: "Calibration changed. Previous experiment results are stale.", requestId: null });
                            }}
                          />
                          <span className="choice-body">
                            <span className="choice-title">{title}<span className="tick" aria-hidden="true">✓</span></span>
                            <span className="choice-detail">{detail}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                    <label className="check check-panel">
                      <input
                        type="checkbox"
                        checked={calibration.approveLabAssumptions}
                        onChange={(event) => {
                          setCalibration((current) => afterCalibrationChange({ ...current, approveLabAssumptions: event.target.checked }));
                          setExperiment({ status: "ready", evidence: null, message: "Calibration changed. Previous experiment results are stale.", requestId: null });
                        }}
                        disabled={calibration.status === "running"}
                      />
                      <span>I explicitly accept laboratory assumptions for this synthetic fixture</span>
                    </label>
                    <div className="row">
                      <button className="primary" type="button" onClick={runCalibration} disabled={calibration.status === "running"}>
                        {calibration.status === "running" ? "Constructing baseline…" : "Construct baseline"}
                      </button>
                    </div>
                  </section>
                ) : null}

                {calibration.status === "running" ? <Busy>Constructing the model on the OpsTwin remote…</Busy> : null}
                {calibration.status === "failed" ? <Callout tone="danger" title="The model was not constructed">{calibration.message}</Callout> : null}

                {calibration.evidence && calibration.evidence.parameterEstimates ? (
                  <section className="panel stack">
                    <header>
                      <h3>Constructed model</h3>
                      <Pill tone={!calibration.evidence.constructedModel ? "warning" : calibration.evidence.historicallyValidated ? "success" : "information"}>{baselineStatusLabel(calibration.evidence)}</Pill>
                      <p>
                        Historical validation:{" "}
                        {calibration.evidence.validationReport
                          ? `${calibration.evidence.validationReport.overallOutcome.replaceAll("_", " ")}. A constructed model is exploratory unless validation passes.`
                          : "no independent holdout report."}
                      </p>
                    </header>
                    <AssumptionReview evidence={calibration.evidence} guided={guided} recordedWork={calibration.boundDraft?.useRecordedWork === true} />
                    <Disclosure summary="Technical details" meta="identities and readiness">
                      <dl className="facts">
                        <dt>Readiness</dt>
                        <dd>{calibration.evidence.readinessStatus}</dd>
                        <dt>Failure class</dt>
                        <dd>{calibration.evidence.failureClass ?? "none"}</dd>
                        <dt>Blocked reason</dt>
                        <dd>{calibration.evidence.blockedReason ?? "none"}</dd>
                        <dt>Hybrid compatible</dt>
                        <dd>{calibration.evidence.hybridCompatible ? "yes" : "no"}</dd>
                        <dt>Model fingerprint</dt>
                        <dd className="code">{calibration.evidence.modelFingerprint ?? "none"}</dd>
                      </dl>
                    </Disclosure>
                    {calibration.evidence.constructedModel ? (
                      <div className="row">
                        <button className="primary btn-lg" type="button" onClick={() => goTo("lab")}>Continue to Transformation Lab</button>
                      </div>
                    ) : (
                      <Callout tone="warning">{calibration.evidence.blockedReason ?? "No model was constructed."}</Callout>
                    )}
                  </section>
                ) : null}
              </div>
            ) : null}

            {section === "lab" && phase === "ready" ? (
              <div className="stack-lg">
                <SpaceHead eyebrow="Transformation Lab" title="Which changes do you want to test?">
                  Every alternative runs against the same model, demand and random seed as your current operation, so differences come from the change alone.
                </SpaceHead>
                {!constructed ? (
                  <Empty title="Construct a model first" action={<button className="primary" type="button" onClick={() => { setSection("operation"); setOperationPane(sourceChosen ? "baseline" : "start"); }}>Go to My Operation</button>}>
                    The lab compares alternatives against one constructed model of your operation.
                  </Empty>
                ) : (
                  <>
                    <div className="row">
                      <Pill tone="information" plain>{evidenceKindLabel({ sourceMode, calibration, importState })}</Pill>
                      <Pill tone={state.tone}>{state.text}</Pill>
                      <span className="hint">Overrides live only in this comparison. Your source evidence and model stay intact.</span>
                    </div>
                    {preferences.objective && !preferences.dismissedSuggestions ? (
                      <Callout
                        tone="discovery"
                        title="Suggestion for your question"
                        actions={
                          <>
                            <button className="secondary" type="button" onClick={() => { const patch = suggestedTransformPatch(preferences.objective, hybridOk); if (patch) updateTransform(patch); }}>
                              Apply suggestion
                            </button>
                            <button className="btn-subtle" type="button" onClick={() => setPreferences((current) => ({ ...current, dismissedSuggestions: true }))}>
                              Dismiss
                            </button>
                          </>
                        }
                      >
                        <p>{suggestionCopy(preferences.objective, hybridOk, constructed)}</p>
                      </Callout>
                    ) : null}

                    <div className="cols" style={{ "--col-min": "290px" }}>
                      <StrategyPanel
                        id="human-expansion"
                        title="Human capacity"
                        active={transform.includeCapacity}
                        onToggle={(value) => updateTransform({ includeCapacity: value })}
                        disabled={busy}
                        affects="intake and specialist staffing"
                        changes={`Intake ${calibration.evidence.baselineInventory?.triageCapacity ?? "—"} → ${(calibration.evidence.baselineInventory?.triageCapacity ?? 0) + transform.extraTriageCapacity}, specialists ${calibration.evidence.baselineInventory?.resolutionCapacity ?? "—"} → ${(calibration.evidence.baselineInventory?.resolutionCapacity ?? 0) + transform.extraResolutionCapacity} people`}
                        unchanged="Demand, handling times, routing"
                      >
                        <Segmented legend="Additional intake staff" name="extra-triage" value={transform.extraTriageCapacity} disabled={busy} options={[0, 1, 2, 3].map((value) => ({ value, label: `+${value}` }))} onChange={(value) => updateTransform({ extraTriageCapacity: value })} />
                        <Segmented legend="Additional specialist staff" name="extra-resolution" value={transform.extraResolutionCapacity} disabled={busy} options={[0, 1, 2, 3].map((value) => ({ value, label: `+${value}` }))} onChange={(value) => updateTransform({ extraResolutionCapacity: value })} />
                      </StrategyPanel>
                      <StrategyPanel
                        id="ai-assisted"
                        title="AI-assisted processing"
                        active={transform.includeAssisted}
                        onToggle={(value) => updateTransform({ includeAssisted: value })}
                        disabled={busy}
                        affects={transform.stageId === "triage" ? "intake handling time" : "specialist handling time"}
                        changes={`${fmtPercent(transform.coverage)} of requests are assisted and handled ${fmtPercent(transform.processingReduction)} faster, plus ${fmtNumber(transform.reviewOverheadMinutes, 2)} min review each (effective-mean model)`}
                        unchanged="Staffing, demand, routing"
                      >
                        <Segmented legend="Stage" name="ai-stage" value={transform.stageId} disabled={busy} options={[{ value: "triage", label: "Intake" }, { value: "resolution", label: "Specialist" }]} onChange={(value) => updateTransform({ stageId: value })} />
                        <Segmented legend="Coverage" name="ai-coverage" value={transform.coverage} disabled={busy} options={[0.25, 0.5, 0.75, 1].map((value) => ({ value, label: fmtPercent(value) }))} onChange={(value) => updateTransform({ coverage: value })} />
                        <Segmented legend="Handling-time reduction on assisted requests" name="ai-reduction" value={transform.processingReduction} disabled={busy} options={[0.2, 0.4, 0.6].map((value) => ({ value, label: fmtPercent(value) }))} onChange={(value) => updateTransform({ processingReduction: value })} />
                      </StrategyPanel>
                      <StrategyPanel
                        id="hybrid"
                        title="Hybrid automation"
                        active={transform.includeHybrid && hybridOk}
                        onToggle={(value) => updateTransform({ includeHybrid: value })}
                        disabled={busy || !hybridOk}
                        affects="the existing intake → completion route"
                        changes={hybridOk ? `Auto-completes ${fmtPercent(transform.autoCompleteFraction)} of the existing intake completion option` : "Not available for this model"}
                        unchanged="Staffing, handling times; no new stages are added"
                        note={
                          hybridOk ? null : (
                            <Callout tone="neutral" actions={<button className="secondary" type="button" onClick={() => { setSection("operation"); setOperationPane("baseline"); }}>Open model</button>}>
                              <p>This model has no route from intake straight to completion, so automation has nothing to shift. OpsTwin does not invent one.</p>
                            </Callout>
                          )
                        }
                      >
                        {hybridOk ? (
                          <Segmented legend="Auto-complete fraction" name="hybrid-fraction" value={transform.autoCompleteFraction} disabled={busy} options={[0.1, 0.25, 0.4].map((value) => ({ value, label: fmtPercent(value) }))} onChange={(value) => updateTransform({ autoCompleteFraction: value })} />
                        ) : null}
                      </StrategyPanel>
                    </div>

                    <section className="section">
                      <header>
                        <h3>Before you run: what each alternative changes</h3>
                        <p>Values come from your constructed model and the options above. Anything not listed stays as in the current operation.</p>
                      </header>
                      <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable table">
                        <table className="data">
                          <thead>
                            <tr>
                              <th scope="col">Alternative</th>
                              <th scope="col">Intake staff</th>
                              <th scope="col">Specialist staff</th>
                              <th scope="col">AI coverage</th>
                              <th scope="col">Auto-complete</th>
                            </tr>
                          </thead>
                          <tbody>
                            {scenarioComparisonRows(calibration.evidence.baselineInventory, transform).map((row) => (
                              <tr key={row.id}>
                                <td className="label"><span className="row"><Swatch id={row.id} />{STRATEGY_LABELS[row.id] ?? row.label}</span></td>
                                <td>{row.triageCapacity ?? "—"}</td>
                                <td>{row.resolutionCapacity ?? "—"}</td>
                                <td>{row.coverage == null ? "—" : fmtPercent(row.coverage)}</td>
                                <td>{row.autoComplete == null ? "—" : fmtPercent(row.autoComplete)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>

                    <div className="runbar">
                      <div className="grow">
                        <strong>
                          {alternativesSelected.length} alternative{alternativesSelected.length === 1 ? "" : "s"} vs. your current operation
                        </strong>
                        <div className="hint">
                          {workload} · shared demand and seed 20261127 · {transform.runCount < 8 ? "exploratory sample size" : "lab sample size"}. Session-only.
                        </div>
                      </div>
                      {busy ? <Busy>Simulating on the remote — the interface is waiting, not frozen.</Busy> : <span className="hint" role="status">Status: {experimentStatusLabel(experiment)}{calibration.status === "outdated" ? " — model outdated" : ""}</span>}
                      <button className="primary btn-lg" type="button" onClick={runExperiment} disabled={busy || alternativesSelected.length === 0}>
                        {busy ? "Running…" : "Run experiment"}
                      </button>
                    </div>
                    {experiment.status === "failed" || experiment.status === "timeout" || experiment.status === "invalid" ? (
                      <Callout tone="danger" title="The experiment did not complete">{experiment.message}</Callout>
                    ) : null}
                    {experiment.status === "stale" ? <Callout tone="warning">{experiment.message}</Callout> : null}

                    <Disclosure summary="Execution settings and sensitivity" meta={guided ? "Switch to Advanced to change" : "Advanced"}>
                      <p className="hint">
                        Default precision is 20 requests × 5 paired runs. A larger sample is not automatically more accurate in every context: it takes longer and can represent a heavier workload.
                      </p>
                      <div className="row advanced-only">
                        <Segmented legend="Requests per run" name="items" value={transform.itemCount} disabled={busy} options={[20, 40, 80].map((value) => ({ value, label: String(value) }))} onChange={(value) => updateTransform({ itemCount: value })} />
                        <Segmented legend="Paired runs" name="runs" value={transform.runCount} disabled={busy} options={[2, 5, 8].map((value) => ({ value, label: String(value) }))} onChange={(value) => updateTransform({ runCount: value })} />
                        <button className="secondary" type="button" onClick={() => updateTransform(applyCongestedResearchVolume())} disabled={busy}>
                          Use 80×8 research demonstration volume
                        </button>
                      </div>
                      <div className="stack-sm advanced-only">
                        <h4>Assumption sensitivity</h4>
                        <p className="hint">One parameter, three catalog values, same comparison engine. Distinct from Monte Carlo variability.</p>
                        <div className="row">
                          <label className="field">
                            <span className="field-label">Parameter</span>
                            <select value={transform.sensitivityParameter} onChange={(event) => updateTransform({ sensitivityParameter: event.target.value })} disabled={busy}>
                              <option value="coverage">AI coverage</option>
                              <option value="processingReduction">AI processing-time reduction</option>
                              <option value="autoCompleteFraction">Automated completion fraction</option>
                              <option value="extraResolutionCapacity">Human resolution capacity</option>
                            </select>
                          </label>
                          <button className="secondary" type="button" onClick={runSensitivity} disabled={busy || sensitivity.status === "running"}>
                            {sensitivity.status === "running" ? "Running sensitivity…" : "Run sensitivity experiment"}
                          </button>
                        </div>
                        {sensitivity.status === "failed" || sensitivity.status === "invalid" ? <Callout tone="danger">{sensitivity.message}</Callout> : null}
                        {sensitivity.evidence && !guided ? <ResultsPanel evidence={sensitivity.evidence} transform={transform} objective={preferences.objective} guided={guided} compact /> : null}
                      </div>
                    </Disclosure>
                  </>
                )}
                {guided ? null : (
                  <Disclosure summary="Legacy connectivity comparison (CG-1)" meta="does not use your model">
                    <p className="hint">Synthetic Support Operations Product Baseline. This path does not use the calibrated model.</p>
                    <div className="row">
                      <label className="field">
                        <span className="field-label">Intervention</span>
                        <select value={config.intervention} onChange={(event) => updateConfig({ intervention: event.target.value })} disabled={run.status === "running"}>
                          {Object.values(INTERVENTIONS).map((item) => (
                            <option key={item.id} value={item.id}>{item.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        <span className="field-label">{config.intervention === "add-capacity" ? "Additional Level 1 capacity" : "Triage duration reduction"}</span>
                        <select
                          value={parameterValue}
                          onChange={(event) =>
                            updateConfig(config.intervention === "add-capacity" ? { extraCapacity: Number(event.target.value) } : { triageReductionPercent: Number(event.target.value) })
                          }
                          disabled={run.status === "running"}
                        >
                          {intervention.options.map((option) => (
                            <option key={option} value={option}>{config.intervention === "add-capacity" ? `+${option}` : `${option}%`}</option>
                          ))}
                        </select>
                      </label>
                      <button className="secondary" type="button" onClick={runComparison} disabled={run.status === "running"}>
                        {run.status === "running" ? "Running comparison…" : "Run connectivity comparison"}
                      </button>
                    </div>
                    {run.status === "completed" && run.evidence ? (
                      <dl className="facts">
                        <dt>Baseline cycle time</dt>
                        <dd>{metric(run.evidence.baselineCycleTime?.mean)}</dd>
                        <dt>Intervention cycle time</dt>
                        <dd>{metric(run.evidence.scenarioCycleTime?.mean)}</dd>
                        <dt>Integrity</dt>
                        <dd>{run.evidence.integrityStatus}</dd>
                      </dl>
                    ) : null}
                  </Disclosure>
                )}
              </div>
            ) : null}

            {section === "intelligence" && phase === "ready" ? (
              <div className="stack-lg">
                <SpaceHead eyebrow="Operational Intelligence" title="What changed, and how sure is it?">
                  Findings come first. Every number is a simulation output for your model; technical tables keep full precision below.
                </SpaceHead>
                {experiment.status === "stale" || calibration.status === "outdated" ? (
                  <Callout tone="warning" title="Outdated results">These results belong to an earlier draft or model. They are not current evidence.</Callout>
                ) : null}
                <ResultsPanel
                  evidence={experiment.evidence}
                  transform={transform}
                  objective={preferences.objective}
                  guided={guided}
                  onGoToLab={() => goTo("lab")}
                  onGoToInvestment={() => goTo("investment")}
                />
              </div>
            ) : null}

            {section === "investment" && phase === "ready" ? (
              <DecisionPanel
                experiment={experiment}
                economics={economics}
                assumptions={assumptions}
                constraints={constraints}
                exploreParameter={exploreParameter}
                guided={guided}
                onAssumptions={updateAssumptions}
                onConstraints={updateConstraints}
                onEvaluate={() => runEconomics()}
                onExplore={() => {
                  const current = Number(assumptions[exploreParameter] ?? 0);
                  const high = exploreParameter === "realizationRate" ? 1 : Math.max(current * 2, current + 1);
                  runEconomics({ strategyId: exploreStrategy, parameter: exploreParameter, low: 0, high, pointCount: 7 });
                }}
                exploreRange={(() => {
                  const current = Number(assumptions[exploreParameter] ?? 0);
                  return { low: 0, high: exploreParameter === "realizationRate" ? 1 : Math.max(current * 2, current + 1) };
                })()}
                onExploreParameter={setExploreParameter}
                exploreStrategy={exploreStrategy}
                onExploreStrategy={setExploreStrategy}
                objective={preferences.objective}
                onGoToDecision={() => goTo("decision")}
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
                constraints={constraints}
                transform={transform}
                assumptionsApproved={assumptionsApproved}
                guided={guided}
                onDecision={(patch) => setDecision((current) => ({ ...current, ...patch }))}
                onAcknowledge={(checked) =>
                  setDecision((current) => ({
                    ...current,
                    acknowledgedLimitations: checked ? ["exploratory"] : [],
                  }))
                }
              />
            ) : null}

            <footer className="shell-footer hint">
              Minimized operational evidence may leave Forge for calibration and simulation; arbitrary models are rejected. A faster task is not automatically a better operation.
              <span className="advanced-only"> Development integration — Codegeist 2026 · CE-1.</span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
