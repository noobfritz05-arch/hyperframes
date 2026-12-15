#!/usr/bin/env python3
"""Build a 3D POV horror Short ("Um 3:07 klopft es an deiner Tür") from topic.json + voice timings.

usage: build_horror.py <project_dir>
needs: topic.json (template horror3d, beats, message, cta), assets/lines.json, assets/voice.wav
writes: index.html, compositions/scene.html (HUD), compositions/captions.html, assets/sfx/*, assets/music/drone.wav, upload.json
Arc (see references/patterns.md "Horror POV"): sound-first hook (3 knocks before the first word), everyday setting,
twist via the phone, silence + heartbeat, slow climax (handle turns, door opens a gap, eyes), yes/no CTA, last frame =
frame 0 so it loops into the knocks again. Suspense only: no weapons, no blood (advertiser-friendly).
"""
import json, sys, html, re, shutil, wave
from pathlib import Path
import numpy as np

SK = Path(__file__).resolve().parent.parent
S = SK / "scripts"
P = Path(sys.argv[1])
T = json.loads((P / "topic.json").read_text())
L0 = json.loads((P / "assets/lines.json").read_text())
O = 1.45  # voice offset: the video opens with three knocks
L = [dict(x, start=x["start"] + O, end=x["end"] + O) for x in L0]
END = round(L[-1]["end"] + 1.5, 2)
LOOP = round(END - 0.6, 2)
W, H = 1080, 1920
esc = html.escape
acc = T.get("accent", "#FF3B30")
b = {k: L[v]["start"] for k, v in T["beats"].items()}
KN = [0.15, 0.62, 1.09]
STING = L[T["beats"]["climax"]]["end"] - 0.05
D = {"b": b, "knocks": KN, "sting": STING, "loop": LOOP, "end": END, "clock": T.get("clock", "3:07")}

# ---------- HUD: tease chip, phone notification, CTA, flash, fiction label ----------
m = T["message"]
scene = f"""<template>
<style>
#scene{{position:absolute;inset:0;font-family:Inter,sans-serif;color:#fff;overflow:hidden}}
#vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,#0000 45%,#000c 100%)}}
#tease{{position:absolute;left:0;right:0;top:330px;text-align:center;font:700 120px/1 Oswald,sans-serif;color:{acc};letter-spacing:6px;text-shadow:0 0 40px #ff000088}}
#tease small{{display:block;font:800 34px/1.4 Inter,sans-serif;color:#fff;letter-spacing:4px}}
#phone{{position:absolute;left:170px;right:220px;top:470px;height:250px;background:#1d1f26ee;border-radius:36px;padding:34px 40px;box-shadow:0 20px 60px #000a;opacity:0}}
#phone .app{{font:600 30px/1 Inter,sans-serif;color:#9aa0ad;display:flex;justify-content:space-between}}
#phone .from{{font:800 44px/1.3 Inter,sans-serif;margin-top:20px}}
#phone .txt{{font:500 36px/1.3 Inter,sans-serif;color:#e6e6e6;margin-top:4px}}
#cta{{position:absolute;left:70px;right:70px;top:420px;text-align:center;opacity:0}}
#cta .big{{font:700 96px/1.05 Oswald,sans-serif;color:#fff;text-shadow:0 6px 0 #000}}
#cta .small{{margin-top:22px;display:inline-block;background:{acc};color:#fff;font:800 38px/1 Inter,sans-serif;padding:16px 28px;border-radius:16px}}
#fic{{position:absolute;right:210px;top:1200px;font:600 28px/1 Inter,sans-serif;color:#ffffff66}}
#flash{{position:absolute;inset:0;background:{acc};opacity:0;mix-blend-mode:screen}}
</style>
<div id="scene" data-composition-id="scene" data-width="{W}" data-height="{H}">
  <div id="vig"></div>
  <div id="tease" data-layout-allow-overlap>{esc(T["title"])}<small>NICHT AUFMACHEN</small></div>
  <div id="phone" data-layout-allow-overlap><div class="app"><span>NACHRICHTEN</span><span>{esc(T.get("clock","3:07"))}</span></div><div class="from">{esc(m["from"])} ❤️</div><div class="txt">{esc(m["text"])}</div></div>
  <div id="cta" data-layout-allow-overlap><div class="big">{esc(T["cta"]["big"])}</div><div class="small">{esc(T["cta"]["small"])}</div></div>
  <div id="fic">Fiktive Geschichte</div>
  <div id="flash"></div>
</div>
<script>
{{
const D = {json.dumps(D)};
const tl = gsap.timeline({{paused:true}});
D.knocks.forEach(k => tl.fromTo("#tease",{{scale:1.08}},{{scale:1,duration:0.2,ease:"power4.out",immediateRender:false}},k));
tl.to("#tease",{{opacity:0,y:-40,duration:0.3,ease:"power4.in"}},D.b.feet-0.3);
tl.fromTo("#phone",{{y:500,opacity:1}},{{y:0,opacity:1,duration:0.45,ease:"power4.out",immediateRender:false}},D.b.phone);
tl.to("#phone",{{x:[0,-8,8,-8,8,0],duration:0.4}},D.b.phone+0.45);
tl.to("#phone",{{y:1500,duration:0.35,ease:"power4.in"}},D.b.silence-0.1);
tl.set("#phone",{{opacity:0}},D.b.silence+0.3);
tl.fromTo("#flash",{{opacity:0.75}},{{opacity:0,duration:0.6,ease:"power2.out",immediateRender:false}},D.sting);
tl.fromTo("#cta",{{y:120,opacity:0}},{{y:0,opacity:1,duration:0.45,ease:"power4.out",immediateRender:false}},D.b.cta);
tl.to("#cta",{{opacity:0,duration:0.25,ease:"power2.in"}},D.loop-0.25);
tl.fromTo("#tease",{{y:0,opacity:0}},{{y:0,opacity:1,duration:0.2,immediateRender:false}},D.loop);
window.__timelines["scene"] = tl;
}}
</script>
</template>
"""

