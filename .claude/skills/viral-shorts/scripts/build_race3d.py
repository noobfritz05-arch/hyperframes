#!/usr/bin/env python3
"""3D version of the Short (topic "template": "race3d"): a three.js drag race, 0-100 km/h, with drivers and a crowd.

usage: build_race3d.py <project_dir>   (runs build.py first for captions, sounds, music, upload.json, then
replaces the scene with a 3D canvas + HUD). Items: value = seconds 0-100 km/h, color, shape hatch|sedan|coupe,
covered: true on the climax car (hidden under a "?" tarp until the reveal), stamp on the fake winner.
Arc as in build.py: hook (tarp + tease) -> one car per line -> fake winner -> re-hook -> tarp flies off -> race
(starts on the climax countLine) -> payoff -> either/or CTA -> last frame = frame 0 (loop).
Camera and cars are pure functions of time (hf-seek), so frames render in any order.
"""
import html, json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

S = Path(__file__).resolve().parent
P = Path(sys.argv[1])
print(subprocess.run([sys.executable, str(S / "build.py"), str(P)], check=True, capture_output=True, text=True).stdout.strip())
T = json.loads((P / "topic.json").read_text()); L = json.loads((P / "assets/lines.json").read_text())
END = round(L[-1]["end"] + 1.2, 2); esc = html.escape; ls = lambda i: L[i]["start"]
items = T["items"]; C = next(k for k, it in enumerate(items) if it.get("climax"))
fmt = lambda v: f"{v:.1f}".replace(".", ",")
appear = [ls(it["line"]) for it in items]; count = [ls(it.get("countLine", it["line"])) + 0.35 for it in items]
race, rehook = count[C] - 0.35, ls(T["rehook"]["line"]); payoff, cta = ls(T["payoff"]["line"]), ls(T["cta"]["line"])
loop = round(END - 0.55, 2); acc = T.get("accent", "#FFD21F")
X = [(-1.5 * (len(items) - 1)) + 3 * k for k in range(len(items))]
shots = [[0, "hook", 0]] + [[appear[k], "car", k] for k in range(len(items)) if k != C] + \
        [[rehook, "cover", C], [appear[C], "cover", C], [race, "race", C], [payoff, "payoff", C], [cta, "cta", 0], [loop, "hook", 0]]
R = {"X": X, "cars": [{"T": it["value"], "color": it["color"], "shape": it.get("shape", "sedan"), "covered": bool(it.get("covered")),
                       "name": it.get("short", it["name"])} for it in items],
     "shots": shots, "race": race, "reveal": appear[C], "loop": loop, "C": C}

# ---------- HUD (GSAP) ----------
rows = "".join(f'<div class="rw" id="rw{k}"><b>{esc(it.get("short", it["name"]))}</b><span class="tk"><i id="rf{k}"></i></span><em id="rv{k}">0 km/h</em></div>'
               for k, it in enumerate(items))
H = {"items": [{"name": it["name"], "note": it["note"], "v": it["value"], "stamp": bool(it.get("stamp"))} for it in items],
     "appear": appear, "count": count, "C": C, "race": race, "rehook": rehook, "payoff": payoff, "cta": cta, "loop": loop, "first": appear[0]}
