"""Render CE-2 evidence figures from checked-in result artifacts."""

from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
CG8 = HERE.parent / "results" / "experiment-1-confirm-80x8.json"
COLORS = {"baseline": "#44546f", "human-expansion": "#0c66e4", "ai-assisted": "#5e4db2", "hybrid": "#e56910"}
LABELS = {"baseline": "Current", "human-expansion": "Add staff", "ai-assisted": "AI at triage", "hybrid": "Hybrid"}


def load(path: Path) -> dict:
    return json.loads(path.read_text())


def render_case(path: Path, title: str, subtitle: str, data: dict, maximum: int) -> None:
    evidence = data["evidence"]
    rows = [("baseline", evidence["baseline"]["system"]["averageCycleTime"]["mean"], None)]
    rows += [(row["id"], row["system"]["averageCycleTime"]["mean"], row["pairedCycle"]) for row in evidence["alternatives"]]
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 390" role="img" aria-labelledby="title desc">',
             f'<title id="title">{title}</title><desc id="desc">{subtitle}</desc>',
             '<rect width="920" height="390" fill="#f7f8fa"/>',
             f'<text x="36" y="42" font-size="24" font-weight="700" fill="#172b4d">{title}</text>',
             f'<text x="36" y="68" font-size="13" fill="#44546f">{subtitle}</text>',
             '<text x="340" y="99" font-size="12" fill="#44546f">Mean cycle time · minutes</text>']
    for i, (key, value, paired) in enumerate(rows):
        y = 124 + i * 58
        width = 460 * value / maximum
        parts += [f'<text x="36" y="{y+22}" font-size="15" fill="#172b4d">{LABELS[key]}</text>',
                  f'<rect x="340" y="{y}" width="{width:.1f}" height="28" rx="4" fill="{COLORS[key]}"/>',
                  f'<text x="{355+width:.1f}" y="{y+20}" font-size="15" fill="#172b4d">{value:.1f}</text>']
        if paired:
            parts.append(f'<text x="340" y="{y+45}" font-size="11" fill="#44546f">Paired difference: {paired["mean"]:+.1f} min · interval {paired["lower"]:+.1f} to {paired["upper"]:+.1f}</text>')
    parts += ['<text x="36" y="365" font-size="12" fill="#44546f">Controlled model · fixed workload · paired intervals are normal approximations; n &lt; 30</text>', '</svg>']
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(parts) + "\n")


def render_csv(path: Path, data: dict) -> None:
    rows = data["rows"]
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 340" role="img" aria-labelledby="title desc">',
             '<title id="title">Your data changes the model</title><desc id="desc">Controlled CSV work records, estimated handling times and modeled cycle time.</desc>',
             '<rect width="920" height="340" fill="#f7f8fa"/>',
             '<text x="36" y="42" font-size="24" font-weight="700" fill="#172b4d">Your data changes the model</text>',
             '<text x="36" y="68" font-size="13" fill="#44546f">Same arrivals and approved capacity · recorded work differs sixfold</text>',
             '<text x="300" y="115" font-size="14" fill="#172b4d">Intake</text><text x="490" y="115" font-size="14" fill="#172b4d">Specialist</text><text x="690" y="115" font-size="14" fill="#172b4d">Cycle</text>']
    for i, key in enumerate(("fast", "slow")):
        row = rows[key]
        params = {p["id"]: p["value"] for p in row["parameters"]}
        y = 165 + i * 70
        parts += [f'<rect x="36" y="{y-30}" width="850" height="54" rx="8" fill="{("#e9f2ff" if key == "fast" else "#f1eafd")}"/>',
                  f'<text x="54" y="{y}" font-size="16" font-weight="700" fill="#172b4d">{key.title()} CSV</text>',
                  f'<text x="300" y="{y}" font-size="17" fill="#172b4d">{params["triage.processing_time.mean"]:.1f} min</text>',
                  f'<text x="490" y="{y}" font-size="17" fill="#172b4d">{params["resolution.processing_time.mean"]:.1f} min</text>',
                  f'<text x="690" y="{y}" font-size="17" fill="#172b4d">{row["baselineCycleMinutes"]:.1f} min</text>']
    parts += ['<text x="36" y="315" font-size="12" fill="#44546f">Controlled local fixtures · exploratory models · this pair does not establish a different investment ranking</text>', '</svg>']
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(parts) + "\n")


