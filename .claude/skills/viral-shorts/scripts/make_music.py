#!/usr/bin/env python3
"""Channel music, made from code (free, no licence, no Content ID): a minimal doc-tension beat that follows the arc.

usage: make_music.py <project>   (needs topic.json, assets/lines.json, assets/voice.wav) -> assets/music/bed.wav
Sections: hook = pad + tick + riser | items = kick, pulse bass, ticks | re-hook pause = drone only (stillness)
| reveal..payoff = full drop with claps and 16th hats | outro = pad + pulse, fade. Ducked under the voice, -27 LUFS.
Deterministic: fixed seed, same input -> same file.
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

P = Path(sys.argv[1]); T = json.loads((P / "topic.json").read_text()); L = json.loads((P / "assets/lines.json").read_text())
SR = 48000; END = L[-1]["end"] + 1.2; N = int(END * SR); rng = np.random.default_rng(7)
ls = lambda i: L[i]["start"]
items = T["items"]; cl = next((it for it in items if it.get("climax")), items[-1])
first, reveal, payoff = ls(items[0]["line"]), ls(cl["line"]), ls(T["payoff"]["line"])
rehook = ls(T["rehook"]["line"]) + 0.5 if T.get("rehook") else reveal - 0.9
BEAT = 0.6; S16 = BEAT / 4; BAR = 4 * BEAT
CHORDS = [(55.0, (220.0, 261.63, 329.63)), (43.65, (174.61, 220.0, 261.63)), (36.71, (146.83, 174.61, 220.0)), (41.2, (164.81, 207.65, 246.94))]
out = np.zeros(N)


def add(t0, sig, g=1.0):
    i = int(t0 * SR)
    if 0 <= i < N:
        n = min(len(sig), N - i); out[i:i + n] += g * sig[:n]


def env(d, dec):
    t = np.arange(int(d * SR)) / SR
    return t, np.exp(-t / dec)


def kick():
    t, e = env(0.45, 0.11); f = 45 + 75 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * e


def noise(d, dec, hp=1):
    _, e = env(d, dec); x = rng.standard_normal(len(e))
    for _ in range(hp):
        x = np.diff(x, prepend=0)
    return x * e / (2 ** hp)


def bass(f, d=0.28):
    t, e = env(d, 0.12)
    return sum(np.sin(2 * np.pi * f * h * t) / h for h in (1, 2, 3, 4)) * e * np.minimum(1, t / 0.005)


def pad(fs, d):
    t = np.arange(int(d * SR)) / SR; a = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.4)
    return sum(np.sin(2 * np.pi * f * k * t) for f in fs for k in (0.997, 1.003)) * a / 6


def section(t):
    if t < first: return "hook"
    if rehook <= t < reveal: return "still"
    if reveal <= t < payoff: return "drop"
    if t >= payoff: return "outro"
    return "items"


bar = 0; t = 0.0
while t < END:
    root, tones = CHORDS[bar % 4]
    sec = section(t)
    if sec != "still":
        add(t, pad(tones, BAR), 0.10 if sec != "drop" else 0.13)
    else:
        add(t, pad((root * 2, root * 3), BAR), 0.12)  # bare drone in the pause
    for s in range(16):
        ts = t + s * S16; sc = section(ts)
        if sc in ("still",): continue
        if sc != "hook" and s in (0, 10) or (sc == "drop" and s == 7): add(ts, kick(), 0.9)
        if sc == "drop" and s in (4, 12): add(ts, noise(0.2, 0.06, 1), 0.35)            # clap
        if (s % 2 == 0) or sc == "drop": add(ts, noise(0.05, 0.012, 2), 0.18 if s % 4 == 2 else 0.09)  # ticks / hats
        if sc in ("items", "drop", "outro") and s % 2 == 0: add(ts, bass(root * (2 if sc == "drop" else 1)), 0.32)
    t += BAR; bar += 1
for t0, d in ((first - 2.0, 2.0), (reveal - 1.5, 1.5)):  # noise risers into the first item and the reveal
    x = noise(d, 99, 2); add(t0, x * np.linspace(0, 1, len(x)) ** 2, 0.5)
add(reveal, kick(), 1.2); add(reveal, noise(1.2, 0.4, 1), 0.3)  # impact on the reveal

# duck under the voice
with wave.open(str(P / "assets/voice.wav")) as w:
    v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float).reshape(-1, w.getnchannels()).mean(1)
    vr = w.getframerate()
v = np.interp(np.arange(N) / SR, np.arange(len(v)) / vr, np.abs(v), right=0)
k = int(0.08 * SR); e = np.convolve(v, np.ones(k) / k, "same"); e = np.minimum(1, e / (np.percentile(e[e > 0], 90) + 1e-9)) if (e > 0).any() else e
out *= 1 - 0.5 * e
fade = np.ones(N); nf = int(1.5 * SR); fade[-nf:] = np.linspace(1, 0, nf); out *= fade
out = np.tanh(out * 1.5) / 1.5; out /= np.abs(out).max() + 1e-9
(P / "assets/music").mkdir(parents=True, exist_ok=True); raw = P / "assets/music/raw.wav"
with wave.open(str(raw), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 30000).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-27:TP=-3:LRA=11", "-ar", "48000",
                str(P / "assets/music/bed.wav")], check=True)
raw.unlink(); print(f"music {END:.1f}s hook<{first:.1f} still {rehook:.1f}-{reveal:.1f} drop {reveal:.1f}-{payoff:.1f}")
