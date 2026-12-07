import assert from "node:assert/strict";
import test from "node:test";
import {
  assessMappedRows,
  buildCanonicalCsv,
  classifyDataShape,
  mappingErrors,
  minimizeCsvText,
  parseCsvText,
  parseRfc4180,
  residualRiskNotes,
  suggestActivityMapping,
  suggestColumnMapping,
} from "../csv-import.js";
import { afterBaselineDraftChange, afterFinancialChange, invalidateRequest } from "../../static/transformation-lab/src/labState.js";

const FAST = `ticket_id,activity,event_time,email,comment
T-1,created,2026-02-01T08:00:00.000Z,a@example.com,secret one
T-1,triage_started,2026-02-01T08:02:00.000Z,a@example.com,secret one
T-1,resolved,2026-02-01T08:10:00.000Z,a@example.com,secret one
T-2,created,2026-02-01T09:00:00.000Z,b@example.com,secret two
T-2,triage_started,2026-02-01T09:01:00.000Z,b@example.com,secret two
T-2,resolved,2026-02-01T09:08:00.000Z,b@example.com,secret two
`;

const SLOW = `Issue ID,Activity,Fecha,Tiempo trabajado,customer_email
ISS-9,Created,2026-03-01T08:00:00.000Z,,keep@example.com
ISS-9,triage_started,2026-03-01T08:20:00.000Z,40,keep@example.com
ISS-9,resolution_started,2026-03-01T09:00:00.000Z,90,keep@example.com
ISS-9,Resolved,2026-03-01T11:00:00.000Z,,keep@example.com
ISS-8,Created,2026-03-01T12:00:00.000Z,,keep@example.com
ISS-8,triage_started,2026-03-01T12:30:00.000Z,45,keep@example.com
ISS-8,Resolved,2026-03-02T12:00:00.000Z,,keep@example.com
`;

test("RFC parser keeps quoted commas", () => {
  const rows = parseRfc4180('a,b\n"x,y",z\n');
  assert.deepEqual(rows[1], ["x,y", "z"]);
});

test("business column names suggest editable mappings and do not auto-approve extras", () => {
  const parsed = parseCsvText(SLOW);
  const suggested = suggestColumnMapping(parsed.headers);
  assert.equal(suggested.mapping.case_id, "Issue ID");
  assert.equal(suggested.mapping.activity, "Activity");
  assert.equal(suggested.mapping.timestamp, "Fecha");
  assert.equal(suggested.mapping.work_duration_minutes, "Tiempo trabajado");
  assert.equal(suggested.mapping.request_type, undefined);
  const activities = suggestActivityMapping(["Created", "Resolved", "triage_started"]);
  assert.equal(activities.mapping.Created, "created");
  assert.equal(activities.mapping.Resolved, "resolved");
  assert.equal(activities.unresolved.length, 0);
});

test("minimized CSV drops personal columns and remaps activities", () => {
  const parsed = parseCsvText(FAST);
  const mapping = suggestColumnMapping(parsed.headers).mapping;
  const activities = suggestActivityMapping(["created", "triage_started", "resolved"]).mapping;
  const canonical = buildCanonicalCsv(parsed.rows, mapping, activities);
  assert.equal(canonical.csvText.includes("email"), false);
  assert.equal(canonical.csvText.includes("comment"), false);
  assert.equal(canonical.csvText.includes("a@example.com"), false);
  assert.equal(canonical.csvText.includes("secret"), false);
  assert.equal(canonical.csvText.includes("T-1"), false);
  assert.match(canonical.csvText, /C0001/);
  assert.equal(canonical.excludedColumns.includes("email"), true);
});

test("resolver-side minimize strips extra columns from already canonical headers plus PII", () => {
  const minimized = minimizeCsvText(FAST.replace("ticket_id", "case_id").replace("event_time", "timestamp"));
  assert.equal(minimized.includes("email"), false);
  assert.equal(minimized.includes("a@example.com"), false);
  assert.match(minimized, /^case_id,activity,timestamp\n/);
});