stamp = next((it["stamp"] for it in items if it.get("stamp")), "")
scene = f"""<template>
<style>
#scene{{position:absolute;inset:0;font-family:Inter,sans-serif;color:#fff;overflow:hidden}}
#hdr{{position:absolute;left:60px;width:820px;top:300px;height:96px;background:{acc};border-radius:18px;display:flex;align-items:center;justify-content:center;color:#0E0F12;font:700 56px/1 Oswald,sans-serif;white-space:nowrap;box-shadow:0 10px 0 #0006}}
#tease{{position:absolute;left:160px;width:620px;top:418px;height:64px;background:#FF3B30;border-radius:14px;display:flex;align-items:center;justify-content:center;font:800 38px/1 Inter,sans-serif;letter-spacing:1px;white-space:nowrap}}
#info{{position:absolute;left:60px;width:820px;top:500px;height:290px;background:#0E0F12d9;border-radius:24px;box-shadow:0 0 0 5px {acc};text-align:center}}
#nm{{margin-top:22px;font:700 54px/1.05 Oswald,sans-serif;white-space:nowrap}}
#note{{display:inline-block;margin-top:8px;font:800 26px Inter,sans-serif;color:#0E0F12;background:{acc};padding:4px 14px;border-radius:9px}}
#val{{margin-top:10px;font:700 118px/1 Oswald,sans-serif;color:{acc};font-variant-numeric:tabular-nums;text-shadow:0 5px 0 #0008}}
#stamp{{position:absolute;right:28px;top:20px;font:700 54px/1 Oswald,sans-serif;color:#FF3B30;border:6px solid #FF3B30;border-radius:12px;padding:4px 14px;transform:rotate(-9deg);background:#0E0F12;opacity:0}}
#race{{position:absolute;left:60px;width:820px;top:430px;padding:22px 26px;background:#0E0F12d9;border-radius:24px;box-shadow:0 0 0 5px {acc};opacity:0}}
#scene .rw{{display:grid;grid-template-columns:170px 1fr 190px;gap:14px;align-items:center;height:62px}}
#scene .rw b{{font:700 40px Oswald,sans-serif;white-space:nowrap}}
#scene .tk{{height:28px;background:#ffffff1f;border-radius:8px;overflow:hidden}}
#scene .tk i{{display:block;height:100%;background:{acc};transform-origin:left;transform:scaleX(0)}}
#scene .rw em{{font:800 34px Inter,sans-serif;font-style:normal;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}}
#pay,#cta{{position:absolute;left:60px;width:820px;top:430px;height:330px;background:#0E0F12e6;border-radius:24px;box-shadow:0 0 0 5px {acc};display:flex;flex-direction:column;justify-content:center;text-align:center;opacity:0}}
#pay .big{{font:700 150px/1 Oswald,sans-serif;color:{acc}}}
#cta .big{{font:700 70px/1.05 Oswald,sans-serif;padding:0 30px}}
#pay .small,#cta .small{{font:800 40px/1.2 Inter,sans-serif;margin-top:16px}}
#cta .small{{color:{acc}}}
#src{{position:absolute;left:60px;width:820px;top:1214px;text-align:center;font:600 24px Inter,sans-serif;color:#fff;text-shadow:0 2px 6px #000;white-space:nowrap}}
#flash{{position:absolute;inset:0;background:#fff;opacity:0}}
</style>
<div id="scene" data-composition-id="scene" data-width="1080" data-height="1920">
  <div id="hdr">{esc(T["title"])}</div>
  <div id="info" data-layout-allow-overflow><div id="nm">???</div><div id="note">{esc(T["unit"])}</div><div id="val">?</div><div id="stamp" data-layout-allow-overlap>{esc(stamp)}</div></div>
  <div id="tease" data-layout-allow-overlap>{esc(T["hook"]["tease"])}</div>
  <div id="race">{rows}</div>
  <div id="pay"><div class="big">{esc(T["payoff"]["big"])}</div><div class="small">{esc(T["payoff"]["small"])}</div></div>
  <div id="cta"><div class="big">{esc(T["cta"]["big"])}</div><div class="small">{esc(T["cta"]["small"])}</div></div>
  <div id="src">{esc(T["source"])}</div>
  <div id="flash"></div>
</div>
<script>
{{
const H = {json.dumps(H, ensure_ascii=False)};
const tl = gsap.timeline({{paused:true}});
const $ = q => document.querySelector(q), nm = $("#nm"), note = $("#note"), val = $("#val");
const f1 = v => v.toFixed(1).replace(".", ",") + " s";
const out = t => tl.to("#info",{{x:-900,rotationY:35,duration:0.3,ease:"power4.in"}},t-0.3);
const inn = (t,n,no,v,red) => {{ tl.set(nm,{{textContent:n}},t); tl.set(note,{{textContent:no}},t); tl.set(val,{{textContent:v,color:red?"#FF3B30":"{acc}"}},t);
  tl.fromTo("#info",{{x:900,rotationY:-35}},{{x:0,rotationY:0,duration:0.42,ease:"power4.out",immediateRender:false}},t); }};
const flash = t => tl.fromTo("#flash",{{opacity:0.8}},{{opacity:0,duration:0.35,ease:"power2.out",immediateRender:false}},t);
tl.fromTo("#hdr",{{scale:1.12}},{{scale:1,duration:0.5,ease:"power4.out"}},0);
tl.fromTo("#tease",{{scale:1.6,opacity:0}},{{scale:1,opacity:1,duration:0.35,ease:"power4.out"}},0.25);
tl.to("#tease",{{opacity:0,duration:0.2}},H.first-0.2);
H.items.forEach((it,k) => {{
  if (k === H.C) return;
  out(H.appear[k]); inn(H.appear[k], it.name, it.note, "0,0 s", false);
  const o = {{v:0}};
  tl.to(o,{{v:it.v,duration:1.2,ease:"power2.out",onUpdate:()=>{{val.textContent=f1(o.v)}}}},H.count[k]);
  tl.fromTo(val,{{scale:1.2}},{{scale:1,duration:0.3,ease:"power4.out",immediateRender:false}},H.count[k]+1.2);
  if (it.stamp) {{ tl.fromTo("#stamp",{{scale:2.4,opacity:0}},{{scale:1,opacity:1,duration:0.28,ease:"power4.in",immediateRender:false}},H.count[k]+1.3);
    tl.set("#stamp",{{opacity:0}},H.rehook); }}
}});
out(H.rehook); inn(H.rehook, "???", "UNTER DER PLANE", "?", true); flash(H.rehook+0.42);
tl.fromTo("#tease",{{opacity:0}},{{opacity:1,duration:0.2,immediateRender:false}},H.rehook+0.4);
tl.to("#tease",{{opacity:0,duration:0.2}},H.appear[H.C]-0.2);
const c = H.items[H.C]; out(H.appear[H.C]); inn(H.appear[H.C], c.name, c.note, "?", true); flash(H.appear[H.C]);
// race: live speed per car, finish time when it reaches 100
out(H.race); tl.fromTo("#race",{{x:900,opacity:1}},{{x:0,opacity:1,duration:0.42,ease:"power4.out",immediateRender:false}},H.race);
const r = {{t:0}}, D = H.payoff - H.race;
tl.to(r,{{t:D,duration:D,ease:"none",onUpdate:()=>H.items.forEach((it,k)=>{{
  const v = Math.min(100, 100*r.t/it.v);
  document.querySelector("#rf"+k).style.transform = "scaleX("+(v/100)+")";
  const e = document.querySelector("#rv"+k); e.textContent = v>=100 ? f1(it.v) : Math.round(v)+" km/h"; e.style.color = v>=100 ? "{acc}" : "#fff";
}})}},H.race);
tl.to("#race",{{x:-1000,duration:0.32,ease:"power4.in"}},H.payoff-0.32);
tl.fromTo("#pay",{{x:900,opacity:1}},{{x:0,opacity:1,duration:0.45,ease:"power4.out",immediateRender:false}},H.payoff); flash(H.payoff);
tl.to("#pay",{{x:-1000,duration:0.32,ease:"power4.in"}},H.cta-0.32);
tl.fromTo("#cta",{{x:900,opacity:1}},{{x:0,opacity:1,duration:0.45,ease:"power4.out",immediateRender:false}},H.cta);
tl.to("#cta",{{x:-1000,duration:0.3,ease:"power4.in"}},H.loop-0.3);
inn(H.loop, "???", "{esc(T["unit"])}", "?", false); tl.set("#tease",{{opacity:1}},H.loop);
window.__timelines["scene"] = tl;
}}
</script>
</template>
"""
(P / "compositions/scene.html").write_text(scene)

