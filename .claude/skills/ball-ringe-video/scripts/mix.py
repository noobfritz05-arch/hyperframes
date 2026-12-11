"""Dimmed/remixed audio + per-frame spectrum. Usage: mix.py <workdir>"""
import sys, json, wave, numpy as np
W = sys.argv[1]; SR = 44100
def rd(p):
    w = wave.open(f"{W}/{p}"); return np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float32) / 32768
full, lp1, lp2 = rd("full.wav"), rd("lp1.wav"), rd("lp2.wav")
n = min(map(len, (full, lp1, lp2))); full, lp1, lp2 = full[:n], lp1[:n], lp2[:n]
Pm = json.load(open(f"{W}/params.json")); ph = Pm["phases"]; B = Pm["beat"]; DUR = Pm["dur"]
hits = [e["t"] for e in json.load(open(f"{W}/events.json")) if e["type"] == "hit"]
t = np.arange(n) / SR; o = np.zeros(n, np.float32)
big = [i for i, (s, e) in enumerate(ph) if e - s > 4 * B * 2.5]
for i, (s, e) in enumerate(ph):
    last = i == len(ph) - 1
    sw = B * (2 if i in big else 1)
    m = (t >= s - sw) & (t < s); o[m] = np.maximum(o[m], 0.42 * ((t[m] - (s - sw)) / sw) ** 1.6)
    m = (t >= s) & (t < (t[-1] + 1 if last else e)); o[m] = 1
    if not last:
        m = (t >= e) & (t < e + 0.09); o[m] = np.maximum(o[m], 1 - (t[m] - e) / 0.09)
for h in hits:
    m = (t >= h) & (t < h + 0.3); o[m] = np.maximum(o[m], 0.38 * np.exp(-(t[m] - h) / 0.07))
k = int(0.005 * SR); o = np.convolve(o, np.ones(k) / k, "same").astype(np.float32)
oS = o[:, None]; lo = np.clip(oS * 2, 0, 1); hi = np.clip(oS * 2 - 1, 0, 1)
y = np.where(oS < 0.5, lp1 * (1 - lo) + lp2 * lo, lp2 * (1 - hi) + full * hi) * 10 ** (-5 * (1 - oS) / 20)
rng = np.random.default_rng(4)
def add(at, sig):
    s = int(at * SR); L = min(len(sig), n - s)
    if L > 0 and s >= 0: y[s:s + L] += sig[:L, None]
for i, (s, e) in enumerate(ph):
    if i in big:  # noise riser
        L = int(B * 4 * SR); tt = np.arange(L) / L; nz = rng.standard_normal(L)
        add(s - B * 4, (0.4 * nz * (1 - tt) + np.diff(np.concatenate([[0], nz])) * tt) * tt ** 3 * 0.022)
    L = int(1.4 * SR); tt = np.arange(L) / SR  # impact
    f = 40 + 70 * np.exp(-tt / 0.06)
    add(s, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.35) * 0.5 + np.diff(np.concatenate([[0], rng.standard_normal(L)])) * np.exp(-tt / 0.3) * 0.018)
    if i < len(ph) - 1:  # downlifter
        L = int(0.5 * SR); tt = np.arange(L) / SR; f = 900 * np.exp(-tt / 0.12) + 60
        add(e, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.15) * 0.08)
y *= np.clip((DUR - t) / 0.8, 0, 1)[:, None]; y = y / np.abs(y).max() * 0.97
w = wave.open(f"{W}/mix.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
FPS = 30; NF = round(DUR * FPS); m = y.mean(1); NB = 32
edges = np.geomspace(90, 12000, NB + 1); Nf = 4096; fr = np.fft.rfftfreq(Nf, 1 / SR); win = np.hanning(Nf)
masks = [(fr >= edges[i]) & (fr < edges[i + 1]) for i in range(NB)]; rows = []
for f in range(NF):
    c = int((f + 0.5) / FPS * SR); seg = m[max(0, c - Nf // 2):c + Nf // 2]
    seg = np.pad(seg, (0, Nf - len(seg))); mag = np.abs(np.fft.rfft(seg * win))
    rows.append(20 * np.log10(np.array([mag[mk].mean() for mk in masks]) + 1e-6))
R = np.array(rows); top = np.percentile(R, 97, axis=0); V = np.clip((R - (top - 40)) / 40, 0, 1) ** 1.5
lvl = np.clip((R[:, :6].mean(1) - (top[:6].mean() - 24)) / 24, 0, 1)
oi = o[np.minimum(((np.arange(NF) + 0.5) / FPS * SR).astype(int), n - 1)]
json.dump([{"b": [round(float(x), 3) for x in V[i]], "lvl": round(float(lvl[i]), 3), "open": round(float(oi[i]), 3)} for i in range(NF)], open(f"{W}/aud.json", "w"))
