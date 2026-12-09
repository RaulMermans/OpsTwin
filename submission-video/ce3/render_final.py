"""Render the CE-4 narrated submission film from hosted captures and research graphics.

Uses installed libespeak-ng (no new pip dependency) plus existing Pillow/ffmpeg.
Writes only to ignored artifacts/. Watch the file before calling it complete.
"""
from __future__ import annotations

import ctypes
import json
import subprocess
import wave
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "artifacts" / "ce4-film"
HOSTED = ROOT / "evidence" / "ce4" / "hosted"
OUT.mkdir(parents=True, exist_ok=True)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
INK, MUTED, PAPER, RULE = "#192923", "#52655e", "#f4f3ee", "#cbd2ca"
COLORS = ["#255a51", "#2869a4", "#7658a2", "#c36a32"]
data = json.loads((ROOT / "research/codegeist/results/experiment-1-confirm-80x8.json").read_text())["evidence"]
cycles = [data["baseline"]["system"]["averageCycleTime"]["mean"]] + [
    row["system"]["averageCycleTime"]["mean"] for row in data["alternatives"]
]
labels = ["Current", "Staff +1/+1", "AI triage", "Hybrid"]

LINES = [
    "What if AI isn't the answer?",
    "A service team is under pressure to automate.",
    "But speeding one task will not necessarily shorten the wait for a customer.",
    "Before spending, the team needs to understand the whole operation.",
    "Ops Twin is an operational transformation laboratory inside Jeerah.",
    "It lets teams compare staffing, AI assistance and hybrid automation before investing.",
    "It does not change live work.",
    "The user chooses the question and the evidence source: Jeerah, a mapped C S V, a manual operation, or a demonstration.",
    "For this example, we define a support flow with triage and resolution.",
    "We review capacity, handling time, routing and the assumptions we approve.",
    "This is an exploratory model, not a forecast of a real team.",
    "Here is the decision: for a declared 800 requests in 30 days, should this team add staff, assist triage with AI, or automate a compatible portion of the route?",
    "The current model has one triage and one resolution server.",
    "We run eighty items across eight paired replications.",
    "Current mean cycle time is 734 minutes.",
    "Adding one person at each stage brings it to 138.",
    "Hybrid reaches 302.",
    "AI-assisted triage has a 641-minute point estimate.",
    "The numbers are model outputs under declared assumptions.",
    "The main pressure is at resolution: roughly 733 minutes of waiting per resolution visit, with 99 percent modeled utilization.",
    "Faster triage feeds that queue.",
    "AI-assisted triage's paired interval crosses no change, so this comparison is inconclusive.",
    "Added staff and hybrid reduce modeled mean cycle time here.",
    "But hiring is not always the answer either: in a separate spare-capacity model, adding staff left cycle time at 17.6 minutes.",
    "Different evidence can change the model.",
    "In two controlled C S V fixtures with identical arrivals, fourteen valid work episodes per stage give triage estimates of 6.4 and 38.1 minutes, and resolution estimates of 15.5 and 93.0.",
    "Modeled cycle time changes from 21.9 to 134.1 minutes.",
    "The analyst must explicitly confirm that these records represent complete active work before Ops Twin uses them to estimate handling.",
    "A better operational result is a different question from an attractive investment.",
    "In a recurring-period illustration, an extra person at both stages costs 156,000 euros a year.",
    "The AI package adds 21,600 euros.",
    "These are declared example costs, not observed spending.",
    "Here the busy-hours guard withholds realizable cash and net benefit.",
    "For a fixed workload without a valid period basis, R O I and payback are withheld.",
    "Released capacity is not automatically cash.",
    "The user reviews the trade-offs, chooses whether to keep the current operation or investigate a change, records why, and exports the analysis.",
    "Ops Twin does not choose or implement the transformation.",
    "Your operation. Your evidence. Your decision.",
    "Ops Twin. Simulate before you automate.",
]


def font(size: int, bold: bool = False):
    return ImageFont.truetype(FONT.replace(".ttf", "-Bold.ttf") if bold else FONT, size)


def text(draw: ImageDraw.ImageDraw, xy, value, size, color=INK, bold=False):
    draw.text(xy, value, font=font(size, bold), fill=color)


def canvas(kicker: str, title: str):
    image = Image.new("RGB", (1920, 1080), PAPER)
    draw = ImageDraw.Draw(image)
    text(draw, (80, 40), kicker, 22, MUTED, True)
    draw.line((80, 88, 1840, 88), fill=RULE, width=3)
    text(draw, (80, 110), title, 46, INK, True)
    text(draw, (80, 1034), "Controlled exploratory model  •  not customer data  •  Forge development 3.17.0", 20, MUTED)
    return image, draw