# captions sit low over the road in 3D
cp = P / "compositions/captions.html"
cp.write_text(cp.read_text().replace("top:700px", "top:1060px").replace("top:1000px", "top:1060px"))

# ---------- engine sound (code-made): electric whine for the climax car, rising rumble for the others ----------
SR = 48000; d = 4.5; t = np.arange(int(d * SR)) / SR; sig = np.zeros_like(t)
for k, it in enumerate(items):
    Tk = it["value"]; prog = np.minimum(1, t / Tk)
    if k == C:
        f = 180 + 1300 * prog; sig += 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR)
    else:
        rpm = 0.35 + 0.65 * ((prog * 3) % 1)  # three gears
        f = 40 + 110 * rpm; ph = 2 * np.pi * np.cumsum(f) / SR
        sig += 0.25 * sum(np.sin(h * ph) / h for h in (1, 2, 3, 5))
sig *= np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 1.2); sig = np.tanh(sig * 1.2); sig /= np.abs(sig).max()
with wave.open(str(P / "assets/sfx/engine.wav"), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((sig * 26000).astype(np.int16).tobytes())

# ---------- index: drop sounds that do not fit, add engine, canvas and the three.js module ----------
ix = (P / "index.html").read_text()
ix = re.sub(r'<audio id="sfx\d+" src="assets/sfx/(crunch|drumroll)\.wav"[^>]*></audio>', "", ix)
three = open(S / "race3d.js").read().replace("__R__", json.dumps(R))
ix = ix.replace("</head>", '<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.181.2/build/three.module.js"}}</script>\n'
                '<script>window.__hf=window.__hf||{};window.__hf.buildReady=window.__hf.buildReady||{};window.__hf.buildReady.race3d=new Promise(r=>{window.__raceReady=r});</script>\n</head>')
ix = ix.replace('  <div id="scene"', '  <canvas id="three" width="1080" height="1920" style="position:absolute;left:0;top:0;width:1080px;height:1920px"></canvas>\n  <div id="scene"', 1)
ix = ix.replace('  <audio id="voice"', f'  <audio id="engine" src="assets/sfx/engine.wav" data-start="{race - 0.05:.2f}" data-duration="4.5" data-track-index="6" data-volume="0.55"></audio>\n  <audio id="voice"', 1)
ix = ix.replace("</body>", f'<script type="module">\n{three}\n</script>\n</body>')
(P / "index.html").write_text(ix)
print("race3d", END, "s, race at", round(race, 2))
