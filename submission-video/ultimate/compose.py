"""Codegeist film compositor. Hero experiment is the exploratory 80×8 manual model."""
from __future__ import annotations

import json
import subprocess
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path("/home/raul-mermans/Desktop/OpsTwin")
HOSTED = ROOT / "evidence/ce4/hosted"
VOICE = ROOT / "artifacts/ultimate/voice"
WORK = ROOT / "artifacts/ultimate/build"
OUT = ROOT / "artifacts"
FFMPEG = "/home/raul-mermans/.local/bin/ffmpeg"
FFPROBE = "/home/raul-mermans/.local/bin/ffprobe"

W, H, FPS = 1920, 1080, 30
BG = (12, 18, 16)
INK = (244, 241, 234)
MUTED = (176, 186, 178)
EMERALD = (36, 166, 128)
HUMAN = (46, 120, 184)
AI = (124, 96, 176)
HYBRID = (196, 114, 58)
BASE = (168, 174, 168)
LATO = "/usr/share/fonts/truetype/lato/Lato-Regular.ttf"
LATOB = "/usr/share/fonts/truetype/lato/Lato-Bold.ttf"
ROMAN = "/usr/share/fonts/opentype/urw-base35/NimbusRoman-Regular.otf"
ROMANB = "/usr/share/fonts/opentype/urw-base35/NimbusRoman-Bold.otf"

# Exploratory 80×8, seed 20261127. UI rounding of the archived means.
MEANS = [("Baseline", 733.9, "12.2 h", BASE), ("Human capacity", 138.4, "138.4 min", HUMAN), ("AI-assisted", 640.9, "10.7 h", AI), ("Hybrid", 302.3, "302.3 min", HYBRID)]


def font(size: int, kind: str = "sans") -> ImageFont.FreeTypeFont:
    path = {"sans": LATO, "bold": LATOB, "roman": ROMAN, "romanb": ROMANB}[kind]
    return ImageFont.truetype(path, size)


def ease(t: float) -> float:
    t = min(1, max(0, t))
    return 1 - (1 - t) ** 3


def new() -> Image.Image:
    return Image.new("RGB", (W, H), BG)


