// CE-1 shared presentation components and display formatting.
// Display precision only: technical evidence and exports keep full precision.

export const STRATEGY_LABELS = {
  baseline: "Current operation",
  "human-expansion": "Human capacity",
  "ai-assisted": "AI-assisted",
  hybrid: "Hybrid automation",
};

const NUMBER = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const INTEGER = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });

export function isNum(value) {
  return value !== null && value !== undefined && Number.isFinite(Number(value));
}

export function fmtNumber(value, digits = 1) {
  if (!isNum(value)) return "—";
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(Number(value));
}

export function fmtMinutes(value) {
  if (!isNum(value)) return "—";
  const minutes = Number(value);
  if (Math.abs(minutes) >= 600) return `${NUMBER.format(minutes / 60)} h`;
  return `${NUMBER.format(minutes)} min`;
}

export function fmtSignedMinutes(value) {
  if (!isNum(value)) return "—";
  const sign = value > 0 ? "+" : value < 0 ? "−" : "±";
  return `${sign}${fmtMinutes(Math.abs(value))}`;
}

export function fmtPercent(fraction, digits = 0) {
  if (!isNum(fraction)) return "—";
  return `${(Number(fraction) * 100).toFixed(digits)}%`;
}

export function fmtSignedPercent(fraction) {
  if (!isNum(fraction)) return "—";
  const pct = Number(fraction) * 100;
  const sign = pct > 0 ? "+" : pct < 0 ? "−" : "±";
  return `${sign}${Math.abs(pct).toFixed(1)}%`;
}

export function fmtCount(value) {
  if (!isNum(value)) return "—";
  return INTEGER.format(Number(value));
}

export function fmtMoney(value, currency = "EUR") {
  if (!isNum(value)) return "—";
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(value));
  } catch {
    return `${INTEGER.format(Number(value))} ${currency}`;
  }
}

export function relative(base, next) {
  if (!isNum(base) || !isNum(next) || Math.abs(base) < 1e-9) return null;
  return (next - base) / Math.abs(base);
}

// Human labels for calibration parameters. Raw identifiers stay visible in Advanced.
export const PARAMETER_INFO = {
  "arrival.mean_interarrival_time": { label: "Time between incoming requests", kind: "minutes", guidance: "Sets demand. Shorter gaps mean more requests per day." },
  "triage.processing_time.mean": { label: "Intake handling time", kind: "minutes", guidance: "Average active staff time per request at intake, not time spent waiting in a status." },
  "resolution.processing_time.mean": { label: "Specialist handling time", kind: "minutes", guidance: "Average active staff time per request at specialist resolution." },
  "resource.triage-team.capacity": { label: "Intake staff", kind: "count", guidance: "People working requests in parallel at intake. Assignee counts are not staffing." },
  "resource.resolution-team.capacity": { label: "Specialist staff", kind: "count", guidance: "People working requests in parallel at specialist resolution." },
  "routing.triage_to_resolution": { label: "Share routed to specialists", kind: "percent", guidance: "The rest is completed at intake." },
  "rework.probability": { label: "Rework rate", kind: "percent", guidance: "Diagnostic only in this template; it does not change the simulation." },
  "demand.mix": { label: "Request-type mix", kind: "share", guidance: "Diagnostic only in this template; all requests share one route." },
};

export function parameterLabel(id) {
  return PARAMETER_INFO[id]?.label ?? id;
}

export function fmtParameter(id, value) {
  if (!isNum(value)) return null;
  const kind = PARAMETER_INFO[id]?.kind;
  if (kind === "minutes") return fmtMinutes(value);
  if (kind === "percent") return fmtPercent(value, 1);
  if (kind === "count") return fmtCount(value);
  return fmtNumber(value, 3);
}

export function originTone(origin) {
  if (origin === "observed" || origin === "empirical" || origin === "empirical_estimate" || origin === "estimated" || origin === "calibrated") return "estimated";
  if (origin === "approved_assumption" || origin === "user_approved_assumption" || origin === "analyst") return "assumed";
  if (origin === "user_defined" || origin === "user_defined_exploratory") return "assumed";
  if (origin === "synthetic" || origin === "synthetic_demonstration" || origin === "fixture" || origin === "laboratory_assumption") return "synthetic";
  if (!origin) return "unknown";
  return "other";
}