def fit_shot(path: Path, box=(80, 180, 1840, 1000)) -> Image.Image:
    shot = Image.open(path).convert("RGB")
    x0, y0, x1, y1 = box
    bw, bh = x1 - x0, y1 - y0
    scale = min(bw / shot.width, bh / shot.height)
    resized = shot.resize((int(shot.width * scale), int(shot.height * scale)), Image.Resampling.LANCZOS)
    return resized


def paste_shot(image: Image.Image, path: Path, box=(80, 180, 1840, 1000)):
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle(box, radius=16, outline=RULE, width=3, fill="#ffffff")
    if path.exists():
        resized = fit_shot(path, box)
        x0, y0, x1, y1 = box
        px = x0 + (x1 - x0 - resized.width) // 2
        py = y0 + (y1 - y0 - resized.height) // 2
        image.paste(resized, (px, py))
    return image


def synth_lines(lines: list[str]) -> tuple[list[float], Path]:
    lib = ctypes.cdll.LoadLibrary("libespeak-ng.so.1")
    lib.espeak_Initialize.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_char_p, ctypes.c_int]
    lib.espeak_Initialize.restype = ctypes.c_int
    rate = lib.espeak_Initialize(1, 0, None, 0)
    lib.espeak_SetParameter(1, 115, 0)  # words-per-minute; target about 4:30 under the five-minute limit
    chunks: list[bytes] = []
    CALLBACK = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.c_void_p)

    def cb(wav, num, _event):
        if wav:
            chunks.append(ctypes.string_at(wav, num * 2))
        return 0

    c_cb = CALLBACK(cb)
    lib.espeak_SetSynthCallback(c_cb)
    lib.espeak_Synth.argtypes = [
        ctypes.c_char_p,
        ctypes.c_size_t,
        ctypes.c_uint,
        ctypes.c_int,
        ctypes.c_uint,
        ctypes.c_uint,
        ctypes.c_void_p,
        ctypes.c_void_p,
    ]
    durations = []
    wav_path = OUT / "narration.wav"
    with wave.open(str(wav_path), "w") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(rate)
        for line in lines:
            before = len(chunks)
            payload = line.encode("utf-8")
            lib.espeak_Synth(payload, len(payload) + 1, 0, 1, 0, 0x1000 | 0x800, None, None)
            lib.espeak_Synchronize()
            piece = b"".join(chunks[before:])
            # 280 ms pause between sentences
            pause = b"\x00\x00" * int(rate * 0.12)
            handle.writeframes(piece + pause)
            durations.append(len(piece) / (2 * rate) + 0.12)
    return durations, wav_path


