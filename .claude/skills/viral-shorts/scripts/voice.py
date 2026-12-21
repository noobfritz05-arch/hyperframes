#!/usr/bin/env python3
"""Channel voice for a Short: speak each line of topic.json, assemble, normalise.

usage: voice.py <project> [--only 3,7] [--seed N]
Writes <project>/assets/lines/NN.wav, assets/voice.wav, assets/lines.json.
Without --only every line is spoken; with --only just those lines are re-spoken.
"""
import json, sys, subprocess, argparse
from pathlib import Path
import numpy as np, soundfile as sf

SK = Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument("project"); ap.add_argument("--only", default=""); ap.add_argument("--seed", type=int, default=7)
a = ap.parse_args()
P = Path(a.project); A = P / "assets"; LD = A / "lines"; LD.mkdir(parents=True, exist_ok=True)
TOPIC = json.loads((P / "topic.json").read_text()); lines = TOPIC["lines"]; PAUSE = TOPIC.get("pause_after", {})
todo = [int(x) for x in a.only.split(",") if x] or list(range(len(lines)))

import torch
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(max(1, torch.get_num_threads()))
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
VO = TOPIC.get("voice", "tief")  # tief (default, deep trailer/doc narrator) or warm (the first channel voice)
ref = SK / f"assets/voice/kanalstimme_{VO}.wav"
if not ref.exists():  # the user's own story voice lives only in their private repo
    import subprocess
    subprocess.run(["bash", str(SK / "scripts/get_private_voice.sh")], check=True)
p = m.create_voice_clone_prompt(ref_audio=str(ref), ref_text=(SK / f"assets/voice/kanalstimme_{VO}.txt").read_text().strip())
for i in todo:
    torch.manual_seed(a.seed + i)
    w, sr = m.generate_voice_clone(text=lines[i], language=TOPIC.get("language", "German"), voice_clone_prompt=p)
    w = w[0]; x = np.abs(w); k = np.where(x > .02 * x.max())[0]
    sf.write(LD / f"{i:02d}.wav", w[max(0, k[0] - int(.03 * sr)): k[-1] + int(.08 * sr)], sr)
    print(f"line {i} ok", flush=True)

# assemble: short lead, gap between lines, a dramatic pause after a short question (stillness before climax)
parts, timings, t = [], [], 0.25
sr = sf.info(LD / "00.wav").samplerate
parts.append(np.zeros(int(.25 * sr)))
for i, txt in enumerate(lines):
    w, _ = sf.read(LD / f"{i:02d}.wav")
    timings.append({"i": i, "text": txt, "start": round(t, 3), "end": round(t + len(w) / sr, 3)})
    gap = 0.78 if txt.endswith("?") and len(txt.split()) <= 4 and i < len(lines) - 1 else 0.28
    gap = float(PAUSE.get(str(i), gap))  # topic "pause_after": {"7": 0.85} = stillness before a reveal
    parts += [w, np.zeros(int(gap * sr))]; t += len(w) / sr + gap
sf.write(A / "voice_raw.wav", np.concatenate(parts), sr)
json.dump(timings, open(A / "lines.json", "w"), ensure_ascii=False, indent=1)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(A / "voice_raw.wav"), "-af",
                "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000", str(A / "voice.wav")], check=True)
(A / "voice_raw.wav").unlink()
print(f"voice {t:.1f}s")
