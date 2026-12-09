"""Live product film: hosted Jira stills, Ken Burns, two-voice dialogue.

Writes gitignored artifacts/ce4-live-dialogue.mp4. Numbers are hosted 3.17.0 results.
"""
from __future__ import annotations

import ctypes
import subprocess
import wave
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "artifacts" / "ce4-live"
HOSTED = ROOT / "evidence" / "ce4" / "hosted"
OUT.mkdir(parents=True, exist_ok=True)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

# Hosted OPS results, development 3.17.0 — congested 80×8 and synthetic 20×5.
DIALOGUE = [
    ("maya", "What if A I isn't the answer?", "What if AI isn't the answer?", "H01-opening.png"),
    (
        "alex",
        "We're drowning. Eight hundred tickets a month. Just buy the triage bot.",
        "We're drowning. 800 tickets a month. Just buy the triage bot.",
        "H01-opening.png",
    ),
    (
        "maya",
        "Slow down. Ops Twin lives inside Jeerah. It models the work. It does not touch live tickets.",
        "Slow down. OpsTwin lives inside Jira. It models the work. It does not touch live tickets.",
        "H01-opening.png",
    ),
    (
        "maya",
        "You pick the question. Then you bring evidence: Jeerah, a mapped C S V, a manual model, or a demo.",
        "You pick the question. Then you bring evidence: Jira, CSV, a manual model, or a demo.",
        "live-01-question.png",
    ),
    (
        "alex",
        "Fine. Manual. One person on intake, one on resolution. Twelve minutes in. Forty minutes out. Ninety percent need a specialist.",
        "Fine. Manual. 1 on intake, 1 on resolution. 12 min in. 40 min out. 90% need a specialist.",
        "H03-manual-constructed.png",
    ),
    (
        "maya",
        "Those are your assumptions. Exploratory. Not a forecast of a real team.",
        "Those are your assumptions. Exploratory. Not a forecast of a real team.",
        "H03-manual-constructed.png",
    ),
    (
        "alex",
        "Run it. Current versus extra staff, A I triage, and hybrid. Same demand. Eight paired replications.",
        "Run it. Current vs extra staff, AI triage, and hybrid. Same demand. Eight paired replications.",
        "H05-lab-run.png",
    ),
    (
        "maya",
        "Here's the live result. Today: twelve point two hours.",
        "Here's the live result. Today: 12.2 hours.",
        "H07-congested-intelligence.png",
    ),
    (
        "maya",
        "Add a person at each stage: one hundred thirty-eight minutes. Hybrid: three hundred two.",
        "Add a person at each stage: 138.4 min. Hybrid: 302.3 min.",
        "H07-congested-intelligence.png",
    ),
    ("alex", "And the bot?", "And the bot?", "H07-congested-intelligence.png"),
    (
        "maya",
        "Ten point seven hours. The interval crosses no change. Inconclusive.",
        "10.7 hours. The interval crosses no change. Inconclusive.",
        "H07-congested-intelligence.png",
    ),
    (
        "alex",
        "So faster triage just feeds the specialist queue.",
        "So faster triage just feeds the specialist queue.",
        "H07-congested-intelligence.png",
    ),
    (
        "maya",
        "Resolution sits at ninety-nine percent utilization. The bottleneck is not the first click.",
        "Resolution sits at 99% utilization. The bottleneck is not the first click.",
        "H07-congested-intelligence.png",
    ),
    ("alex", "Then hire.", "Then hire.", "H07-intelligence.png"),
    (
        "maya",
        "Not always. Spare-capacity model: seventeen point six minutes either way. Extra people didn't move the wait.",
        "Not always. Spare-capacity: 17.6 min either way. Extra people didn't move the wait.",
        "H07-intelligence.png",
    ),
    (
        "maya",
        "Evidence can change the model. Confirmed recorded work, same arrivals: about twenty-two minutes versus over two hours.",
        "Evidence can change the model. Confirmed recorded work, same arrivals: ~21.5 min vs hours.",
        "H08-csv-fast-intelligence.png",
    ),
    ("alex", "And the money?", "And the money?", "H09-verdict.png"),
    (
        "maya",
        "Speed is not cash. Under a fixed workload, R O I is withheld. Released capacity is not automatically money.",
        "Speed is not cash. Fixed workload: ROI withheld. Released capacity is not automatically money.",
        "H09-verdict.png",
    ),
    ("alex", "So we don't buy the bot today.", "So we don't buy the bot today.", "H10-decision.png"),
    (
        "maya",
        "You decide. Bounded pilot. Export the record. Ops Twin does not choose for you.",
        "You decide. Bounded pilot. Export the record. OpsTwin does not choose for you.",
        "H10-decision.png",
    ),
    (
        "maya",
        "Your operation. Your evidence. Your decision. Simulate before you automate.",
        "Your operation. Your evidence. Your decision. Simulate before you automate.",
        "H10-decision.png",
    ),
]

SPEAKER = {
    "maya": {"voice": b"en-us+f3", "pitch": 62, "rate": 128, "chip": "#255a51", "name": "MAYA  ·  analyst"},
    "alex": {"voice": b"en-us+m3", "pitch": 36, "rate": 122, "chip": "#2869a4", "name": "ALEX  ·  operations"},
}


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def cover_frame(path: Path, zoom: float = 1.04, bias_y: float = 0.18) -> Image.Image:
    shot = Image.open(path).convert("RGB")
    shot = ImageEnhance.Contrast(shot).enhance(1.06)
    shot = ImageEnhance.Color(shot).enhance(1.04)
    target_w, target_h = 1920, 1080
    scale = max(target_w / shot.width, target_h / shot.height) * zoom
    resized = shot.resize((int(shot.width * scale), int(shot.height * scale)), Image.Resampling.LANCZOS)
    x = (resized.width - target_w) // 2
    y = int((resized.height - target_h) * bias_y)
    y = max(0, min(y, resized.height - target_h))
    return resized.crop((x, y, x + target_w, y + target_h))


