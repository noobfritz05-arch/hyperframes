"""Beat/bar grid + drop plan for a song. Usage: analyze.py full.wav params.json key=value...
Overrides: N, seed, title, sub, outro, phases="s,e;s,e" (seconds), bpm, ph."""
import sys, json, wave, numpy as np
w = wave.open(sys.argv[1]); SR = w.getframerate()
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).mean(1) / 32768
dur = len(a) / SR
ov = dict(x.split("=", 1) for x in sys.argv[3:])
hop = SR // 100
env = np.array([np.abs(a[i:i + hop]).mean() for i in range(0, len(a) - hop, hop)])
d = np.maximum(np.diff(env), 0); d -= d.mean()
ac = np.correlate(d, d, "full")[len(d) - 1:]
lo, hi = 40, 86  # 70..150 bpm
L = np.arange(lo, hi)[ac[lo:hi].argmax()]
# refine lag with parabola
y0, y1, y2 = ac[L - 1], ac[L], ac[L + 1]
Lf = L + 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-12)
beat = float(ov.get("bpm") and 60 / float(ov["bpm"]) or Lf / 100)
P = int(round(beat * 100))
ph = float(ov["ph"]) if "ph" in ov else max(range(P), key=lambda p: d[p::P].sum()) / 100
# downbeat: of the 4 beat offsets, pick the one with most low-end onset energy
k = int(SR * 0.01)
lowb = np.convolve(a, np.ones(64) / 64, "same")
lenv = np.array([np.abs(lowb[i:i + hop]).mean() for i in range(0, len(lowb) - hop, hop)])
ld = np.maximum(np.diff(lenv), 0)
if "ph" not in ov:
    sc = [sum(ld[int((ph + (o + 4 * j) * beat) * 100)] for j in range(int(dur / beat / 4)) if int((ph + (o + 4 * j) * beat) * 100) < len(ld)) for o in range(4)]
    ph = ph + int(np.argmax(sc)) * beat
    while ph - 4 * beat > 0: ph -= 4 * beat
bar = 4 * beat
if "phases" in ov:
    phases = [[float(v) for v in p.split(",")] for p in ov["phases"].split(";")]
else:
    # pattern in bars: intro muffled 2, then open/closed runs; last run ends >= ~3 s before the end
    nb = int((dur - 0.7 - ph) / bar)
    pat = [1, -1, 1, -1, 1, -2, 4, -1, 3, -1, 3, -2, 2, -1, 3, -1, 4]  # short call/response, build, long drop
    k0 = 1
    phases, k = [], k0
    for p in pat:
        if p > 0:
            e = min(k + p, nb)
            if e - k >= 1: phases.append([ph + k * bar, ph + e * bar])
            k = e
        else:
            k += -p
        if k >= nb - 1: break
    if not phases: phases = [[ph + bar, ph + max(2, nb) * bar]]
out = {"beat": beat, "ph": ph, "phases": phases, "dur": round(dur, 3)}
if "N" in ov: out["N"] = int(ov["N"])
for key in ("title", "sub", "outro"):
    if key in ov: out[key] = ov[key]
for key in ("seed", "hue", "sat", "rate", "fade"):
    if key in ov: out[key] = float(ov[key])
json.dump(out, open(sys.argv[2], "w"))
print(f"bpm={60/beat:.1f} downbeat={ph:.2f}s dur={dur:.1f}s drops=" + " ".join(f"{s:.1f}-{e:.1f}" for s, e in phases))