# ---------- captions: 1-2 words, key words in the accent colour ----------
groups = []
for ln in L:
    chunks, cur = [], []
    for w in ln["text"].split():
        cur.append(w)
        if len(cur) == 2 or re.search(r"[.:?!,]$", w):
            chunks.append(cur); cur = []
    if cur:
        chunks.append(cur)
    total = sum(len(" ".join(c)) for c in chunks); t = ln["start"]; span = ln["end"] - ln["start"]
    for c in chunks:
        d = span * len(" ".join(c)) / total
        groups.append({"text": " ".join(c), "start": round(t, 3), "end": round(t + d, 3)}); t += d
KEY = {w.lower() for w in T.get("highlight", [])}
cap = lambda text: " ".join(f'<span class="hl">{esc(w)}</span>' if re.sub(r"[^\w-]", "", w.lower()) in KEY else esc(w) for w in text.split())
fit = lambda t: f' style="font-size:{int(72 * 18 / len(t))}px"' if len(t) > 18 else ""
captions = f"""<template>
<style>
#captions{{position:absolute;inset:0}}
#captions .cg{{position:absolute;left:60px;right:200px;top:1080px;text-align:center;font:700 72px/1.1 Oswald,sans-serif;color:#fff;text-transform:uppercase;opacity:0;white-space:nowrap;-webkit-text-stroke:10px #000;paint-order:stroke fill}}
#captions .hl{{color:{acc}}}
</style>
<div id="captions" data-composition-id="captions" data-width="{W}" data-height="{H}">{"".join(f'<div class="cg" id="cg{i}"{fit(g["text"])}>{cap(g["text"])}</div>' for i, g in enumerate(groups))}</div>
<script>
{{
const G = {json.dumps(groups)};
const tl = gsap.timeline({{paused:true}});
G.forEach((g,i)=>{{
  const el = "#cg"+i;
  tl.fromTo(el,{{opacity:0,scale:0.85}},{{opacity:1,scale:1,duration:0.12,ease:"power2.out"}},g.start);
  tl.to(el,{{opacity:0,duration:0.08,ease:"power2.in"}},Math.max(g.start+0.14,g.end-0.08));
  tl.set(el,{{opacity:0,visibility:"hidden"}},g.end);
}});
window.__timelines["captions"] = tl;
}}
</script>
</template>
"""

# ---------- code-made sounds: knock, phone buzz, handle creak, drone bed ----------
SR = 48000
def save(name, x, folder="sfx"):
    (P / f"assets/{folder}").mkdir(parents=True, exist_ok=True)
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    with wave.open(str(P / f"assets/{folder}/{name}.wav"), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32000).astype(np.int16).tobytes())
    return len(x) / SR
rng = np.random.default_rng(3)
def lp(x, a):  # one-pole low-pass
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x):
        s += a * (v - s); y[i] = s
    return y
t = np.arange(int(0.35 * SR)) / SR
knock = (np.sin(2 * np.pi * 95 * t) * np.exp(-t * 28) + 0.6 * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 45)
         + lp(rng.standard_normal(len(t)), 0.15) * np.exp(-t * 60) * 1.5)