def wrap(draw: ImageDraw.ImageDraw, text: str, size: int, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    face = font(BOLD, size)
    for word in words:
        trial = f"{current} {word}".strip()
        if draw.textlength(trial, font=face) <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines[:2]


def compose(shot: Path, speaker: str, caption: str, index: int) -> Path:
    image = cover_frame(shot, zoom=1.02 + (index % 4) * 0.012, bias_y=0.05)
    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for i in range(120):
        alpha = int(220 * (i / 120))
        draw.line((0, 960 + i, 1920, 960 + i), fill=(14, 22, 20, alpha))
    spec = SPEAKER[speaker]
    draw.rounded_rectangle((48, 976, 400, 1016), radius=7, fill=spec["chip"])
    draw.text((64, 982), spec["name"], font=font(BOLD, 16), fill="white")
    lines = wrap(draw, caption, 26, 1800)
    y = 1024
    for line in lines:
        draw.text((48, y), line, font=font(BOLD, 26), fill="#f4f3ee")
        y += 32
    if "H07-congested" in shot.name:
        chips = [("Today  12.2 h", "#255a51"), ("Staff  138.4 min", "#2869a4"), ("AI  10.7 h  inconclusive", "#7658a2"), ("Hybrid  302.3 min", "#c36a32")]
        x = 48
        for label, color in chips:
            w = 16 + int(draw.textlength(label, font=font(BOLD, 15)))
            draw.rounded_rectangle((x, 24, x + w, 60), radius=6, fill=color)
            draw.text((x + 8, 32), label, font=font(BOLD, 15), fill="white")
            x += w + 10
    composed = Image.alpha_composite(image.convert("RGBA"), overlay).convert("RGB")
    composed = composed.filter(ImageFilter.UnsharpMask(radius=1.1, percent=50, threshold=2))
    dest = OUT / f"line-{index:02d}.png"
    composed.save(dest, quality=95)
    return dest


def synth(dialogue: list[tuple[str, str, str, str]]) -> tuple[list[float], Path]:
    lib = ctypes.cdll.LoadLibrary("libespeak-ng.so.1")
    lib.espeak_Initialize.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_char_p, ctypes.c_int]
    rate_hz = lib.espeak_Initialize(1, 0, None, 0)
    lib.espeak_SetVoiceByName.argtypes = [ctypes.c_char_p]
    lib.espeak_SetVoiceByName.restype = ctypes.c_int
    lib.espeak_SetParameter.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int]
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
    durations: list[float] = []
    wav_path = OUT / "dialogue.wav"
    with wave.open(str(wav_path), "w") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(rate_hz)
        for speaker, spoken, _caption, _shot in dialogue:
            spec = SPEAKER[speaker]
            lib.espeak_SetVoiceByName(spec["voice"])
            lib.espeak_SetParameter(1, spec["rate"], 0)
            lib.espeak_SetParameter(3, spec["pitch"], 0)
            before = len(chunks)
            payload = spoken.encode("utf-8")
            lib.espeak_Synth(payload, len(payload) + 1, 0, 1, 0, 0x1000 | 0x800, None, None)
            lib.espeak_Synchronize()
            piece = b"".join(chunks[before:])
            pause = b"\x00\x00" * int(rate_hz * 0.22)
            handle.writeframes(piece + pause)
            durations.append(len(piece) / (2 * rate_hz) + 0.22)
    return durations, wav_path


def srt_time(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, milli = divmod(rem, 1000)
    return f"{h:02}:{m:02}:{s:02},{milli:03}"


def main() -> None:
    durations, wav_path = synth(DIALOGUE)
    srt = []
    concat = OUT / "concat.txt"
    cursor = 0.0
    with concat.open("w") as file:
        for i, (speaker, _spoken, caption, shot_name) in enumerate(DIALOGUE):
            shot = HOSTED / shot_name
            if not shot.exists():
                shot = HOSTED / "H01-opening.png"
            still = compose(shot, speaker, caption, i)
            dur = max(durations[i], 1.4)
            frames = max(int(dur * 30), 30)
            clip = OUT / f"clip-{i:02d}.mp4"
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-loglevel",
                    "error",
                    "-loop",
                    "1",
                    "-i",
                    str(still),
                    "-vf",
                    f"scale=8000:-1,zoompan=z='min(zoom+0.00055,1.10)':d={frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1920x1080:fps=30,format=yuv420p",
                    "-t",
                    f"{dur:.3f}",
                    "-c:v",
                    "libx264",
                    "-crf",
                    "17",
                    str(clip),
                ],
                check=True,
            )
            file.write(f"file '{clip.name}'\n")
            srt.append(f"{i+1}\n{srt_time(cursor)} --> {srt_time(cursor + dur)}\n{caption}\n")
            cursor += dur
    (OUT / "captions.srt").write_text("\n".join(srt), encoding="utf-8")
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
            "-c:v",
            "libx264",
            "-crf",
            "17",
            "-pix_fmt",
            "yuv420p",
            str(silent),
        ],
        check=True,
        cwd=OUT,
    )
    master = ROOT / "artifacts" / "ce4-live-dialogue.mp4"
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
            "-c:v",
            "libx264",
            "-crf",
            "17",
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
    print(master, "seconds", round(cursor, 3))


if __name__ == "__main__":
    main()
