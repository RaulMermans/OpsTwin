export const MAX_CSV_BYTES = 128 * 1024;
export const MAX_CSV_ROWS = 400;
export const PREVIEW_ROW_LIMIT = 8;

export const REQUIRED_TARGETS = ["case_id", "activity", "timestamp"];
export const OPTIONAL_TARGETS = ["work_duration_minutes", "work_started_at", "work_ended_at"];
export const ALLOWED_TARGETS = [...REQUIRED_TARGETS, ...OPTIONAL_TARGETS];

export const SUPPORTED_ACTIVITIES = [
  "created",
  "case_created",
  "triage_started",
  "triage_completed",
  "resolution_started",
  "resolution_completed",
  "completed",
  "resolved",
];

export const TARGET_LABELS = {
  case_id: "Case identifier",
  activity: "Activity",
  timestamp: "Timestamp (UTC)",
  work_duration_minutes: "Recorded work duration (minutes)",
  work_started_at: "Recorded work start (UTC)",
  work_ended_at: "Recorded work end (UTC)",
};

export const TARGET_INFLUENCE = {
  case_id: "Groups events that belong to the same case.",
  activity: "Must map onto the supported intake and resolution activities.",
  timestamp: "Orders events and sets the observation window. UTC only; timezone is not inferred.",
  work_duration_minutes: "Optional recorded work interval. Not elapsed status time and not staffing capacity.",
  work_started_at: "Optional recorded work start. Used only with a recorded end or duration.",
  work_ended_at: "Optional recorded work end.",
};

const ALIASES = {
  case_id: ["case_id", "ticket_id", "issue_id", "ticket", "issue", "case", "caseid", "id"],
  activity: ["activity", "event", "action", "activity_name"],
  timestamp: ["timestamp", "event_time", "event_time_utc", "datetime", "fecha", "occurred_at", "time"],
  work_duration_minutes: ["work_duration_minutes", "tiempo_trabajado", "duration_minutes", "work_minutes", "handling_minutes"],
  work_started_at: ["work_started_at", "work_start", "started_at"],
  work_ended_at: ["work_ended_at", "work_end", "ended_at"],
};

const SENSITIVE_HEADER = /email|e-mail|nombre|name|comment|description|desc|phone|tel|customer|attachment|password|secret|assignee|reporter|summary/i;

export class CsvLocalError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export function parseRfc4180(text, delimiter = ",") {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
      continue;
    }
    if (char === delimiter) {
      row.push(field);
      field = "";
      continue;
    }
    if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      continue;
    }
    if (char === "\r") continue;
    field += char;
  }
  if (quoted) throw new CsvLocalError("malformed_rows", "CSV contains an unterminated quoted field.");
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function detectDelimiter(headerLine) {
  const commas = (headerLine.match(/,/g) || []).length;
  const semis = (headerLine.match(/;/g) || []).length;
  if (semis > commas) return ";";
  return ",";
}

function headerLine(text) {
  const end = text.search(/\r|\n/);
  return end === -1 ? text : text.slice(0, end);
}

export function parseCsvBuffer(bytes, fileName = "upload.csv") {
  if (!(bytes instanceof Uint8Array)) {
    throw new CsvLocalError("invalid_file", "The selected file could not be read.");
  }
  if (bytes.length === 0) throw new CsvLocalError("empty_file", "The selected file is empty.");
  if (bytes.length > MAX_CSV_BYTES) {
    throw new CsvLocalError("payload_too_large", `CSV exceeds the ${MAX_CSV_BYTES} byte import limit.`);
  }
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    throw new CsvLocalError("unsupported_format", "Workbook files are not accepted in this release. Export a CSV event log.");
  }
  if (looksBinary(bytes)) {
    throw new CsvLocalError("unsupported_format", "The file is not a text CSV event log.");
  }
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new CsvLocalError("unsupported_encoding", "CSV must be UTF-8. Other encodings are not inferred.");
  }
  if (fileName && !/\.csv$/i.test(fileName) && !text.includes(",") && !text.includes(";")) {
    throw new CsvLocalError("unsupported_format", "Select a CSV event log. Filename extensions are not trusted alone.");
  }
  return parseCsvText(text);
}

