"""Dimmed audio (no extra sound effects), hard-ish cuts on the drop beats + per-frame spectrum. Usage: mix.py <workdir>
Muffled ("next room": low-pass + a little room echo) while the ball is trapped; opens smoothly while it
escapes (follows the real escape events), stays open through the last drop phase to the end."""
import sys, json, wave, numpy as np
W = sys.argv[1]; SR = 44100
def rd(p):
    w = wave.open(f"{W}/{p}"); return np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float32) / 32768
full, lp1, lp2 = rd("full.wav"), rd("lp1.wav"), rd("lp2.wav")
n = min(map(len, (full, lp1, lp2))); full, lp1, lp2 = full[:n], lp1[:n], lp2[:n]
# loudness compensation: the muffled tracks never drop below a share of the song's own level, so quiet
# passages (breaks before a chorus) stay audible instead of sounding like the music stopped
def env(x, win=0.35):
    k = int(win * SR); e = np.sqrt(np.convolve((x.mean(1)) ** 2, np.ones(k) / k, "same")); return e + 1e-5
ef = env(full)
for trk, share in ((lp1, 0.62), (lp2, 0.8)):
    g = np.clip(share * ef / env(trk), 1.0, 3.2).astype(np.float32); trk *= g[:, None]
Pm = json.load(open(f"{W}/params.json")); DUR = Pm["dur"]; ph = Pm["phases"]
ev = json.load(open(f"{W}/events.json"))
CR = 1000; m = int(n / SR * CR); target = np.zeros(m)
# open exactly while the ball drills (ride start -> end of that drop); last drop stays open to the end
starts = [e["t"] for e in ev if e["type"] == "rideStart"]
for k, st in enumerate(starts):
    end = DUR + 1 if k == len(starts) - 1 else ph[min(k, len(ph) - 1)][1]
    target[int(st * CR):int(end * CR)] = 1
o = np.zeros(m); v = 0.0
for i in range(m):
    v += (target[i] - v) * (0.3 if target[i] > v else 0.06); o[i] = v   # ~10 ms in, ~50 ms out
oS = np.interp(np.arange(n) / SR, np.arange(m) / CR, o).astype(np.float32)[:, None]
lo = np.clip(oS * 2, 0, 1); hi = np.clip(oS * 2 - 1, 0, 1)
y = np.where(oS < 0.5, lp1 * (1 - lo) + lp2 * lo, lp2 * (1 - hi) + full * hi) 
FADE = float(Pm.get("fade", 2.5)); t = np.arange(n) / SR
y *= (0.5 - 0.5 * np.cos(np.pi * np.clip((DUR - t) / FADE, 0, 1)))[:, None]   # smooth fade-out; y = y / np.abs(y).max() * 0.97
w = wave.open(f"{W}/mix.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
FPS = 30; NF = round(DUR * FPS); mono = y.mean(1); NB = 32
edges = np.geomspace(90, 12000, NB + 1); Nf = 4096; fr = np.fft.rfftfreq(Nf, 1 / SR); win = np.hanning(Nf)
masks = [(fr >= edges[i]) & (fr < edges[i + 1]) for i in range(NB)]; rows = []
for f in range(NF):
    c = int((f + 0.5) / FPS * SR); seg = mono[max(0, c - Nf // 2):c + Nf // 2]
    seg = np.pad(seg, (0, Nf - len(seg))); mag = np.abs(np.fft.rfft(seg * win))
    rows.append(20 * np.log10(np.array([mag[mk].mean() for mk in masks]) + 1e-6))
R = np.array(rows); top = np.percentile(R, 97, axis=0); V = np.clip((R - (top - 40)) / 40, 0, 1) ** 1.5
lvl = np.clip((R[:, :6].mean(1) - (top[:6].mean() - 24)) / 24, 0, 1)
oi = o[np.minimum(((np.arange(NF) + 0.5) / FPS * CR).astype(int), m - 1)]
json.dump([{"b": [round(float(x), 3) for x in V[i]], "lvl": round(float(lvl[i]), 3), "open": round(float(oi[i]), 3)} for i in range(NF)], open(f"{W}/aud.json", "w"))
