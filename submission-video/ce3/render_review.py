"""Render a clearly labeled silent storyboard cut; never use as the submission film.

Run: python3 submission-video/ce3/render_review.py
Requires existing Pillow and ffmpeg; writes only to ignored artifacts/.
"""
from __future__ import annotations

import json
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "artifacts" / "ce3-review"
OUT.mkdir(parents=True, exist_ok=True)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
INK, MUTED, PAPER, RULE = "#192923", "#52655e", "#f4f3ee", "#cbd2ca"
COLORS = ["#255a51", "#2869a4", "#7658a2", "#c36a32"]
data = json.loads((ROOT / "research/codegeist/results/experiment-1-confirm-80x8.json").read_text())["evidence"]
cycles = [data["baseline"]["system"]["averageCycleTime"]["mean"]] + [row["system"]["averageCycleTime"]["mean"] for row in data["alternatives"]]
labels = ["Current", "Staff +1/+1", "AI triage", "Hybrid"]


def font(size: int, bold: bool = False):
    return ImageFont.truetype(FONT.replace(".ttf", "-Bold.ttf") if bold else FONT, size)


def text(draw: ImageDraw.ImageDraw, xy: tuple[int, int], value: str, size: int, color: str = INK, bold: bool = False):
    draw.text(xy, value, font=font(size, bold), fill=color)


def base(title: str, detail: str):
    image = Image.new("RGB", (1920, 1080), PAPER)
    draw = ImageDraw.Draw(image)
    text(draw, (95, 55), "OPSTWIN  /  CE-3 STORYBOARD", 26, MUTED, True)
    text(draw, (1300, 55), "REVIEW DRAFT  •  NOT HOSTED", 25, "#a14920", True)
    draw.line((95, 116, 1825, 116), fill=RULE, width=3)
    text(draw, (95, 165), title, 69, INK, True)
    text(draw, (95, 990), detail, 25, MUTED)
    return image, draw


def slot(draw, message):
    draw.rounded_rectangle((95, 315, 1825, 870), radius=20, outline=RULE, width=5, fill="#ffffff")
    text(draw, (170, 540), message, 41, MUTED)


frames = []
image, draw = base("What if AI isn't the answer?", "Conceptual opening  •  no customer or hosted claim")
text(draw, (95, 455), "A faster task can leave the service queue untouched.", 52)
frames.append(image)
image, draw = base("OpsTwin inside Jira", "H01  •  hosted CE-1 capture pending")
slot(draw, "HOSTED JIRA FOOTAGE REQUIRED")
frames.append(image)
image, draw = base("Define your operation", "H02–H04  •  objective, source, assumptions and process pending")
slot(draw, "HOSTED JIRA FOOTAGE REQUIRED")
frames.append(image)
image, draw = base("The queue changes the answer", "Controlled exploratory model  •  80 items × 8 paired runs  •  seed 20261127")
for i, (label, value, color) in enumerate(zip(labels, cycles, COLORS)):
    y = 330 + i * 145
    text(draw, (100, y), label, 33)
    draw.rounded_rectangle((570, y, 570 + value / 800 * 1050, y + 55), radius=6, fill=color)
    text(draw, (1680, y), f"{value:.1f}", 32, INK, True)
frames.append(image)
image, draw = base("AI-assisted triage is inconclusive", "Exploratory paired intervals  •  eight runs below reliable n=30")
for i, row in enumerate(data["alternatives"]):
    p = row["pairedCycle"]
    text(draw, (100, 345 + i * 145), labels[i + 1], 35)
    text(draw, (630, 345 + i * 145), f"{p['mean']:+.1f} min  [{p['lower']:+.1f}, {p['upper']:+.1f}]", 35, COLORS[i + 1], True)
text(draw, (100, 830), "A separate spare-capacity case: staff expansion 17.6 → 17.6 min.", 33)
frames.append(image)
image, draw = base("Your data changes the model", "Controlled local CSV fixtures  •  explicit active-work confirmation required")
text(draw, (100, 370), "Identical arrivals; 14 valid recorded episodes per stage", 39)
text(draw, (100, 500), "Triage   6.4 vs 38.1 min", 44)
text(draw, (100, 600), "Resolution   15.5 vs 93.0 min", 44)
text(draw, (100, 700), "Modeled cycle   21.9 vs 134.1 min", 44, INK, True)
frames.append(image)
image, draw = base("Operational speed is not cash return", "Financial illustration  •  recurring period separate from fixed workload")
text(draw, (100, 360), "Staff +1/+1   €156,000 incremental annual cost", 40)
text(draw, (100, 470), "AI package   €21,600 incremental annual cost", 40)
text(draw, (100, 600), "Realizable cash and net benefit: WITHHELD", 40, "#a14920", True)
text(draw, (100, 720), "Fixed workload ROI/payback: WITHHELD", 40, "#a14920", True)
frames.append(image)
image, draw = base("Your operation. Your evidence. Your decision.", "H10–H11  •  hosted decision and fresh export pending")
slot(draw, "HOSTED JIRA FOOTAGE REQUIRED")
text(draw, (100, 890), "Simulate before you automate.", 42, INK, True)
frames.append(image)

durations = [25, 20, 35, 60, 40, 30, 35, 30]
for i, frame in enumerate(frames):
    frame.save(OUT / f"scene-{i:02}.png")
manifest = OUT / "concat.txt"
with manifest.open("w") as file:
    for i, duration in enumerate(durations):
        file.write(f"file 'scene-{i:02}.png'\nduration {duration}\n")
    file.write("file 'scene-07.png'\n")
target = ROOT / "artifacts" / "ce3-review-draft.mp4"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(manifest), "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "23", "-movflags", "+faststart", str(target)], check=True)
print(target)