dur = {"knock": save("knock", np.tanh(knock * 1.6))}
t = np.arange(int(1.1 * SR)) / SR
gate = ((t % 0.55) < 0.38).astype(float)
dur["buzz"] = save("buzz", (np.sign(np.sin(2 * np.pi * 150 * t)) * 0.4 + np.sin(2 * np.pi * 300 * t) * 0.3) * gate * lp(gate, 0.01))
t = np.arange(int(2.0 * SR)) / SR
f = 260 + 120 * np.sin(t * 2.3) + 60 * t
cr = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * t)))
dur["creak"] = save("creak", lp(cr * (rng.random(len(t)) > 0.3), 0.3) * np.minimum(1, t / 0.2) * np.minimum(1, (2 - t) / 0.4))
# drone: low detuned pair + wind noise; gone in the silence, swells into the climax, quiet under the CTA
t = np.arange(int(END * SR)) / SR
dr = (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 58.3 * t) * 0.8 + np.sin(2 * np.pi * 110.7 * t) * 0.3
      + lp(rng.standard_normal(len(t)), 0.02) * 6 * (0.6 + 0.4 * np.sin(t * 0.7)))
hi = np.sin(2 * np.pi * 932 * t) * 0.08 + np.sin(2 * np.pi * 988 * t) * 0.08  # dissonant high pair for the climax
env = np.interp(t, [0, 1.4, b["silence"] - 0.2, b["silence"] + 0.3, b["climax"], STING, STING + 0.4, b["cta"] + 0.5, LOOP, END],
                [0.5, 0.7, 0.9, 0.0, 0.25, 1.0, 0.5, 0.45, 0.6, 0.5])
henv = np.interp(t, [0, b["climax"], STING, STING + 0.3, END], [0, 0, 1, 0, 0])
save("drone", (dr * env + hi * henv * 6) * 0.5, "music")
(P / "assets/sfx").mkdir(parents=True, exist_ok=True)
for name in ("heartbeat", "stinger", "whoosh1", "whoosh2"):
    if (SK / f"assets/sfx/{name}.wav").exists():
        shutil.copy(SK / f"assets/sfx/{name}.wav", P / f"assets/sfx/{name}.wav")
def secs(name):
    with wave.open(str(P / f"assets/sfx/{name}.wav")) as w:
        return w.getnframes() / w.getframerate()
sfx = [("knock", k, 1.0) for k in KN]
sfx += [("buzz", b["phone"] - 0.15, 0.7), ("heartbeat", L[T["beats"]["silence"]]["end"] - 0.05, 0.9),
        ("creak", b["climax"] + 0.1, 0.55), ("stinger", STING, 0.85), ("whoosh2", b["cta"] - 0.12, 0.4), ("whoosh1", b["stand"], 0.25)]
sfx = [x for x in sfx if (P / f"assets/sfx/{x[0]}.wav").exists()]
audio = "".join(f'<audio id="sfx{n}" src="assets/sfx/{f}.wav" data-start="{t0:.2f}" data-duration="{secs(f):.2f}" data-track-index="{3 + n % 2}" data-volume="{v}"></audio>'
                for n, (f, t0, v) in enumerate(sfx))
audio += f'<audio id="music" src="assets/music/drone.wav" data-start="0" data-duration="{END}" data-track-index="5" data-volume="0.22"></audio>'

three = (S / "horror3d.js").read_text().replace("__H__", json.dumps(D))
index = f"""<!doctype html>
<html lang="de">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width={W}, height={H}" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.181.2/build/three.module.js"}}}}</script>
<script>window.__hf=window.__hf||{{}};window.__hf.buildReady=window.__hf.buildReady||{{}};window.__hf.buildReady.horror3d=new Promise(r=>{{window.__horrorReady=r}});</script>
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:{W}px;height:{H}px;overflow:hidden;background:#000}}
#root{{position:relative;width:100%;height:100%;background:#000}}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="{W}" data-height="{H}">
  <canvas id="three" width="{W}" height="{H}" style="position:absolute;left:0;top:0;width:{W}px;height:{H}px"></canvas>
  <div id="scene" data-composition-id="scene" data-composition-src="compositions/scene.html" data-start="0" data-duration="{END}" data-track-index="0" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>
  <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{END}" data-track-index="1" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index:5"></div>
  <audio id="voice" src="assets/voice.wav" data-start="{O}" data-track-index="2" data-volume="1"></audio>
  {audio}
</div>
<script>
window.__timelines["main"] = gsap.timeline({{ paused: true }});
</script>
<script type="module">
{three}
</script>
</body>
</html>
"""
(P / "compositions").mkdir(exist_ok=True)
(P / "compositions/scene.html").write_text(scene)
(P / "compositions/captions.html").write_text(captions)
(P / "index.html").write_text(index)
yt = T.get("yt", {})
desc = (yt.get("description", T["lines"][0]) + "\n\nFiktive Geschichte. Musik & Sounds: eigene Produktion.\n\n"
        + " ".join("#" + h for h in yt.get("hashtags", ["shorts"])))
(P / "upload.json").write_text(json.dumps({"title": yt.get("title", T["lines"][0])[:100], "description": desc[:4900],
    "tags": yt.get("tags", []), "made_for_kids": False, "category_id": yt.get("category_id", "24")}, ensure_ascii=False, indent=1))
print("horror3d", END, "s,", len(groups), "captions,", len(sfx), "sfx")
