"""Editable CE-3 vector graphics. Run: python3 submission-video/ce3/generate_assets.py."""
from __future__ import annotations

import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / "assets"
OUT.mkdir(exist_ok=True)
PAPER, INK, MUTED, RULE = "#f4f3ee", "#192923", "#52655e", "#cbd2ca"
COLORS = {"baseline": "#255a51", "human-expansion": "#2869a4", "ai-assisted": "#7658a2", "hybrid": "#c36a32"}
LABELS = {"baseline": "Current", "human-expansion": "Add staff (+1 / +1)", "ai-assisted": "AI-assisted triage", "hybrid": "Hybrid automation"}


def t(x: int, y: int, value: str, size: int = 34, fill: str = INK, weight: int = 400) -> str:
    return f'<text x="{x}" y="{y}" font-family="DejaVu Sans,Arial,sans-serif" font-size="{size}" fill="{fill}" font-weight="{weight}">{html.escape(value)}</text>'


def svg(name: str, title: str, parts: list[str], w: int = 1920, h: int = 1080) -> None:
    body = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{html.escape(title)}">', f'<rect width="{w}" height="{h}" fill="{PAPER}"/>', *parts, '</svg>']
    (OUT / name).write_text("\n".join(body) + "\n")


def frame(label: str, title: str, note: str) -> list[str]:
    return [
        f'<rect x="100" y="106" width="1720" height="2" fill="{RULE}"/>',
        t(100, 84, "OPSTWIN  /  CODEGEIST 2026", 22, MUTED, 700),
        t(1470, 84, label.upper(), 22, MUTED, 700),
        t(100, 190, title, 64, INK, 700),
        t(100, 995, note, 24, MUTED),
    ]


congested = json.loads((ROOT / "research/codegeist/results/experiment-1-confirm-80x8.json").read_text())["evidence"]
rows = [("baseline", congested["baseline"]["system"]["averageCycleTime"]["mean"], None)]
rows += [(a["id"], a["system"]["averageCycleTime"]["mean"], a["pairedCycle"]) for a in congested["alternatives"]]
parts = frame("controlled exploratory model", "The queue changes the answer", "80 items × 8 paired runs  •  seed 20261127  •  model outcomes, not customer outcomes")
parts += [t(100, 265, "Mean cycle time", 30, MUTED), t(1580, 265, "MINUTES", 24, MUTED, 700)]
for i, (key, val, _) in enumerate(rows):
    y = 332 + 150 * i
    parts += [t(100, y + 42, LABELS[key], 32), f'<rect x="610" y="{y}" width="{val / 800 * 1060:.1f}" height="62" rx="8" fill="{COLORS[key]}"/>', t(1710, y + 43, f"{val:.1f}", 34, INK, 700)]
parts += [t(610, 930, "All bars start at zero. Human expansion adds one server at each stage.", 25, MUTED)]
svg("congested-comparison.svg", "Controlled congested operation mean cycle time", parts)

parts = frame("controlled exploratory model", "The AI comparison is inconclusive", "Paired cycle-time difference vs current  •  minutes  •  eight-run normal intervals below reliable n=30")
parts += [f'<line x1="1470" y1="290" x2="1470" y2="825" stroke="{INK}" stroke-width="3"/>', t(1410, 270, "NO CHANGE", 23, MUTED, 700)]
for i, (key, _, pair) in enumerate(rows[1:]):
    y = 380 + i * 185
    x = lambda v: 250 + (v + 800) / 950 * 1220
    lo, hi, mean = pair["lower"], pair["upper"], pair["mean"]
    parts += [t(100, y - 70, LABELS[key], 30), f'<line x1="{x(lo):.1f}" y1="{y}" x2="{x(hi):.1f}" y2="{y}" stroke="{COLORS[key]}" stroke-width="14" stroke-linecap="round"/>', f'<circle cx="{x(mean):.1f}" cy="{y}" r="16" fill="{COLORS[key]}" stroke="{PAPER}" stroke-width="4"/>', t(100, y + 65, f"{mean:+.1f}  [{lo:+.1f}, {hi:+.1f}] min", 25, MUTED)]