export function originLabel(origin) {
  if (origin === "empirical_estimate" || origin === "estimated" || origin === "calibrated") return "Estimated from data";
  if (origin === "observed" || origin === "empirical") return "Observed";
  if (origin === "approved_assumption" || origin === "user_approved_assumption" || origin === "analyst") return "Your assumption";
  if (origin === "user_defined" || origin === "user_defined_exploratory") return "User-defined";
  if (origin === "synthetic" || origin === "synthetic_demonstration" || origin === "fixture") return "Synthetic";
  if (origin === "laboratory_assumption") return "Lab assumption";
  if (origin === "diagnostic_only") return "Diagnostic only";
  if (!origin) return "Unknown";
  return origin.replaceAll("_", " ");
}

export function identifiabilityLabel(status) {
  if (status === "identifiable") return "Supported by the data";
  if (status === "assumption_required") return "Needs your assumption";
  if (status === "not_identifiable") return "Not identifiable from this data";
  if (status === "partially_identifiable") return "Partly supported by the data";
  return status ? status.replaceAll("_", " ") : "Not assessed";
}

export function Origin({ origin }) {
  return (
    <span className="origin" data-origin={originTone(origin)}>
      {originLabel(origin)}
    </span>
  );
}

export function Pill({ tone = "neutral", children, plain = false }) {
  return (
    <span className={`pill${plain ? " plain" : ""}`} data-tone={tone}>
      {children}
    </span>
  );
}

const ICONS = { information: "i", warning: "!", danger: "×", success: "✓", discovery: "◆", neutral: "·" };

export function Callout({ tone = "neutral", title, children, actions, role }) {
  return (
    <div className="callout" data-tone={tone} role={role ?? (tone === "danger" ? "alert" : undefined)}>
      <span className="icon" aria-hidden="true">{ICONS[tone] ?? "·"}</span>
      <div>
        {title ? <strong className="title">{title}</strong> : null}
        {children}
        {actions ? <div className="actions">{actions}</div> : null}
      </div>
    </div>
  );
}

export function Segmented({ legend, name, options, value, onChange, disabled, hint, hideLegend = false }) {
  return (
    <fieldset className="segmented">
      <legend className={hideLegend ? "visually-hidden" : undefined}>{legend}</legend>
      <div className="segments">
        {options.map((option) => (
          <label key={String(option.value)}>
            <input
              type="radio"
              name={name}
              value={String(option.value)}
              checked={value === option.value}
              disabled={disabled}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {hint ? <span className="hint">{hint}</span> : null}
    </fieldset>
  );
}

export function NumberField({ label, value, unit, onChange, hint, min, step = "any", id }) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <span className={unit ? "input-unit" : undefined}>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          step={step}
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value === "" ? null : Number(event.target.value))}
        />
        {unit ? <span>{unit}</span> : null}
      </span>
      {hint ? <span className="hint">{hint}</span> : null}
    </label>
  );
}

export function Stat({ label, value, unit, sub, subTone }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">
        {value}
        {unit ? <small>{unit}</small> : null}
      </span>
      {sub ? <span className={`stat-sub ${subTone ?? ""}`}>{sub}</span> : null}
    </div>
  );
}

export function Disclosure({ summary, meta, children, open }) {
  return (
    <details className="disclosure" open={open}>
      <summary>
        {summary}
        {meta ? <small className="muted">{meta}</small> : null}
      </summary>
      <div className="disclosure-body">{children}</div>
    </details>
  );
}

export function Empty({ title, children, action }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <div>{children}</div>
      {action}
    </div>
  );
}

export function Busy({ children }) {
  return (
    <span className="row" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      {children}
    </span>
  );
}

export function SpaceHead({ eyebrow, title, children, actions }) {
  return (
    <header className="space-head">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2>{title}</h2>
        {children ? <p>{children}</p> : null}
      </div>
      {actions ? <div className="row">{actions}</div> : null}
    </header>
  );
}

export function Swatch({ id }) {
  return <span className={`swatch s-${id}`} aria-hidden="true" />;
}

// Linear scale helper for SVG charts.
export function scale(domainMin, domainMax, rangeMin, rangeMax) {
  const span = domainMax - domainMin || 1;
  return (value) => rangeMin + ((value - domainMin) / span) * (rangeMax - rangeMin);
}

export function niceTicks(min, max, count = 4) {
  if (!isNum(min) || !isNum(max)) return [];
  if (min === max) return [min];
  const raw = (max - min) / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((candidate) => candidate >= raw) ?? raw;
  const ticks = [];
  for (let tick = Math.ceil(min / step) * step; tick <= max + step * 1e-9; tick += step) ticks.push(Number(tick.toFixed(10)));
  return ticks;
}