export function parseCsvText(raw) {
  if (typeof raw !== "string") throw new CsvLocalError("invalid_file", "CSV body is empty.");
  let text = raw.startsWith("\ufeff") ? raw.slice(1) : raw;
  if (!text.trim()) throw new CsvLocalError("empty_file", "CSV body is empty.");
  const bytes = new TextEncoder().encode(text);
  if (bytes.length > MAX_CSV_BYTES) {
    throw new CsvLocalError("payload_too_large", `CSV exceeds the ${MAX_CSV_BYTES} byte import limit.`);
  }
  if (text.includes("\uFFFD")) {
    throw new CsvLocalError("unsupported_encoding", "CSV contains invalid UTF-8.");
  }
  const delimiter = detectDelimiter(headerLine(text));
  const table = parseRfc4180(text, delimiter);
  if (!table.length) throw new CsvLocalError("invalid_headers", "CSV header is missing.");
  const headers = table[0].map((name) => String(name).trim());
  if (headers.some((name) => !name) || new Set(headers).size !== headers.length) {
    throw new CsvLocalError("invalid_headers", "CSV headers are missing or duplicated.");
  }
  const rows = [];
  for (let index = 1; index < table.length; index += 1) {
    const cells = table[index];
    if (cells.every((cell) => String(cell).trim() === "")) continue;
    if (rows.length >= MAX_CSV_ROWS) {
      throw new CsvLocalError("payload_too_large", `CSV exceeds ${MAX_CSV_ROWS} data rows.`);
    }
    const record = {};
    headers.forEach((header, column) => {
      record[header] = cells[column] == null ? "" : String(cells[column]).trim();
    });
    rows.push(record);
  }
  if (!rows.length) throw new CsvLocalError("empty_file", "CSV contains no event rows.");
  return { headers, rows, delimiter, byteLength: bytes.length };
}

function looksBinary(bytes) {
  const sample = bytes.subarray(0, Math.min(bytes.length, 512));
  let suspicious = 0;
  for (const value of sample) {
    if (value === 0) return true;
    if (value < 9 || (value > 13 && value < 32)) suspicious += 1;
  }
  return suspicious > sample.length * 0.3;
}

export function suggestColumnMapping(headers) {
  const mapping = {};
  const ambiguous = [];
  const normalized = headers.map((header) => ({ header, key: header.trim().toLowerCase().replace(/\s+/g, "_") }));
  for (const target of ALLOWED_TARGETS) {
    const aliases = ALIASES[target];
    const matches = normalized.filter((item) => aliases.includes(item.key));
    if (matches.length === 1) mapping[target] = matches[0].header;
    else if (matches.length > 1) ambiguous.push(target);
    else mapping[target] = "";
  }
  const used = new Set(Object.values(mapping).filter(Boolean));
  const conflicts = [];
  for (const [target, column] of Object.entries(mapping)) {
    if (!column) continue;
    const others = Object.entries(mapping).filter(([other, value]) => other !== target && value === column);
    if (others.length) conflicts.push(column);
  }
  return {
    mapping,
    autoApproved: ambiguous.length === 0 && REQUIRED_TARGETS.every((target) => mapping[target]),
    ambiguous,
    conflicts: [...new Set(conflicts)],
    used,
  };
}

export function mappingErrors(mapping) {
  const errors = [];
  for (const target of REQUIRED_TARGETS) {
    if (!mapping[target]) errors.push(`Map ${TARGET_LABELS[target]}.`);
  }
  const assigned = Object.entries(mapping).filter(([, column]) => column);
  const seen = new Map();
  for (const [target, column] of assigned) {
    if (seen.has(column)) errors.push(`Column "${column}" is mapped to more than one field.`);
    seen.set(column, target);
  }
  return errors;
}

export function uniqueActivities(rows, activityColumn) {
  if (!activityColumn) return [];
  return [...new Set(rows.map((row) => row[activityColumn]).filter(Boolean))];
}

export function suggestActivityMapping(labels) {
  const mapping = {};
  const unresolved = [];
  for (const label of labels) {
    const key = String(label).trim().toLowerCase().replace(/\s+/g, "_");
    if (SUPPORTED_ACTIVITIES.includes(key)) mapping[label] = key;
    else {
      mapping[label] = "";
      unresolved.push(label);
    }
  }
  return { mapping, unresolved, autoApproved: unresolved.length === 0 };
}

