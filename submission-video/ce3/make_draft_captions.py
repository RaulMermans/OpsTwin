"""Generate scene-window captions from the narration table; retime to final voice."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
source = (ROOT / "docs/codegeist/DEMO_SCRIPT.md").read_text()
lines = [line for line in source.splitlines() if line.startswith("| ") and " | “" in line]


def seconds(value: str) -> int:
    minute, second = map(int, value.split(":"))
    return minute * 60 + second


def stamp(value: float) -> str:
    ms = round(value * 1000)
    return f"00:{ms // 60000:02d}:{(ms // 1000) % 60:02d},{ms % 1000:03d}"


entries: list[str] = []
for line in lines:
    cells = [cell.strip() for cell in line.strip("|").split("|")]
    start_text, end_text = cells[0].split("–")
    start, end = seconds(start_text), seconds(end_text)
    narration = cells[2].strip("“”")
    sentences = re.split(r"(?<=[.!?])\s+(?=[A-Z])", narration)
    duration = (end - start) / len(sentences)
    for i, sentence in enumerate(sentences):
        a, b = start + i * duration, start + (i + 1) * duration
        entries.append(f"{len(entries)+1}\n{stamp(a)} --> {stamp(b)}\n{sentence}\n")

(Path(__file__).resolve().parent / "draft-captions.srt").write_text("\n".join(entries))