def srt_time(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, milli = divmod(rem, 1000)
    return f"{h:02}:{m:02}:{s:02},{milli:03}"


def write_srt(durations: list[float], captions: list[str], path: Path):
    cursor = 0.0
    blocks = []
    for i, (dur, caption) in enumerate(zip(durations, captions), start=1):
        start, end = cursor, cursor + dur
        blocks.append(f"{i}\n{srt_time(start)} --> {srt_time(end)}\n{caption}\n")
        cursor = end
    path.write_text("\n".join(blocks), encoding="utf-8")
    return cursor


def build_scenes() -> list[tuple[Image.Image, str]]:
    scenes: list[tuple[Image.Image, str]] = []
    image, draw = canvas("OPSTWIN FOR JIRA", "What if AI isn't the answer?")
    text(draw, (80, 420), "A faster task can leave the service queue untouched.", 40)
    text(draw, (80, 520), "Simulate before you automate.", 36, MUTED, True)
    scenes.append((image, "open"))

    image, _ = canvas("H01  •  hosted CE-1  •  development 3.17.0", "OpsTwin inside Jira")
    paste_shot(image, HOSTED / "H01-opening.png")
    scenes.append((image, "h01"))

    image, _ = canvas("H02–H04  •  hosted  •  user-defined exploratory", "Define the operation")
    paste_shot(image, HOSTED / "H03-manual-constructed.png")
    scenes.append((image, "h03"))

    image, draw = canvas("Controlled exploratory model  •  80 × 8  •  seed 20261127", "The queue changes the answer")
    for i, (label, value, color) in enumerate(zip(labels, cycles, COLORS)):
        y = 220 + i * 160
        text(draw, (100, y), label, 32)
        draw.rounded_rectangle((520, y, 520 + value / 800 * 1100, y + 52), radius=6, fill=color)
        text(draw, (1660, y), f"{value:.1f} min", 30, INK, True)
    text(draw, (100, 900), "Eight-run intervals are exploratory and below the reliable sample-size threshold.", 24, MUTED)
    scenes.append((image, "research"))

    image, _ = canvas("H07  •  hosted congested 80 × 8", "Operational intelligence")
    paste_shot(image, HOSTED / "H07-congested-intelligence.png")
    scenes.append((image, "h07"))

    image, _ = canvas("H08  •  hosted CSV  •  controlled fixture, not customer data", "Evidence can change the model")
    paste_shot(image, HOSTED / "H08-csv-fast-intelligence.png")
    scenes.append((image, "h08"))

    image, _ = canvas("H09  •  hosted  •  fixed-workload basis", "Speed is not cash return")
    paste_shot(image, HOSTED / "H09-verdict.png")
    scenes.append((image, "h09"))

    image, _ = canvas("H10–H11  •  hosted  •  human-owned decision", "Your operation. Your evidence. Your decision.")
    paste_shot(image, HOSTED / "H10-decision.png")
    scenes.append((image, "h10"))
    return scenes


SCENE_LINE_COUNTS = [4, 3, 4, 8, 5, 4, 7, 4]


def main():
    durations, wav_path = synth_lines(LINES)
    captions = [
        "What if AI isn't the answer?",
        "A service team is under pressure to automate.",
        "But speeding one task will not necessarily shorten the wait for a customer.",
        "Before spending, the team needs to understand the whole operation.",
        "OpsTwin is an operational transformation laboratory inside Jira.",
        "It lets teams compare staffing, AI assistance and hybrid automation before investing.",
        "It does not change live work.",
        "The user chooses the question and the evidence source: Jira, a mapped CSV, a manual operation, or a demonstration.",
        "For this example, we define a support flow with triage and resolution.",
        "We review capacity, handling time, routing and the assumptions we approve.",
        "This is an exploratory model, not a forecast of a real team.",
        "Here is the decision: for a declared 800 requests in 30 days, should this team add staff, assist triage with AI, or automate a compatible portion of the route?",
        "The current model has one triage and one resolution server.",
        "We run eighty items across eight paired replications.",
        "Current mean cycle time is 734 minutes.",
        "Adding one person at each stage brings it to 138.",
        "Hybrid reaches 302.",
        "AI-assisted triage has a 641-minute point estimate.",
        "The numbers are model outputs under declared assumptions.",
        "The main pressure is at resolution: roughly 733 minutes of waiting per resolution visit, with 99 percent modeled utilization.",
        "Faster triage feeds that queue.",
        "AI-assisted triage's paired interval crosses no change, so this comparison is inconclusive.",
        "Added staff and hybrid reduce modeled mean cycle time here.",
        "But hiring is not always the answer either: in a separate spare-capacity model, adding staff left cycle time at 17.6 minutes.",
        "Different evidence can change the model.",
        "In two controlled CSV fixtures with identical arrivals, fourteen valid work episodes per stage give triage estimates of 6.4 and 38.1 minutes, and resolution estimates of 15.5 and 93.0.",
        "Modeled cycle time changes from 21.9 to 134.1 minutes.",
        "The analyst must explicitly confirm that these records represent complete active work before OpsTwin uses them to estimate handling.",
        "A better operational result is a different question from an attractive investment.",
        "In a recurring-period illustration, an extra person at both stages costs 156,000 euros a year.",
        "The AI package adds 21,600 euros.",
        "These are declared example costs, not observed spending.",
        "Here the busy-hours guard withholds realizable cash and net benefit.",
        "For a fixed workload without a valid period basis, ROI and payback are withheld.",
        "Released capacity is not automatically cash.",
        "The user reviews the trade-offs, chooses whether to keep the current operation or investigate a change, records why, and exports the analysis.",
        "OpsTwin does not choose or implement the transformation.",
        "Your operation. Your evidence. Your decision.",
        "OpsTwin. Simulate before you automate.",
    ]
    srt_path = OUT / "captions.srt"
    total = write_srt(durations, captions, srt_path)
    scenes = build_scenes()
    assert sum(SCENE_LINE_COUNTS) == len(LINES)
    cursor = 0
    concat = OUT / "concat.txt"
    with concat.open("w") as file:
        last = None
        for scene, count in zip(scenes, SCENE_LINE_COUNTS):
            image, name = scene
            path = OUT / f"scene-{name}.png"
            image.save(path)
            dur = sum(durations[cursor : cursor + count])
            cursor += count
            file.write(f"file '{path.name}'\nduration {dur:.3f}\n")
            last = path.name
        file.write(f"file '{last}'\n")
    silent = OUT / "silent.mp4"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat),
            "-vf",
            "fps=30,format=yuv420p",
            "-c:v",
            "libx264",
            "-crf",
            "18",
            str(silent),
        ],
        check=True,
        cwd=OUT,
    )
    master = ROOT / "artifacts" / "ce4-submission.mp4"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(silent),
            "-i",
            str(wav_path),
            "-vf",
            f"subtitles={srt_path}:force_style='FontName=DejaVu Sans,FontSize=18,PrimaryColour=&H00231919,OutlineColour=&H00F4F3EE,Outline=1'",
            "-c:v",
            "libx264",
            "-crf",
            "18",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            "-movflags",
            "+faststart",
            str(master),
        ],
        check=True,
    )
    print(master, "audio_seconds", round(total, 3))


if __name__ == "__main__":
    main()