def render_finance(path: Path, data: dict) -> None:
    evidence = data["evidence"]
    finance = {row["strategyId"]: row for row in data["financialIllustration"]["strategies"]}
    cycles = {"baseline": evidence["baseline"]["system"]["averageCycleTime"]["mean"]}
    cycles.update({row["id"]: row["system"]["averageCycleTime"]["mean"] for row in evidence["alternatives"]})
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 390" role="img" aria-labelledby="title desc">',
             '<title id="title">Operational speed and cash are different evidence</title><desc id="desc">The same fixed-workload synthetic experiment has modeled cycle improvements, zero realized cash benefit and withheld ROI.</desc>',
             '<rect width="920" height="390" fill="#f7f8fa"/>',
             '<text x="36" y="42" font-size="23" font-weight="700" fill="#172b4d">Operational speed ≠ cash return</text>',
             '<text x="36" y="68" font-size="13" fill="#44546f">One 20-item fixed-workload experiment · same operational identity for finance</text>',
             '<text x="300" y="112" font-size="13" fill="#44546f">Cycle time</text><text x="510" y="112" font-size="13" fill="#44546f">Realized cash</text><text x="690" y="112" font-size="13" fill="#44546f">ROI</text>']
    for i, key in enumerate(("baseline", "human-expansion", "ai-assisted", "hybrid")):
        y = 154 + i * 53
        row = finance[key]
        parts += [f'<rect x="36" y="{y-29}" width="850" height="44" rx="6" fill="{("#e9edf2" if i % 2 == 0 else "#ffffff")}"/>',
                  f'<rect x="48" y="{y-16}" width="8" height="18" fill="{COLORS[key]}"/>',
                  f'<text x="69" y="{y}" font-size="15" fill="#172b4d">{LABELS[key]}</text>',
                  f'<text x="300" y="{y}" font-size="15" fill="#172b4d">{cycles[key]:.1f} min</text>',
                  f'<text x="510" y="{y}" font-size="15" fill="#172b4d">€{row["realizableCashBenefit"]:.0f}</text>',
                  f'<text x="690" y="{y}" font-size="15" fill="#172b4d">Withheld</text>']
    parts += ['<text x="36" y="365" font-size="12" fill="#44546f">Illustrative costs · no realization mechanism · fixed workload has no validated period ROI</text>', '</svg>']
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(parts) + "\n")


def render_ownership(path: Path) -> None:
    labels = ["Your data", "Reviewed assumptions", "Alternative simulations", "Operational + cash evidence", "Your decision"]
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 250" role="img" aria-labelledby="title desc">',
             '<title id="title">Human decision ownership</title><desc id="desc">Data flows through reviewed assumptions, simulations and evidence to a decision selected by a person.</desc>',
             '<rect width="920" height="250" fill="#f7f8fa"/>',
             '<text x="36" y="42" font-size="24" font-weight="700" fill="#172b4d">Your operation. Your evidence. Your decision.</text>',
             '<text x="36" y="68" font-size="13" fill="#44546f">The model informs; the user selects, explains and can revisit the decision.</text>']
    for i, label in enumerate(labels):
        x = 36 + i * 177
        fill = "#d8eaff" if i < 4 else "#c2f0db"
        parts += [f'<rect x="{x}" y="115" width="155" height="72" rx="10" fill="{fill}" stroke="#8497b0"/>',
                  f'<text x="{x+77.5}" y="146" text-anchor="middle" font-size="13" font-weight="600" fill="#172b4d">{label.split(" + ")[0]}</text>']
        if label == "Operational + cash evidence":
            parts.append(f'<text x="{x+77.5}" y="164" text-anchor="middle" font-size="13" font-weight="600" fill="#172b4d">+ cash evidence</text>')
        if i < 4:
            parts.append(f'<text x="{x+163}" y="157" font-size="21" fill="#44546f">→</text>')
    parts += ['<text x="36" y="223" font-size="12" fill="#44546f">Conceptual product flow · no observed participant decision is implied</text>', '</svg>']
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(parts) + "\n")


def main() -> None:
    hire = load(HERE / "results" / "unnecessary-hire.json")
    render_case(HERE / "figures" / "unnecessary-hire.svg", "The unnecessary hire", "20 items × 5 paired runs · spare capacity at both stages", hire, 22)
    render_case(HERE / "figures" / "wrong-ai-investment.svg", "The wrong AI investment", "80 items × 8 paired runs · resolution queue dominates", load(CG8), 800)
    csv = HERE / "results" / "csv-evidence.json"
    if csv.exists():
        render_csv(HERE / "figures" / "your-data-changes-the-model.svg", load(csv))
    render_finance(HERE / "figures" / "operational-versus-cash.svg", hire)
    render_ownership(HERE / "figures" / "human-decision-ownership.svg")


if __name__ == "__main__":
    main()