export function classifyDataShape(rows, caseColumn) {
  if (!caseColumn) return "unknown";
  const ids = rows.map((row) => row[caseColumn]).filter(Boolean);
  const unique = new Set(ids);
  if (!unique.size) return "aggregate";
  if (unique.size === ids.length) return "case_summary";
  if (unique.size < ids.length) return "event_log";
  return "unknown";
}

export function looksAggregate(headers, rows) {
  const joined = headers.join(" ").toLowerCase();
  if (/(average|mean|total|count|volume|fte|sla %)/i.test(joined) && headers.length <= 4 && rows.length <= 12) {
    return true;
  }
  return false;
}

const UTC_STAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;

export function isValidUtcTimestamp(stamp) {
  if (typeof stamp !== "string" || !UTC_STAMP.test(stamp)) return false;
  const date = new Date(stamp);
  if (Number.isNaN(date.getTime())) return false;
  const [year, month, day, hour, minute, second] = stamp.match(/\d+/g).map(Number);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day &&
    date.getUTCHours() === hour &&
    date.getUTCMinutes() === minute &&
    date.getUTCSeconds() === second
  );
}

export function isValidWorkDuration(value) {
  if (value == null || String(value).trim() === "") return true;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0;
}

export function assessMappedRows(rows, mapping, activityMap) {
  const caseColumn = mapping.case_id;
  const activityColumn = mapping.activity;
  const timeColumn = mapping.timestamp;
  const durationColumn = mapping.work_duration_minutes;
  let invalidTimestamps = 0;
  let missingFields = 0;
  let unknownActivities = 0;
  let invalidDurations = 0;
  const seen = new Map();
  let duplicates = 0;
  const perCase = new Map();
  for (const row of rows) {
    const caseId = row[caseColumn];
    const activity = row[activityColumn];
    const stamp = row[timeColumn];
    if (!caseId || !activity || !stamp) {
      missingFields += 1;
      continue;
    }
    if (!isValidUtcTimestamp(stamp)) invalidTimestamps += 1;
    if (durationColumn && !isValidWorkDuration(row[durationColumn])) invalidDurations += 1;
    const mappedActivity = activityMap[activity];
    if (!mappedActivity) unknownActivities += 1;
    const key = `${caseId}|${activity}|${stamp}`;
    seen.set(key, (seen.get(key) || 0) + 1);
    if (seen.get(key) > 1) duplicates += 1;
    const bucket = perCase.get(caseId) || { created: false, resolved: false };
    if (mappedActivity === "created" || mappedActivity === "case_created") bucket.created = true;
    if (mappedActivity === "resolved" || mappedActivity === "completed") bucket.resolved = true;
    perCase.set(caseId, bucket);
  }
  const cases = perCase.size;
  let incomplete = 0;
  for (const item of perCase.values()) {
    if (!item.created || !item.resolved) incomplete += 1;
  }
  const withDuration = durationColumn ? rows.filter((row) => row[durationColumn]).length : 0;
  const shape = looksAggregate(Object.keys(rows[0] || {}), rows) ? "aggregate" : classifyDataShape(rows, caseColumn);
  let readiness = "partial_evidence";
  if (shape === "aggregate" || shape === "case_summary") readiness = "incompatible";
  else if (
    cases > 0 &&
    unknownActivities === 0 &&
    invalidTimestamps === 0 &&
    missingFields === 0 &&
    invalidDurations === 0 &&
    incomplete < cases
  ) {
    readiness = "sufficient_for_supported_estimation";
  }
  return {
    cases,
    events: rows.length,
    invalidTimestamps,
    missingFields,
    unknownActivities,
    invalidDurations,
    duplicates,
    incompleteLifecycle: incomplete,
    recordedWorkCoverage: rows.length ? withDuration / rows.length : 0,
    shape,
    readiness,
  };
}

