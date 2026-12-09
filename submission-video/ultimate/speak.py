"""Kokoro dialogue for the Codegeist film. Two local voices, no network."""
from __future__ import annotations

import json
import wave
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

ROOT = Path("/home/raul-mermans/Desktop/OpsTwin")
OUT = ROOT / "artifacts/ultimate/voice"
MODEL = Path("/home/raul-mermans/.cache/hyperframes/tts/models/kokoro-v1.0.onnx")
VOICES = Path("/home/raul-mermans/.cache/hyperframes/tts/voices/voices-v1.0.bin")
CAST = {
    "director": ("am_michael", 0.94),
    "analyst": ("af_bella", 0.96),
}


def write_wav(path: Path, audio: np.ndarray, rate: int) -> None:
    pcm = np.clip(audio, -1, 1)
    pcm = (pcm * 32767).astype(np.int16)
    with wave.open(str(path), "w") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(rate)
        handle.writeframes(pcm.tobytes())


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    lines = json.loads((ROOT / "submission-video/ultimate/dialogue.json").read_text())
    engine = Kokoro(str(MODEL), str(VOICES))
    manifest = []
    for line in lines:
        voice, speed = CAST[line["who"]]
        audio, rate = engine.create(line["say"], voice=voice, speed=speed, lang="en-us")
        dest = OUT / f"{line['id']}.wav"
        write_wav(dest, audio, rate)
        manifest.append({**line, "file": dest.name, "seconds": round(len(audio) / rate, 3)})
        print(line["id"], manifest[-1]["seconds"])
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2))
    print("speech", round(sum(item["seconds"] for item in manifest), 1))


if __name__ == "__main__":
    main()