parts += [t(100, 925, "Only the AI-assisted interval crosses no change.", 28, INK, 700)]
svg("paired-differences.svg", "Paired differences with uncertainty", parts)

parts = frame("financial illustration", "Operational speed is not cash return", "Illustrative recurring-period costs; distinct from fixed-workload ROI basis")
for i, (label, value, detail) in enumerate([
    ("Staff expansion", "€156,000", "+1 triage and +1 resolution, annual incremental cost"),
    ("AI package", "€21,600", "€800/month subscription + €12,000 implementation"),
    ("Realizable cash", "WITHHELD", "Busy-hours feasibility guard does not support a cash claim"),
]):
    y = 300 + 190 * i
    parts += [f'<rect x="100" y="{y}" width="1720" height="155" rx="12" fill="#ffffff" stroke="{RULE}"/>', t(140, y + 62, label, 32, MUTED), t(1280, y + 67, value, 42, INK, 700), t(140, y + 112, detail, 25, MUTED)]
parts += [t(100, 930, "Fixed workload: ROI and payback withheld without a valid period basis.", 27, INK, 700)]
svg("investment-feasibility.svg", "Operational improvement versus financial feasibility", parts)

parts = frame("product architecture", "Evidence stays bound to the decision", "Editable architecture diagram  •  Forge app and external simulation remote are separate")
boxes = [
    (100, 300, 480, 160, "Jira / JSM", "authorized read-only access"),
    (100, 535, 480, 160, "CSV / manual / demo", "user-selected source"),
    (710, 300, 500, 395, "Forge app", "source normalization  •  evidence review  •  assumption confirmation  •  human decision / export"),
    (1340, 300, 480, 395, "External remote", "FIT-validated ingress  •  model construction  •  discrete-event simulation  •  paired comparison  •  signed evidence  •  economics"),
]
for x, y, w, h, title, subtitle in boxes:
    parts += [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="16" fill="#ffffff" stroke="{RULE}" stroke-width="3"/>', t(x + 32, y + 62, title, 34, INK, 700)]
    words = subtitle.split("  •  ")
    for j, word in enumerate(words):
        parts.append(t(x + 32, y + 112 + j * 48, word, 23, MUTED))
parts += [t(620, 500, "→", 65, INK), t(1250, 500, "⇄", 65, INK), t(101, 800, "Forge Invocation Token validates remote calls; signed operational evidence is validated before finance.", 26, MUTED)]
svg("architecture.svg", "Forge and remote product architecture", parts)

svg("cover.svg", "OpsTwin Codegeist cover", [
    t(100, 155, "OPSTWIN  /  CODEGEIST 2026", 28, MUTED, 700),
    t(100, 420, "What if AI", 122, INK, 700),
    t(100, 570, "isn't the answer?", 122, INK, 700),
    f'<rect x="100" y="652" width="500" height="9" fill="{COLORS["hybrid"]}"/>',
    t(100, 750, "Your operation. Your evidence. Your decision.", 38),
    t(100, 940, "SIMULATE BEFORE YOU AUTOMATE", 30, MUTED, 700),
])
svg("youtube-thumbnail.svg", "OpsTwin video thumbnail", [
    t(95, 140, "OPSTWIN  /  CODEGEIST", 35, MUTED, 700),
    t(95, 405, "What if AI", 130, INK, 700),
    t(95, 575, "isn't the answer?", 130, INK, 700),
    f'<rect x="95" y="667" width="690" height="12" fill="{COLORS["hybrid"]}"/>',
    t(95, 835, "SIMULATE BEFORE YOU AUTOMATE", 34, MUTED, 700),
])
svg("closing-frame.svg", "OpsTwin closing frame", [
    t(100, 280, "OPSTWIN", 58, MUTED, 700),
    t(100, 475, "Your operation.", 83, INK, 700),
    t(100, 585, "Your evidence.", 83, INK, 700),
    t(100, 695, "Your decision.", 83, INK, 700),
    t(100, 920, "SIMULATE BEFORE YOU AUTOMATE", 32, MUTED, 700),
])