function csvCell(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function buildCanonicalCsv(rows, mapping, activityMap, { pseudonymize = true } = {}) {
  const errors = mappingErrors(mapping);
  if (errors.length) throw new CsvLocalError("missing_mapping", errors.join(" "));
  const aliases = new Map();
  let nextId = 1;
  const caseAlias = (value) => {
    if (!pseudonymize) return value;
    if (!aliases.has(value)) {
      aliases.set(value, `C${String(nextId).padStart(4, "0")}`);
      nextId += 1;
    }
    return aliases.get(value);
  };
  const usedTargets = ALLOWED_TARGETS.filter((target) => mapping[target]);
  const outRows = [];
  for (const row of rows) {
    const sourceActivity = row[mapping.activity];
    const activity = activityMap[sourceActivity];
    if (!activity) {
      throw new CsvLocalError(
        "unsupported_activity",
        `Activity "${sourceActivity}" is not mapped to the supported catalog. The supported topology cannot be invented.`,
      );
    }
    const record = {};
    for (const target of usedTargets) {
      let value = row[mapping[target]] ?? "";
      if (target === "case_id") value = caseAlias(value);
      if (target === "activity") value = activity;
      record[target] = value;
    }
    outRows.push(record);
  }
  const header = usedTargets.join(",");
  const body = outRows.map((record) => usedTargets.map((target) => csvCell(record[target])).join(",")).join("\n");
  const csvText = `${header}\n${body}\n`;
  const excluded = Object.keys(rows[0] || {}).filter((headerName) => !Object.values(mapping).includes(headerName));
  return {
    csvText,
    aliases,
    excludedColumns: excluded,
    transmittedColumns: usedTargets,
    byteLength: new TextEncoder().encode(csvText).length,
    rowCount: outRows.length,
  };
}

export function minimizeCsvText(raw) {
  const parsed = parseCsvText(raw);
  const suggestion = suggestColumnMapping(parsed.headers);
  const mapping = { ...suggestion.mapping };
  if (mappingErrors(mapping).length) {
    const present = parsed.headers.filter((header) => ALLOWED_TARGETS.includes(header));
    if (!REQUIRED_TARGETS.every((target) => present.includes(target))) {
      throw new CsvLocalError("invalid_headers", "CSV is missing required columns: case_id, activity, timestamp.");
    }
    REQUIRED_TARGETS.concat(OPTIONAL_TARGETS).forEach((target) => {
      mapping[target] = present.includes(target) ? target : "";
    });
  }
  const activityColumn = mapping.activity;
  const labels = uniqueActivities(parsed.rows, activityColumn);
  const activities = {};
  for (const label of labels) activities[label] = String(label).trim().toLowerCase();
  return buildCanonicalCsv(parsed.rows, mapping, activities, { pseudonymize: false }).csvText;
}

export function residualRiskNotes(headers, mapping) {
  const notes = [
    "Only case id, activity, timestamp, and optional recorded-work times are eligible for transmission. Request type, priority, and other labels are excluded because they can contain personal text.",
    "Column filtering does not prove a mapped field is free of personal data.",
    "Timestamps and pseudonymous case identifiers can still re-identify people in a small project.",
    "The simulation remote independently re-validates the normalized CSV. The browser is not a security boundary.",
  ];
  const sensitive = headers.filter((header) => SENSITIVE_HEADER.test(header));
  if (sensitive.length) {
    notes.unshift(`Headers that look personal and will be excluded unless mapped: ${sensitive.join(", ")}.`);
  }
  const mappedSensitive = Object.entries(mapping)
    .filter(([, column]) => column && SENSITIVE_HEADER.test(column))
    .map(([target, column]) => `${column} → ${target}`);
  if (mappedSensitive.length) {
    notes.unshift(`Mapped fields still look sensitive: ${mappedSensitive.join("; ")}. Confirm they contain operational identifiers only.`);
  }
  return notes;
}

export function consentSummary({ fileName, fileSize, parsed, mapping, activityMap, canonical }) {
  const assessment = assessMappedRows(parsed.rows, mapping, activityMap);
  return {
    fileName: fileName || "pasted.csv",
    fileSize,
    columns: parsed.headers.length,
    rows: parsed.rows.length,
    mapping,
    excludedColumns: canonical.excludedColumns,
    transmittedColumns: canonical.transmittedColumns,
    byteLength: canonical.byteLength,
    assessment,
    risks: residualRiskNotes(parsed.headers, mapping),
    preview: parsed.rows.slice(0, PREVIEW_ROW_LIMIT),
    canonicalPreview: canonical.csvText.split("\n").slice(0, PREVIEW_ROW_LIMIT + 1).join("\n"),
  };
}