test("conflicting mappings are rejected", () => {
  const errors = mappingErrors({ case_id: "id", activity: "id", timestamp: "ts" });
  assert.equal(errors.some((item) => item.includes("more than one")), true);
});

test("case summaries and aggregates are distinguished from event logs", () => {
  assert.equal(
    classifyDataShape([{ id: "1" }, { id: "2" }], "id"),
    "case_summary",
  );
  assert.equal(
    classifyDataShape([{ id: "1" }, { id: "1" }], "id"),
    "event_log",
  );
});

test("unsupported activity is not silently invented", () => {
  const parsed = parseCsvText("case_id,activity,timestamp\nA,custom_wait,2026-01-01T00:00:00.000Z\n");
  const mapping = { case_id: "case_id", activity: "activity", timestamp: "timestamp" };
  assert.throws(
    () => buildCanonicalCsv(parsed.rows, mapping, { custom_wait: "" }),
    /supported catalog/,
  );
});

test("residual risk notes mention excluded personal headers", () => {
  const notes = residualRiskNotes(["email", "case_id"], { case_id: "case_id" });
  assert.equal(notes.some((note) => note.includes("email")), true);
  assert.equal(notes.some((note) => /request type/i.test(note)), true);
});

test("request_type and priority labels are not transmitted", () => {
  const minimized = minimizeCsvText(`case_id,activity,timestamp,request_type,priority
A,created,2026-02-01T08:00:00.000Z,alice@example.com,secret-name
A,resolved,2026-02-01T09:00:00.000Z,alice@example.com,secret-name
`);
  assert.equal(minimized.includes("request_type"), false);
  assert.equal(minimized.includes("priority"), false);
  assert.equal(minimized.includes("alice@example.com"), false);
  assert.equal(minimized.includes("secret-name"), false);
});

test("quality assessment rejects invalid timestamps, missing values, and bad durations", () => {
  const mapping = { case_id: "case_id", activity: "activity", timestamp: "timestamp", work_duration_minutes: "dur" };
  const activities = { created: "created", resolved: "resolved" };
  const invalidStamp = assessMappedRows(
    [
      { case_id: "A", activity: "created", timestamp: "2026-02-31T08:00:00.000Z", dur: "1" },
      { case_id: "A", activity: "resolved", timestamp: "2026-02-01T09:00:00.000Z", dur: "1" },
    ],
    mapping,
    activities,
  );
  assert.equal(invalidStamp.invalidTimestamps > 0, true);
  assert.notEqual(invalidStamp.readiness, "sufficient_for_supported_estimation");
  const missing = assessMappedRows(
    [{ case_id: "", activity: "created", timestamp: "2026-02-01T08:00:00.000Z", dur: "1" }],
    mapping,
    activities,
  );
  assert.equal(missing.missingFields > 0, true);
  assert.notEqual(missing.readiness, "sufficient_for_supported_estimation");
  const badDuration = assessMappedRows(
    [
      { case_id: "A", activity: "created", timestamp: "2026-02-01T08:00:00.000Z", dur: "n/a" },
      { case_id: "A", activity: "resolved", timestamp: "2026-02-01T09:00:00.000Z", dur: "" },
    ],
    mapping,
    activities,
  );
  assert.equal(badDuration.invalidDurations > 0, true);
  assert.notEqual(badDuration.readiness, "sufficient_for_supported_estimation");
});

test("first-run running requests are not left running after invalidation", () => {
  const running = { status: "running", evidence: null, message: null, requestId: "r1" };
  const next = invalidateRequest(running, "draft changed");
  assert.equal(next.status, "ready");
  assert.equal(next.requestId, null);
  const financial = afterFinancialChange(running);
  assert.equal(financial.status, "ready");
  assert.equal(financial.requestId, null);
  const draft = afterBaselineDraftChange(
    { status: "completed", evidence: { constructedModel: {} } },
    running,
    running,
    "changed",
    running,
  );
  assert.equal(draft.experiment.status, "ready");
  assert.equal(draft.economics.requestId, null);
  assert.equal(draft.sensitivity.status, "ready");
});
