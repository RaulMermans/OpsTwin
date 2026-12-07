import { useRef, useState } from "react";
import {
  ALLOWED_TARGETS,
  PREVIEW_ROW_LIMIT,
  SUPPORTED_ACTIVITIES,
  TARGET_INFLUENCE,
  TARGET_LABELS,
  buildCanonicalCsv,
  consentSummary,
  mappingErrors,
  parseCsvBuffer,
  parseCsvText,
  residualRiskNotes,
  suggestActivityMapping,
  suggestColumnMapping,
  uniqueActivities,
} from "../../../src/csv-import.js";
import { CSV_TEMPLATE } from "./labState.js";

function downloadTemplate() {
  const blob = new Blob([CSV_TEMPLATE], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "opstwin-event-log-template.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function CsvImportPanel({
  draft,
  consented,
  busy,
  onDraftChange,
  onConsent,
  onInvalidate,
  onClear,
  onValidate,
}) {
  const inputRef = useRef(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);

  function applyParsed({ parsed, fileName, fileSize, source }) {
    const suggested = suggestColumnMapping(parsed.headers);
    const labels = uniqueActivities(parsed.rows, suggested.mapping.activity);
    const activities = suggestActivityMapping(labels);
    onDraftChange({
      source,
      fileName,
      fileSize,
      parsed,
      mapping: suggested.mapping,
      activityMap: activities.mapping,
      confirmed: false,
      canonical: null,
    });
    onInvalidate("CSV selection changed. Previous CSV evidence is not current.");
    setError(null);
  }

  async function ingestFile(file) {
    if (!file) return;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const parsed = parseCsvBuffer(bytes, file.name);
      applyParsed({ parsed, fileName: file.name, fileSize: file.size, source: "file" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The file could not be read.");
      onClear();
    }
  }

  function ingestPaste() {
    try {
      const parsed = parseCsvText(pasteText);
      applyParsed({
        parsed,
        fileName: "pasted.csv",
        fileSize: new TextEncoder().encode(pasteText).length,
        source: "paste",
      });
      setPasteOpen(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Pasted CSV is invalid.");
    }
  }

  function updateMapping(target, column) {
    if (!draft) return;
    const mapping = { ...draft.mapping, [target]: column };
    const labels = uniqueActivities(draft.parsed.rows, mapping.activity);
    const activities = suggestActivityMapping(labels);
    onDraftChange({ ...draft, mapping, activityMap: activities.mapping, confirmed: false, canonical: null });
    onInvalidate("CSV mapping changed. Reconstruct after you confirm the minimized file.");
  }

  function updateActivity(label, value) {
    if (!draft) return;
    onDraftChange({
      ...draft,
      activityMap: { ...draft.activityMap, [label]: value },
      confirmed: false,
      canonical: null,
    });
    onInvalidate("Activity mapping changed. Reconstruct after you confirm the minimized file.");
  }

  function confirm() {
    if (!draft) return;
    const mapErrors = mappingErrors(draft.mapping);
    if (mapErrors.length) {
      setError(mapErrors.join(" "));
      return;
    }
    try {
      const canonical = buildCanonicalCsv(draft.parsed.rows, draft.mapping, draft.activityMap);
      const summary = consentSummary({
        fileName: draft.fileName,
        fileSize: draft.fileSize,
        parsed: draft.parsed,
        mapping: draft.mapping,
        activityMap: draft.activityMap,
        canonical,
      });
      if (summary.assessment.shape === "aggregate") {
        setError("This looks like aggregate statistics. Enter those values in the manual model. Event histories are not manufactured from totals.");
        return;
      }
      if (summary.assessment.shape === "case_summary") {
        setError("This looks like one row per case, not an event log. The supported parser needs multiple lifecycle events per case.");
        return;
      }
      onConsent({ ...draft, canonical, summary, confirmed: true });
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The mapped CSV could not be built.");
    }
  }

  const headers = draft?.parsed?.headers ?? [];
  const preview = draft?.parsed?.rows?.slice(0, PREVIEW_ROW_LIMIT) ?? [];
  const mapErrors = draft ? mappingErrors(draft.mapping) : [];
  const assessment = draft?.summary?.assessment;
  const risks = draft ? residualRiskNotes(headers, draft.mapping) : [];

  return (
    <div className="csv-import">
      <p>
        Required: case identifier, activity, UTC timestamp. Optional recorded work duration is used only as recorded work,
        not as status residence. Maximum 400 event rows and 128 KiB. Spreadsheet workbooks are not accepted in this release.
      </p>
      <div
        className={`dropzone${dragging ? " dragging" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          ingestFile(event.dataTransfer.files?.[0]);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv,text/plain"
          hidden
          onChange={(event) => ingestFile(event.target.files?.[0])}
        />
        <button className="primary" type="button" onClick={() => inputRef.current?.click()} disabled={busy}>
          Choose CSV file
        </button>
        <span>or drop a file here</span>
      </div>
      <div className="toolbar">
        <button className="secondary" type="button" onClick={downloadTemplate}>
          Download CSV template
        </button>
        <button className="secondary" type="button" onClick={() => navigator.clipboard?.writeText(CSV_TEMPLATE)}>
          Copy CSV template
        </button>
        <button className="secondary" type="button" onClick={() => setPasteOpen((open) => !open)}>
          Paste CSV instead
        </button>
      </div>
      {pasteOpen ? (
        <label className="stack">
          Paste event log
          <textarea rows="6" value={pasteText} onChange={(event) => setPasteText(event.target.value)} />
          <button className="secondary" type="button" onClick={ingestPaste}>
            Parse pasted CSV
          </button>
        </label>
      ) : null}
      {draft ? (
        <p>
          Selected: {draft.fileName} · {draft.fileSize} bytes · {draft.parsed.rows.length} rows · {headers.length} columns
        </p>
      ) : null}
      {draft ? (
        <div className="toolbar">
          <button className="secondary" type="button" onClick={() => inputRef.current?.click()}>
            Replace file
          </button>
          <button className="secondary" type="button" onClick={onClear}>
            Remove file
          </button>
          <button className="secondary" type="button" onClick={onClear}>
            Cancel import
          </button>
        </div>
      ) : null}
      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}
      {draft ? (
        <>
          <h3>Preview</h3>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {headers.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.map((row, index) => (
                  <tr key={index}>
                    {headers.map((header) => (
                      <td key={header}>{row[header]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>Column mapping</h3>
          <p>Suggestions are editable. Ambiguous or unused fields stay unmapped and are not transmitted.</p>
          {ALLOWED_TARGETS.map((target) => (
            <label key={target} className="stack">
              {TARGET_LABELS[target]}
              {REQUIRED_TARGETS_MARK(target)}
              <select value={draft.mapping[target] || ""} onChange={(event) => updateMapping(target, event.target.value)}>
                <option value="">Not mapped</option>
                {headers.map((header) => (
                  <option key={header} value={header}>
                    {header}
                  </option>
                ))}
              </select>
              <span className="hint">{TARGET_INFLUENCE[target]}</span>
            </label>
          ))}
          <h3>Activity mapping</h3>
          {Object.keys(draft.activityMap).length === 0 ? (
            <p>Map an activity column to review source labels.</p>
          ) : (
            Object.keys(draft.activityMap).map((label) => (
              <label key={label} className="stack">
                {label}
                <select value={draft.activityMap[label]} onChange={(event) => updateActivity(label, event.target.value)}>
                  <option value="">Unsupported — do not invent a transition</option>
                  {SUPPORTED_ACTIVITIES.map((activity) => (
                    <option key={activity} value={activity}>
                      {activity}
                    </option>
                  ))}
                </select>
              </label>
            ))
          )}
          {mapErrors.length ? <p className="alert" role="alert">{mapErrors.join(" ")}</p> : null}
          <h3>What will be transmitted</h3>
          <ul>
            {risks.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <p>
            Unmapped columns stay in the browser. Request type, priority, names, emails, comments, and descriptions are not mapping targets.
            Mapped timestamps can still re-identify people. Retention is request-scoped plus existing logs; complete deletion is not claimed.
          </p>
          <button className="primary" type="button" onClick={confirm} disabled={busy || mapErrors.length > 0}>
            Confirm minimized import
          </button>
        </>
      ) : null}
      {consented ? (
        <>
          <p className="status" role="status">
            Import confirmed. Transmitting {consented.canonical.transmittedColumns.join(", ")} ({consented.canonical.rowCount} rows,{" "}
            {consented.canonical.byteLength} bytes). Excluded: {consented.canonical.excludedColumns.join(", ") || "none"}.
          </p>
          {assessment ? (
            <dl>
              <dt>Cases / events</dt>
              <dd>
                {assessment.cases} / {assessment.events}
              </dd>
              <dt>Data shape</dt>
              <dd>{assessment.shape}</dd>
              <dt>Evidence</dt>
              <dd>{assessment.readiness}</dd>
              <dt>Invalid timestamps</dt>
              <dd>{assessment.invalidTimestamps}</dd>
              <dt>Unknown activities</dt>
              <dd>{assessment.unknownActivities}</dd>
              <dt>Incomplete lifecycles</dt>
              <dd>{assessment.incompleteLifecycle}</dd>
              <dt>Recorded work coverage</dt>
              <dd>{assessment.recordedWorkCoverage}</dd>
            </dl>
          ) : null}
          <pre className="brief">{consented.canonical.csvText.split("\n").slice(0, 9).join("\n")}</pre>
          <button className="secondary" type="button" onClick={onValidate} disabled={busy}>
            Validate confirmed CSV
          </button>
        </>
      ) : null}
    </div>
  );
}

function REQUIRED_TARGETS_MARK(target) {
  return target === "case_id" || target === "activity" || target === "timestamp" ? " (required)" : " (optional)";
}