def wrap(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines: list[str] = []
    current = ""
    for word in text.split():
        trial = f"{current} {word}".strip()
        if draw.textlength(trial, font=face) <= width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def footer(im: Image.Image, who: str | None, text: str | None) -> None:
    draw = ImageDraw.Draw(im)
    draw.rectangle((0, 930, W, H), fill=(8, 12, 11))
    draw.rectangle((0, 930, W, 932), fill=EMERALD)
    if not text:
        return
    chip = EMERALD if who == "analyst" else HUMAN
    label = "TRANSFORMATION ANALYST" if who == "analyst" else "OPERATIONS DIRECTOR"
    draw.rounded_rectangle((64, 952, 64 + 360, 986), radius=6, fill=chip)
    draw.text((78, 958), label, font=font(16, "bold"), fill=INK)
    face = font(28, "bold")
    lines = wrap(draw, text, face, 1680)[:2]
    y = 1000
    for line in lines:
        draw.text((64, y), line, font=face, fill=INK)
        y += 34


def blur_account(shot: Image.Image) -> Image.Image:
    shot = shot.copy()
    box = (shot.width - 168, 0, shot.width, 72)
    patch = shot.crop(box).filter(ImageFilter.GaussianBlur(14))
    shot.paste(patch, box)
    return shot


def plate(still: str, kicker: str, who: str | None, text: str | None, note: str | None = None) -> Image.Image:
    im = new()
    draw = ImageDraw.Draw(im)
    shot = blur_account(Image.open(HOSTED / still).convert("RGB"))
    im.paste(shot, ((W - shot.width) // 2, 8))
    footer(im, who, text)
    draw.rectangle((0, 908, W, 936), fill=BG)
    draw.text((48, 910), kicker, font=font(15, "bold"), fill=EMERALD)
    if note:
        tw = draw.textlength(note, font=font(15))
        draw.text((W - 48 - tw, 910), note, font=font(15), fill=MUTED)
    return im


def title_block(im: Image.Image, eyebrow: str, lines: list[str], sub: str | None = None) -> None:
    draw = ImageDraw.Draw(im)
    draw.text((120, 250), eyebrow.upper(), font=font(18, "bold"), fill=EMERALD)
    y = 310
    for line in lines:
        draw.text((116, y), line, font=font(78, "roman"), fill=INK)
        y += 92
    if sub:
        draw.text((120, y + 24), sub, font=font(28), fill=MUTED)


def draw_open(t: float) -> Image.Image:
    im = new()
    draw = ImageDraw.Draw(im)
    draw.text((120, 150), "A SERVICE QUEUE", font=font(18, "bold"), fill=EMERALD)
    count = int(ease(t / 6.2) * 28)
    for i in range(count):
        x = 120 + (i % 14) * 118
        y = 250 + (i // 14) * 78
        draw.rounded_rectangle((x, y, x + 100, y + 58), radius=8, fill=(22, 36, 32), outline=(48, 78, 68))
        draw.text((x + 14, y + 16), f"{i + 1:02d}", font=font(18, "bold"), fill=MUTED)
    if t > 4.2:
        draw.rounded_rectangle((120, 470, 760, 560), radius=10, fill=(36, 28, 48), outline=AI)
        draw.text((144, 492), "Proposed  ·  automate triage with AI", font=font(26, "bold"), fill=INK)
    return im


def draw_title(t: float) -> Image.Image:
    im = new()
    title_block(im, "OpsTwin for Jira", ["What if AI", "isn't the answer?"], "Simulate before you automate." if t > 1.1 else None)
    return im


def draw_pipeline(t: float) -> Image.Image:
    im = new()
    draw = ImageDraw.Draw(im)
    steps = ["Data", "Model", "Simulation", "Evidence", "Decision"]
    draw.text((120, 280), "THE PATH", font=font(18, "bold"), fill=EMERALD)
    shown = max(1, int(ease(t / 3.2) * 5 + 0.2))
    x = 120
    for i, step in enumerate(steps[:shown]):
        draw.rounded_rectangle((x, 420, x + 280, 530), radius=12, outline=EMERALD if i == shown - 1 else (50, 70, 62))
        draw.text((x + 28, 456), step, font=font(32, "bold"), fill=INK)
        x += 330
    return im


def draw_bars(t: float) -> Image.Image:
    im = new()
    draw = ImageDraw.Draw(im)
    draw.text((100, 120), "EXPLORATORY MODEL  ·  80 REQUESTS  ·  8 PAIRED RUNS  ·  SEED 20261127", font=font(16, "bold"), fill=EMERALD)
    draw.text((100, 160), "Mean cycle time. Not a forecast of a real team.", font=font(22), fill=MUTED)
    peak = 733.9
    p = ease(min(1, t / 2.4))
    for i, (name, minutes, label, color) in enumerate(MEANS):
        y = 280 + i * 150
        draw.text((100, y), name, font=font(26, "bold"), fill=INK)
        width = int(1100 * (minutes / peak) * p)
        draw.rounded_rectangle((420, y + 8, 420 + max(8, width), y + 52), radius=8, fill=color)
        if t > 1.6:
            draw.text((1460, y + 8), label, font=font(28, "bold"), fill=INK)
    if t > 3.2:
        draw.text((100, 900), "AI point estimate is lower than today. The paired test does not clear no-change.", font=font(22), fill=MUTED)
    return im


def draw_interval(t: float) -> Image.Image:
    im = new()
    draw = ImageDraw.Draw(im)
    draw.text((100, 160), "PAIRED DIFFERENCE  ·  AI-ASSISTED TRIAGE VERSUS TODAY", font=font(16, "bold"), fill=AI)
    draw.text((100, 210), "Minutes. Eight runs. The interval includes zero.", font=font(28), fill=INK)
    left, right = 160, 1760
    lo, hi = -320, 140
    def xpos(v: float) -> int:
        return int(left + (v - lo) / (hi - lo) * (right - left))
    y = 520
    draw.line((left, y, right, y), fill=(70, 84, 76), width=4)
    z = xpos(0)
    draw.line((z, y - 80, z, y + 80), fill=INK, width=2)
    draw.text((z - 30, y + 96), "no change", font=font(18), fill=MUTED)
    a, b = xpos(-275.9), xpos(89.9)
    span = ease(min(1, t / 1.8))
    mid = (a + b) / 2
    aa = int(mid - (mid - a) * span)
    bb = int(mid + (b - mid) * span)
    draw.rounded_rectangle((aa, y - 28, bb, y + 28), radius=14, fill=AI)
    if t > 1.5:
        m = xpos(-93.0)
        draw.ellipse((m - 10, y - 10, m + 10, y + 10), fill=INK)
        draw.text((100, 700), "Mean paired difference  −93 min.   Lower  −276.   Upper  +90.", font=font(26, "bold"), fill=INK)
        draw.text((100, 760), "Inconclusive. Five of eight runs improved. That is still a result.", font=font(24), fill=MUTED)
    return im


def draw_word(t: float, line: str) -> Image.Image:
    im = new()
    title_block(im, "A result", [line] if len(line) < 28 else ["Inconclusive", "is a result, too."])
    return im


def draw_spare(t: float) -> Image.Image:
    im = new()
    draw = ImageDraw.Draw(im)
    draw.text((100, 150), "SEPARATE DEMONSTRATION  ·  SPARE CAPACITY  ·  20 × 5", font=font(16, "bold"), fill=EMERALD)
    draw.text((100, 210), "Adding staff does not move the wait.", font=font(36, "roman"), fill=INK)
    for i, (label, value) in enumerate([("Current operation", "17.6 min"), ("Human capacity", "17.6 min")]):
        x = 120 + i * 780
        draw.rounded_rectangle((x, 380, x + 680, 640), radius=16, outline=(50, 70, 62))
        draw.text((x + 40, 430), label, font=font(22, "bold"), fill=MUTED)
        if t > 0.4 + i * 0.5:
            draw.text((x + 40, 490), value, font=font(72, "roman"), fill=INK)
    draw.text((100, 760), "No queue to resolve. A different operation. A different result.", font=font(24), fill=MUTED)
    return im


def draw_csv(t: float) -> Image.Image:
    im = new()
    draw = ImageDraw.Draw(im)
    draw.text((100, 120), "CONTROLLED LABORATORY FILES  ·  NOT CUSTOMER DATA", font=font(16, "bold"), fill=EMERALD)
    draw.text((100, 170), "Same arrival pattern. Different recorded handling.", font=font(30, "roman"), fill=INK)
    rows = [("Fast triage", "6.36 min", "Slow triage", "38.14 min"), ("Fast resolution", "15.50 min", "Slow resolution", "93.00 min"), ("Modeled cycle", "21.9 min", "Modeled cycle", "134.1 min")]
    for i, (a, av, b, bv) in enumerate(rows):
        y = 300 + i * 160
        alpha = ease((t - i * 0.35) / 0.6)
        if alpha <= 0:
            continue
        draw.text((120, y), a, font=font(22), fill=MUTED)
        draw.text((120, y + 36), av, font=font(40, "bold"), fill=EMERALD)
        draw.text((980, y), b, font=font(22), fill=MUTED)
        draw.text((980, y + 36), bv, font=font(40, "bold"), fill=HYBRID)
        draw.text((100, 780), "Local engine result. Hosted slow-file reconstruct was not completed.", font=font(20), fill=MUTED)
    return im


def draw_cash(t: float) -> Image.Image:
    im = new()
    draw = ImageDraw.Draw(im)
    draw.text((100, 220), "FIXED WORKLOAD", font=font(18, "bold"), fill=EMERALD)
    draw.text((100, 300), "Released capacity", font=font(64, "roman"), fill=INK)
    draw.text((100, 400), "is not cash.", font=font(64, "roman"), fill=EMERALD if t > 0.8 else INK)
    draw.text((100, 560), "Realization is set to none. ROI and payback are withheld.", font=font(28), fill=MUTED)
    draw.text((100, 620), "No break-even is claimed. A missing return is not shown as zero.", font=font(24), fill=MUTED)
    return im


def draw_arch(t: float) -> Image.Image:
    im = new()
    draw = ImageDraw.Draw(im)
    steps = [
        "Jira   ·   CSV   ·   Manual   ·   Synthetic",
        "Authorized ingestion and normalization",
        "Calibration and reviewed assumptions",
        "Discrete-event simulation   ·   SimPy",
        "Paired counterfactual experiments",
        "Signed analytical evidence",
        "Economic analysis",
        "Human decision",
    ]
    draw.text((100, 80), "FORGE UI IN JIRA    ·    EXTERNAL SIMULATION SERVICE", font=font(16, "bold"), fill=EMERALD)
    shown = min(len(steps), 1 + int(t / 1.55))
    for i, step in enumerate(steps[:shown]):
        y = 160 + i * 90
        draw.text((120, y), f"{i + 1:02d}", font=font(22, "bold"), fill=EMERALD)
        draw.text((200, y - 6), step, font=font(32, "roman"), fill=INK)
    if t > 12:
        draw.text((100, 880), "React  ·  Python  ·  FastAPI  ·  statistical comparison  ·  evidence identity", font=font(20), fill=MUTED)
    return im


def draw_end(t: float) -> Image.Image:
    im = new()
    draw = ImageDraw.Draw(im)
    lines = ["Your operation.", "Your evidence.", "Your decision."]
    shown = min(3, 1 + int(t / 1.4))
    y = 250
    for line in lines[:shown]:
        draw.text((120, y), line, font=font(68, "roman"), fill=INK)
        y += 100
    if t > 5.2:
        draw.text((120, y + 40), "OpsTwin for Jira", font=font(32, "bold"), fill=EMERALD)
        draw.text((120, y + 96), "Simulate before you automate.", font=font(28), fill=INK)
    if t > 8.5:
        draw.text((120, 980), "Atlassian Codegeist 2026", font=font(18), fill=MUTED)
    return im


def draw_export(t: float) -> Image.Image:
    im = new()
    draw = ImageDraw.Draw(im)
    draw.text((100, 140), "PORTABLE ANALYSIS", font=font(18, "bold"), fill=EMERALD)
    draw.text((100, 200), "What the export is built to carry.", font=font(36, "roman"), fill=INK)
    items = ["Source and provenance", "Reviewed assumptions", "Experiment configuration", "Paired statistical results", "Financial assumptions", "Decision and rationale", "Limitations"]
    n = min(len(items), int(ease(t / 3.5) * len(items) + 1))
    for i, item in enumerate(items[:n]):
        y = 320 + i * 72
        draw.rectangle((120, y + 10, 136, y + 26), fill=EMERALD)
        draw.text((160, y), item, font=font(28), fill=INK)
    draw.text((100, 900), "Development session exported a fresh record. This film does not replay that file.", font=font(20), fill=MUTED)
    return im


ANIM = {
    "open": draw_open,
    "title": draw_title,
    "pipeline": draw_pipeline,
    "bars": draw_bars,
    "interval": draw_interval,
    "word": lambda t: draw_word(t, "Inconclusive is a result, too."),
    "spare": draw_spare,
    "csv": draw_csv,
    "cash": draw_cash,
    "arch": draw_arch,
    "export": draw_export,
    "end": draw_end,
}


def load_wav(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path)) as handle:
        rate = handle.getframerate()
        frames = handle.readframes(handle.getnframes())
        audio = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768
        if handle.getnchannels() == 2:
            audio = audio.reshape(-1, 2).mean(axis=1)
    return audio, rate


def build_timeline() -> list[dict]:
    manifest = {row["id"]: row for row in json.loads((VOICE / "manifest.json").read_text())}
    plan = [
        ("card", "open", 6.2, None),
        ("line", "s1a", 0.4, "open"),
        ("line", "s1b", 0.35, "open"),
        ("line", "s1c", 0.35, "open"),
        ("line", "s1d", 0.45, "open"),
        ("card", "title", 3.4, None),
        ("line", "s2a", 0.3, "H01-opening.png"),
        ("line", "s2b", 0.3, "H01-opening.png"),
        ("line", "s2c", 0.4, "H01-opening.png"),
        ("card", "pipeline", 4.0, None),
        ("line", "s3a", 0.3, "H03-manual-constructed.png"),
        ("line", "s3b", 0.35, "H03-manual-constructed.png"),
        ("line", "s3c", 0.3, "H03-manual-constructed.png"),
        ("line", "s3d", 0.45, "H03-manual-constructed.png"),
        ("line", "s4a", 0.3, "H05-lab.png"),
        ("line", "s4b", 0.35, "H05-lab.png"),
        ("line", "s4c", 0.3, "H05-lab.png"),
        ("line", "s4d", 0.55, "H06-run-status.png"),
        ("card", "bars", 6.5, None),
        ("line", "s5a", 0.35, "H07-congested-intelligence.png"),
        ("line", "s5b", 0.4, "H07-congested-intelligence.png"),
        ("line", "s5c", 0.3, "H07-congested-intelligence.png"),
        ("line", "s5d", 0.4, "interval"),
        ("card", "word", 3.3, None),
        ("line", "s5e", 0.3, "H07-intelligence.png"),
        ("line", "s5f", 0.4, "spare"),
        ("line", "s6a", 0.3, "H08-csv-fast-intelligence.png"),
        ("line", "s6b", 0.35, "csv"),
        ("line", "s6c", 0.45, "jira-import.png"),
        ("line", "s7a", 0.3, "H09-congested-investment.png"),
        ("line", "s7b", 0.35, "H09-congested-investment.png"),
        ("line", "s7c", 0.3, "H09-congested-investment.png"),
        ("line", "s7d", 0.4, "cash"),
        ("line", "s8a", 0.25, "H10-decision.png"),
        ("line", "s8b", 0.35, "H10-decision.png"),
        ("line", "s8c", 0.3, "H10-decision.png"),
        ("line", "s8d", 0.4, "export"),
        ("line", "s9", 0.5, "arch"),
        ("card", "end", 26.0, None),
    ]
    kicks = {
        "H01-opening.png": ("Inside Jira  ·  developer site", "Development install. Not a customer workspace."),
        "H03-manual-constructed.png": ("My Operation  ·  manual model", "User-defined. Exploratory. Not observed history."),
        "H05-lab.png": ("Transformation Lab", "Human capacity, AI-assisted triage, hybrid route."),
        "H06-run-status.png": ("Same baseline  ·  paired runs", "80 × 8  ·  seed 20261127"),
        "H07-congested-intelligence.png": ("Intelligence  ·  this model", "Exploratory 80 × 8. Not a field result."),
        "H07-intelligence.png": ("A different operation", "Spare-capacity demonstration. 20 × 5."),
        "H08-csv-fast-intelligence.png": ("CSV  ·  fast laboratory file", "Hosted fast path. Not customer data."),
        "jira-import.png": ("Jira import", "Read-only. Constructed experiment not completed."),
        "H09-congested-investment.png": ("Investment  ·  fixed workload", "ROI and payback withheld on this basis."),
        "H10-decision.png": ("Decision  ·  synthetic demonstration", "Separate from the 80 × 8 model. User chose the pilot."),
    }
    clock = 0.0
    shots = []
    for kind, key, gap, visual in plan:
        if kind == "line":
            row = manifest[key]
            dur = row["seconds"] + gap
            shots.append({"id": key, "start": round(clock, 3), "duration": round(dur, 3), "visual": visual, "who": row["who"], "caption": row["caption"], "audio": row["file"], "audio_at": round(clock, 3), "kicker": kicks.get(visual)})
        else:
            shots.append({"id": key, "start": round(clock, 3), "duration": round(gap, 3), "visual": key, "who": None, "caption": None, "audio": None, "kicker": None})
        clock += shots[-1]["duration"]
    return shots


def render_still_clip(path: Path, image: Image.Image, duration: float) -> None:
    png = path.with_suffix(".png")
    image.save(png, quality=95)
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-loop", "1", "-i", str(png), "-t", f"{duration:.3f}", "-r", str(FPS), "-vf", "format=yuv420p", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", str(path)], check=True)


def render_anim(path: Path, duration: float, draw) -> None:
    frames = max(1, int(round(duration * FPS)))
    proc = subprocess.Popen([FFMPEG, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", str(path)], stdin=subprocess.PIPE)
    assert proc.stdin
    for i in range(frames):
        frame = draw(i / FPS).convert("RGB")
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError(f"ffmpeg failed for {path.name}")


def frame_for(shot: dict, t: float) -> Image.Image:
    visual = shot["visual"]
    if visual in ANIM and visual not in {"open"} or (visual in ANIM and shot["caption"] is None) or visual in {"interval", "spare", "csv", "cash", "arch", "export"}:
        im = ANIM[visual](t)
        if shot["caption"]:
            footer(im, shot["who"], shot["caption"])
        return im
    if visual in ANIM:
        im = ANIM[visual](min(t, 6.0))
        if shot["caption"]:
            footer(im, shot["who"], shot["caption"])
        return im
    kicker, note = shot["kicker"] if shot["kicker"] else ("OpsTwin", None)
    return plate(visual, kicker, shot["who"], shot["caption"], note)


def write_voice(shots: list[dict], total: float) -> Path:
    rate = 24000
    mix = np.zeros(int(total * rate) + rate, dtype=np.float32)
    for shot in shots:
        if not shot["audio"]:
            continue
        audio, src = load_wav(VOICE / shot["audio"])
        if src != rate:
            audio = np.interp(np.linspace(0, len(audio), int(len(audio) * rate / src)), np.arange(len(audio)), audio).astype(np.float32)
        start = int(shot["audio_at"] * rate)
        mix[start : start + len(audio)] += audio
    peak = np.max(np.abs(mix)) or 1
    mix *= min(1.0, 0.9 / peak)
    path = WORK / "voice.wav"
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(path), "w") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(rate)
        handle.writeframes(pcm.tobytes())
    return path


def write_music(total: float) -> Path:
    rate = 48000
    n = int(total * rate)
    t = np.arange(n) / rate
    pos = t / total
    tension = np.clip(1 - pos / 0.18, 0, 1)
    discover = np.clip((pos - 0.08) / 0.2, 0, 1) * np.clip((0.7 - pos) / 0.2, 0, 1)
    finding = np.clip((pos - 0.42) / 0.08, 0, 1) * np.clip((0.78 - pos) / 0.12, 0, 1)
    resolve = np.clip((pos - 0.82) / 0.1, 0, 1)
    bed = np.sin(2 * np.pi * 73.42 * t) * (0.22 + 0.08 * tension)
    bed += np.sin(2 * np.pi * 110.0 * t) * (0.12 + 0.1 * discover)
    bed += np.sin(2 * np.pi * 146.83 * t) * 0.08 * discover
    bed += np.sin(2 * np.pi * 174.61 * t) * 0.07 * finding
    bed += np.sin(2 * np.pi * 185.0 * t) * 0.09 * resolve  # F# , the resolution
    bed += np.sin(2 * np.pi * 220.0 * t) * 0.05 * resolve
    pulse = (np.sin(2 * np.pi * 0.5 * t) * 0.5 + 0.5) ** 2
    bed *= 0.35 + 0.25 * pulse * (0.3 + finding)
    # fade edges
    bed[: rate] *= np.linspace(0, 1, rate)
    bed[-2 * rate :] *= np.linspace(1, 0, 2 * rate)
    bed *= 0.18
    stereo = np.column_stack([bed, bed * 0.96]).astype(np.float32)
    path = WORK / "music.wav"
    pcm = (np.clip(stereo, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(path), "w") as handle:
        handle.setnchannels(2)
        handle.setsampwidth(2)
        handle.setframerate(rate)
        handle.writeframes(pcm.tobytes())
    return path


def write_srt(shots: list[dict], path: Path) -> None:
    def stamp(seconds: float) -> str:
        ms = int(round(seconds * 1000))
        h, ms = divmod(ms, 3600000)
        m, ms = divmod(ms, 60000)
        s, ms = divmod(ms, 1000)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    blocks = []
    index = 1
    for shot in shots:
        if not shot["caption"]:
            continue
        start = shot["audio_at"]
        end = start + (shot["duration"] - 0.12)
        who = "Director" if shot["who"] == "director" else "Analyst"
        blocks.append(f"{index}\n{stamp(start)} --> {stamp(end)}\n{who}: {shot['caption']}\n")
        index += 1
    path.write_text("\n".join(blocks))


def thumbnail() -> None:
    im = new()
    draw = ImageDraw.Draw(im)
    shot = blur_account(Image.open(HOSTED / "H07-congested-intelligence.png").convert("RGB"))
    shot = shot.crop((180, 180, 1440, 820)).resize((1180, 620), Image.Resampling.LANCZOS)
    im.paste(shot, (680, 230))
    draw.text((56, 70), "WHAT IF AI", font=font(64, "romanb"), fill=INK)
    draw.text((56, 150), "ISN'T THE ANSWER?", font=font(52, "romanb"), fill=EMERALD)
    chips = [("BASELINE", "12.2 h", BASE), ("STAFF", "138 min", HUMAN), ("AI", "INCONCLUSIVE", AI), ("HYBRID", "302 min", HYBRID)]
    x = 56
    for name, value, color in chips:
        draw.rounded_rectangle((x, 860, x + 430, 1000), radius=12, fill=color)
        draw.text((x + 24, 878), name, font=font(18, "bold"), fill=INK)
        draw.text((x + 24, 912), value, font=font(36, "bold"), fill=INK)
        x += 460
    im.resize((1280, 720), Image.Resampling.LANCZOS).save(OUT / "OPSTWIN_THUMBNAIL.png")
    im.save(OUT / "OPSTWIN_DEVPOST_COVER.png")


def main() -> None:
    WORK.mkdir(parents=True, exist_ok=True)
    shots = build_timeline()
    total = shots[-1]["start"] + shots[-1]["duration"]
    print("duration", round(total, 2))
    (WORK / "timeline.json").write_text(json.dumps(shots, indent=2))
    clips = []
    for index, shot in enumerate(shots):
        dest = WORK / f"clip-{index:02d}.mp4"
        visual = shot["visual"]
        animated = visual in {"title", "pipeline", "bars", "interval", "word", "spare", "csv", "cash", "arch", "export", "end"} or (visual == "open" and shot["caption"] is None)
        if animated:
            render_anim(dest, shot["duration"], lambda t, shot=shot: frame_for(shot, t))
        else:
            still_t = 5.8 if visual == "open" else 0.2
            render_still_clip(dest, frame_for(shot, still_t), shot["duration"])
        clips.append(dest)
        print("clip", index, shot["id"], round(shot["duration"], 2))
    concat = WORK / "concat.txt"
    concat.write_text("".join(f"file '{clip}'\n" for clip in clips))
    silent = WORK / "silent.mp4"
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(concat), "-c", "copy", str(silent)], check=True)
    voice = write_voice(shots, total)
    music = write_music(total)
    master = OUT / "OPSTWIN_ULTIMATE_CODEGEIST.mp4"
    subprocess.run([
        FFMPEG, "-y", "-loglevel", "error", "-i", str(silent), "-i", str(voice), "-i", str(music),
        "-filter_complex",
        "[2:a][1:a]sidechaincompress=threshold=0.03:ratio=10:attack=20:release=400:makeup=1[bed];"
        "[1:a]aformat=sample_rates=48000:channel_layouts=stereo[vox];"
        "[vox][bed]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-15:TP=-2.0:LRA=11,aresample=48000[a]",
        "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(master),
    ], check=True)
    write_srt(shots, OUT / "OPSTWIN_ULTIMATE_CODEGEIST.srt")
    thumbnail()
    trailer_parts = [("open", 6.0), ("title", 3.4), ("bars", 6.5), ("word", 3.3), ("end", 10.8)]
    chains_v, chains_a, labels_v, labels_a = [], [], [], []
    for index, (sid, limit) in enumerate(trailer_parts):
        shot = next(item for item in shots if item["id"] == sid)
        dur = min(limit, shot["duration"])
        chains_v.append(f"[0:v]trim=start={shot['start']}:duration={dur},setpts=PTS-STARTPTS,fps=30[v{index}]")
        chains_a.append(f"[0:a]atrim=start={shot['start']}:duration={dur},asetpts=PTS-STARTPTS[a{index}]")
        labels_v.append(f"[v{index}]")
        labels_a.append(f"[a{index}]")
    n = len(trailer_parts)
    graph = ";".join(chains_v + chains_a)
    graph += f";{''.join(labels_v)}concat=n={n}:v=1:a=0[v];{''.join(labels_a)}concat=n={n}:v=0:a=1[a]"
    trailer = OUT / "OPSTWIN_TRAILER_30S.mp4"
    subprocess.run([
        FFMPEG, "-y", "-loglevel", "error", "-i", str(master), "-filter_complex", graph,
        "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30",
        "-c:a", "aac", "-b:a", "160k", "-ar", "48000", str(trailer),
    ], check=True)
    subprocess.run([FFPROBE, "-hide_banner", str(master)], check=False)


if __name__ == "__main__":
    main()
