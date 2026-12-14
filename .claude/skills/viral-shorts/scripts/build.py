#!/usr/bin/env python3
"""Build a vertical ranking Short ("Wer ist am stärksten?") from topic.json + voice timings.

usage: build.py <project_dir>
needs: topic.json, assets/lines.json, assets/voice.wav; optional assets/img/<k>.jpg, assets/credits.json
writes: index.html, compositions/scene.html, compositions/captions.html, upload.json, assets/sfx/*
Story arc (see references/patterns.md): hook frame with the climax item hidden behind "?" + tease chip (opens the
loop), a "???" row in the ranking until the reveal, optional item "stamp" (fake winner), optional "rehook" line
(pattern interrupt: the hook frame returns, shake + flash, heartbeat in the pause), climax flash, payoff in 2nd person,
and a last frame that matches frame 0 so the Short loops.
Layout keeps every word inside the YouTube Shorts safe area (x 48-888, y 288-1248).
"""
import json, sys, html, re, shutil, wave
from pathlib import Path

SK = Path(__file__).resolve().parent.parent
P = Path(sys.argv[1])
T = json.loads((P / "topic.json").read_text())
L = json.loads((P / "assets/lines.json").read_text())
END = round(L[-1]["end"] + 1.2, 2)
W, H = 1080, 1920
esc = html.escape
ls = lambda i: L[i]["start"]
de = lambda n: f"{n:,}".replace(",", ".")
items = T["items"]
base = next((it["value"] for it in items if T.get("base") in (it["name"], it.get("short"))), items[0]["value"])
img = lambda k: (P / f"assets/img/{k}.jpg").exists()
climax_k = next((k for k, it in enumerate(items) if it.get("climax")), len(items) - 1)

# ---------- data for the timeline ----------
steps, cur = [], 0
for k, it in enumerate(items):
    cur = max(cur, it["value"])
    steps.append({"k": k, "appear": ls(it["line"]), "count": ls(it.get("countLine", it["line"])) + 0.35,
                  "value": it["value"], "max": cur, "mult": round(it["value"] / base) if it["value"] != base else 0,
                  "climax": bool(it.get("climax")), "stamp": bool(it.get("stamp")), "dur": 1.6 if it.get("climax") else 1.2})
for i, s in enumerate(steps):  # each photo is on screen until the next one arrives
    s["until"] = steps[i + 1]["appear"] if i + 1 < len(steps) else ls(T["payoff"]["line"])
rh = T.get("rehook", {}).get("line")
D = {"steps": steps, "payoff": ls(T["payoff"]["line"]), "cta": ls(T["cta"]["line"]), "end": END,
     "rehook": ls(rh) if rh is not None else None, "loop": round(END - 0.55, 2),
     "climax": climax_k, "cname": items[climax_k].get("short", items[climax_k]["name"]), "cval": de(items[climax_k]["value"])}

# ---------- markup ----------
stamp = lambda it: f'<b class="stamp" data-layout-allow-overlap>{esc(it["stamp"])}</b>' if it.get("stamp") else ""
photos = "".join(
    (f'<div class="ph" id="ph{k}"><img src="assets/img/{k}.jpg" alt="">{stamp(it)}</div>' if img(k) else
     f'<div class="ph ph-none" id="ph{k}"><span>{esc(it["name"][:1])}</span>{stamp(it)}</div>') for k, it in enumerate(items))
plates = "".join(f'<div class="pl" id="pl{k}">{esc(it["name"])}<em>{esc(it["note"])}</em></div>' for k, it in enumerate(items))
rows = "".join(
    f'<div class="row" id="row{k}"><span class="rl" id="rl{k}">{"???" if k == climax_k else esc(it.get("short", it["name"]))}</span>'
    f'<span class="trk"><span class="fill{" hot" if it.get("climax") else ""}" id="fill{k}"></span></span>'
    f'<span class="rv" id="rv{k}">{"???" if k == climax_k else de(it["value"])}</span></div>' for k, it in enumerate(items))
car = ('<svg class="car" viewBox="0 0 200 90"><path d="M18 62 L30 36 Q36 26 50 25 L128 24 Q142 24 152 34 L172 52 Q190 54 192 64 L192 70 L8 70 L8 64 Q8 62 18 62 Z" fill="#FFD21F"/>'
       '<path d="M58 32 L96 32 L96 50 L46 50 Z M104 32 L138 32 L156 50 L104 50 Z" fill="#0E0F12" opacity=".85"/>'
       '<circle cx="52" cy="72" r="15" fill="#0E0F12" stroke="#FFD21F" stroke-width="6"/><circle cx="150" cy="72" r="15" fill="#0E0F12" stroke="#FFD21F" stroke-width="6"/></svg>')
cars = "".join(car.replace('class="car"', f'class="car" id="car{c}"') for c in range(T["payoff"].get("cars", 0)))
teaser = f'<div class="ph tz" id="tz"><img src="assets/img/{climax_k}.jpg" alt=""></div>' if img(climax_k) else '<div class="ph tz ph-none" id="tz"></div>'
tease = f'<div id="tease" data-layout-allow-overlap>{esc(T["hook"]["tease"])}</div>' if T.get("hook", {}).get("tease") else ""
src = T["source"] + (" · Bilder: Wikimedia Commons" if any(img(k) for k in range(len(items))) else "")

scene = f"""<template>
<style>
#scene{{perspective:1400px;position:absolute;inset:0;background:#0E0F12;overflow:hidden;font-family:Inter,sans-serif;color:#fff}}
#scene .grid{{position:absolute;inset:0;background-image:linear-gradient(#ffffff0d 2px,transparent 2px),linear-gradient(90deg,#ffffff0d 2px,transparent 2px);background-size:90px 90px}}
#scene .tape{{position:absolute;left:0;right:0;top:1500px;height:70px;background:repeating-linear-gradient(-45deg,#FFD21F 0 40px,#0E0F12 40px 80px);opacity:.9}}
#hdr{{position:absolute;left:60px;right:200px;top:300px;height:100px;background:#FFD21F;border-radius:18px;display:flex;align-items:center;justify-content:center;color:#0E0F12;font:700 58px/1 Oswald,sans-serif;white-space:nowrap;box-shadow:0 10px 0 #b8940f}}
#card{{transform-style:preserve-3d;perspective:1100px;position:absolute;left:60px;right:200px;top:425px;height:370px;border-radius:24px;overflow:hidden;background:#1b1d22;box-shadow:0 0 0 5px #FFD21F}}
#scene .ph{{position:absolute;inset:0;opacity:0}}
#scene .ph img{{width:100%;height:100%;object-fit:cover;display:block}}
#scene .ph-none{{display:flex;align-items:center;justify-content:center;background:#24262c;font:700 220px Oswald,sans-serif;color:#FFD21F}}
#scene .tz{{opacity:1}}
#scene .tz img{{filter:brightness(.35) saturate(.6)}}
#tzq{{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:700 260px/1 Oswald,sans-serif;color:#FFD21F}}
#tease{{position:absolute;left:0;right:0;top:34px;text-align:center;isolation:isolate}}
#tease{{font:800 40px/1 Inter,sans-serif;color:#0E0F12;letter-spacing:2px}}
#tease::before{{content:"";position:absolute;left:50%;top:-12px;width:540px;height:64px;margin-left:-270px;background:#FF3B30;border-radius:14px;z-index:-1}}
#scene .stamp{{position:absolute;right:26px;top:110px;font:700 64px/1 Oswald,sans-serif;color:#FF3B30;border:7px solid #FF3B30;border-radius:12px;padding:4px 16px;transform:rotate(-9deg);background:#0E0F12aa;opacity:0}}
#flash{{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}}
#scene .shade{{position:absolute;left:0;right:0;top:0;height:120px;background:linear-gradient(#000c,#0000)}}
#scene .pl{{position:absolute;left:24px;top:18px;font:600 52px/1.1 Oswald,sans-serif;white-space:nowrap;opacity:0;text-shadow:0 3px 10px #000}}
#scene .pl em{{font:700 26px Inter,sans-serif;font-style:normal;background:#0E0F12cc;color:#FFD21F;padding:3px 10px;border-radius:8px;margin-left:12px;vertical-align:middle}}
#num{{position:absolute;left:60px;right:200px;top:805px;text-align:center;font:700 150px/1 Oswald,sans-serif;color:#FFD21F;font-variant-numeric:tabular-nums;text-shadow:0 5px 0 #0008,0 10px 0 #0006,0 16px 24px #000}}
#unitrow{{position:absolute;left:60px;right:200px;top:958px;display:flex;justify-content:center;align-items:center;gap:16px}}
#unit{{font:900 30px Inter,sans-serif;letter-spacing:5px;color:#9aa0aa}}
#mult{{background:#FF3B30;color:#fff;font:800 30px Inter,sans-serif;padding:3px 14px;border-radius:10px;opacity:0}}
#pay,#cta{{position:absolute;left:60px;right:200px;top:440px;height:540px;text-align:center;opacity:0;display:flex;flex-direction:column;justify-content:center;background:#0E0F12}}
#pay .big,#cta .big{{font:700 96px/1 Oswald,sans-serif;color:#FFD21F;white-space:nowrap}}
#cta .big{{font-size:68px;color:#fff;white-space:normal;line-height:1.05}}
#pay .small,#cta .small{{font:700 40px/1.2 Inter,sans-serif;color:#fff;margin-top:20px}}
#cta .small{{color:#FFD21F}}
#cars{{display:flex;justify-content:center;gap:10px;margin-top:40px}}
#scene .car{{width:180px;height:81px}}
#bars{{position:absolute;left:60px;right:200px;top:1012px}}
#scene .row{{display:grid;grid-template-columns:200px 1fr 118px;gap:0 12px;align-items:center;height:36px;margin-bottom:4px;opacity:0}}
#scene .rl{{font:700 28px Inter,sans-serif;white-space:nowrap;overflow:hidden}}
#scene .trk{{height:26px;background:#ffffff14;border-radius:7px;overflow:hidden}}
#scene .fill{{display:block;height:100%;width:100%;background:#FFD21F;border-radius:7px;transform-origin:left center;transform:scaleX(0)}}
#scene .fill.hot{{background:#FF3B30}}
#scene .rv{{font:700 28px Inter,sans-serif;text-align:right;font-variant-numeric:tabular-nums}}
#src{{position:absolute;left:60px;right:200px;top:1214px;text-align:center;font:500 24px/1.1 Inter,sans-serif;color:#8a909a;white-space:nowrap}}
</style>
<div id="scene" data-composition-id="scene" data-width="{W}" data-height="{H}">
  <div class="grid"></div><div class="tape"></div>
  <div id="hdr">{esc(T["title"])}</div>
  <div id="card" data-layout-allow-overflow>{teaser}{photos}<div class="shade"></div>{plates}<div id="tzq">?</div>{tease}</div>
  <div id="num">?</div>
  <div id="unitrow"><span id="unit">{esc(T["unit"])}</span><span id="mult">×0</span></div>
  <div id="bars">{rows}</div>
  <div id="pay" data-layout-allow-overflow><div class="big">{esc(T["payoff"]["big"])}</div><div class="small">{esc(T["payoff"]["small"])}</div><div id="cars">{cars}</div></div>
  <div id="cta" data-layout-allow-overflow><div class="big">{esc(T["cta"]["big"])}</div><div class="small">{esc(T["cta"]["small"])}</div></div>
  <div id="src">{esc(src)}</div>
  <div id="flash"></div>
</div>
<script>
{{
const D = {json.dumps(D)};
const tl = gsap.timeline({{paused:true}});
const num = document.querySelector("#num"), mult = document.querySelector("#mult");
const fmt = v => Math.round(v).toLocaleString("de-DE");
// hook (frame 0): the climax animal, dimmed, behind a big "?"; header punches in
tl.fromTo("#hdr",{{scale:1.12}},{{scale:1,duration:0.5,ease:"power4.out"}},0);
const first = D.steps[0].appear;
tl.fromTo("#tz img",{{scale:1.15}},{{scale:1,duration:first,ease:"none"}},0);
const hook = ["#tz","#tzq","#tease"].filter(q=>document.querySelector(q));
if (document.querySelector("#tease")) tl.fromTo("#tease",{{scale:1.6,opacity:0}},{{scale:1,opacity:1,duration:0.35,ease:"power4.out"}},0.25);
tl.fromTo("#row"+D.climax,{{x:120,opacity:0}},{{x:0,opacity:1,duration:0.4,ease:"power4.out"}},0.35);
tl.to(hook,{{x:-900,duration:0.3,ease:"power4.in"}},first-0.3);
const shake = t => {{ [14,-12,9,-5,0].forEach((x,j)=>tl.to("#card",{{x,duration:0.05,ease:"none"}},t+j*0.05)); }};
const flash = t => tl.fromTo("#flash",{{opacity:0.85}},{{opacity:0,duration:0.35,ease:"power2.out",immediateRender:false}},t);
let prev = null;
D.steps.forEach((s,i) => {{
  // photo swap in the film's current (LEFT): old exits, new arrives mid-flight, then a slow camera push
  if (s.climax && D.rehook !== null) {{
    // re-hook: the previous "winner" is pushed out, the hook frame comes back (callback to second 0)
    tl.to("#ph"+prev,{{x:-900,rotationY:40,duration:0.3,ease:"power4.in"}},D.rehook-0.3);
    tl.to("#pl"+prev,{{x:-500,opacity:0,duration:0.3,ease:"power4.in"}},D.rehook-0.3);
    tl.fromTo(hook,{{x:900,rotationY:-40}},{{x:0,rotationY:0,duration:0.42,ease:"power4.out",immediateRender:false}},D.rehook);
    tl.set(num,{{textContent:"?",color:"#FF3B30"}},D.rehook); tl.set(mult,{{opacity:0}},D.rehook);
    shake(D.rehook+0.42); flash(D.rehook+0.42);
    tl.to(hook,{{x:-900,duration:0.3,ease:"power4.in"}},s.appear-0.3);
  }} else if (prev !== null) {{
    tl.to("#ph"+prev,{{x:-900,rotationY:40,duration:0.3,ease:"power4.in"}},s.appear-0.3);
    tl.to("#pl"+prev,{{x:-500,opacity:0,duration:0.3,ease:"power4.in"}},s.appear-0.3);
  }}
  tl.fromTo("#ph"+s.k,{{x:900,rotationY:-40,opacity:1}},{{x:0,rotationY:0,opacity:1,duration:0.42,ease:"power4.out"}},s.appear);
  tl.fromTo("#card",{{rotationY:5,rotationX:2}},{{rotationY:-5,rotationX:-1,duration:s.until-s.appear,ease:"sine.inOut",immediateRender:false}},s.appear);  // camera arc
  tl.fromTo("#ph"+s.k+" img",{{scale:1}},{{scale:1.1,duration:s.until-s.appear,ease:"none"}},s.appear);
  tl.fromTo("#pl"+s.k,{{x:300,opacity:0}},{{x:0,opacity:1,duration:0.42,ease:"power4.out"}},s.appear+0.06);
  if (s.climax) {{ tl.set("#rl"+s.k,{{textContent:D.cname}},s.appear); tl.set("#rv"+s.k,{{textContent:D.cval}},s.count+s.dur);
    tl.fromTo("#row"+s.k,{{scale:1.15}},{{scale:1,duration:0.3,ease:"power4.out",immediateRender:false}},s.appear); }}
  else tl.fromTo("#row"+s.k,{{x:120,opacity:0}},{{x:0,opacity:1,duration:0.4,ease:"power4.out"}},s.appear+0.1);
  if (s.stamp) tl.fromTo("#ph"+s.k+" .stamp",{{scale:2.4,opacity:0}},{{scale:1,opacity:1,duration:0.28,ease:"power4.in"}},s.count+s.dur);
  const o = {{v: i ? D.steps[i-1].value : 0}};
  tl.to(o,{{v:s.value,duration:s.dur,ease:"power2.out",onUpdate:()=>{{num.textContent=fmt(o.v)}}}},s.count);
  tl.set(num,{{color:s.climax?"#FF3B30":"#FFD21F"}},s.count);
  tl.fromTo(num,{{scale:1.18}},{{scale:1,duration:0.3,ease:"power4.out"}},s.count+s.dur);
  D.steps.slice(0,i+1).forEach(r => tl.to("#fill"+r.k,{{scaleX:r.value/s.max,duration:s.dur,ease:"power3.inOut"}},s.count));
  if (s.mult) {{
    tl.set(mult,{{textContent:"×"+s.mult+" Mensch"}},s.count);
    tl.fromTo(mult,{{scale:0.6,opacity:0}},{{scale:1,opacity:1,duration:0.35,ease:"back.out(1.6)"}},s.count+s.dur);
  }}
  if (s.climax) {{ tl.fromTo("#card",{{scale:1}},{{scale:1.05,duration:0.25,ease:"power4.out"}},s.count+s.dur); flash(s.count+s.dur); }}
  prev = s.k;
}});
tl.to(["#card","#num","#unitrow","#bars"],{{x:-1000,duration:0.32,ease:"power4.in"}},D.payoff-0.32);
tl.fromTo("#pay",{{x:900,opacity:0}},{{x:0,opacity:1,duration:0.45,ease:"power4.out"}},D.payoff);
document.querySelectorAll("#pay .car").forEach((c,j)=>tl.fromTo(c,{{y:-260,opacity:0}},{{y:0,opacity:1,duration:0.35,ease:"power4.in"}},D.payoff+0.6+j*0.18));
tl.to("#pay",{{x:-1000,duration:0.32,ease:"power4.in"}},D.cta-0.32);
tl.fromTo("#cta",{{x:900,opacity:0}},{{x:0,opacity:1,duration:0.45,ease:"power4.out"}},D.cta);
// loop: the last frame is the hook frame again, so the replay starts seamlessly
tl.to("#cta",{{x:-1000,duration:0.3,ease:"power4.in"}},D.loop-0.3);
tl.set("#card .ph:not(.tz), #card .pl",{{opacity:0}},D.loop);
tl.set(num,{{textContent:"?",color:"#FFD21F",scale:1}},D.loop); tl.set(mult,{{opacity:0}},D.loop);
D.steps.forEach(r => {{ if (!r.climax) tl.set("#row"+r.k,{{opacity:0}},D.loop); tl.set("#fill"+r.k,{{scaleX:0}},D.loop); }});
tl.set("#rl"+D.climax,{{textContent:"???"}},D.loop); tl.set("#rv"+D.climax,{{textContent:"???"}},D.loop);
tl.fromTo(["#card","#num","#unitrow","#bars"],{{x:900}},{{x:0,duration:0.4,ease:"power4.out",immediateRender:false}},D.loop);
tl.set(hook,{{x:0}},D.loop);
window.__timelines["scene"] = tl;
}}
</script>
</template>
"""

# ---------- captions over the lower part of the photo card; <=3 words per group ----------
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
KEY = {w.lower() for it in items for w in (it["name"] + " " + it.get("short", "")).split()} | {w.lower() for w in T.get("highlight", [])}
NUMW = re.compile(r"(hundert|tausend|million|milliarde|zig|ßig|zehn|\d)", re.I)
def cap(text):
    return " ".join(f'<span class="hl">{esc(w)}</span>' if NUMW.search(w) or re.sub(r"[^\w-]", "", w.lower()) in KEY else esc(w)
                    for w in text.split())
fit = lambda t: f' style="font-size:{int(66 * 19 / len(t))}px"' if len(t) > 19 else ""  # card is 820 px wide
captions = f"""<template>
<style>
#captions{{position:absolute;inset:0}}
#captions .cg{{position:absolute;left:60px;right:200px;top:700px;text-align:center;font:700 66px/1.1 Oswald,sans-serif;color:#fff;text-transform:uppercase;opacity:0;white-space:nowrap;-webkit-text-stroke:10px #0E0F12;paint-order:stroke fill}}
#captions .cg.lo{{top:1000px}}
#captions .hl{{color:#FFD21F}}
</style>
<div id="captions" data-composition-id="captions" data-width="{W}" data-height="{H}">{"".join(f'<div class="cg{" lo" if g["start"] >= D["payoff"] - 0.3 else ""}" id="cg{i}"{fit(g["text"])}>{cap(g["text"])}</div>' for i, g in enumerate(groups))}</div>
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

# ---------- sound: effects on visible actions, optional channel music bed ----------
(P / "assets/sfx").mkdir(parents=True, exist_ok=True)
for f in (SK / "assets/sfx").glob("*.wav"):
    shutil.copy(f, P / "assets/sfx" / f.name)
sfx = []  # (file, time, volume)
for i, s in enumerate(steps):
    sfx.append((f"whoosh{1 + i % 2}", max(0, s["appear"] - 0.12), 0.45))
    sfx.append((f"pop{1 + i % 2}", s["count"] + s["dur"], 0.7))
    if s["stamp"]:
        sfx.append(("impact", s["count"] + s["dur"] + 0.2, 0.6))
    if s["climax"]:
        if D["rehook"] is not None:
            sfx.append(("stinger", D["rehook"] + 0.4, 0.8))
            sfx.append(("heartbeat", L[rh]["end"] - 0.1, 0.8))
        else:
            sfx.append(("heartbeat", ls(items[s["k"]]["line"]), 0.8))
        sfx.append(("drumroll", s["count"], 0.5))
        sfx.append(("crunch", s["count"] + s["dur"] - 0.05, 0.9))
sfx.append(("whoosh2", D["payoff"] - 0.12, 0.45))
for j in range(T["payoff"].get("cars", 0)):
    sfx.append(("metal", D["payoff"] + 0.95 + j * 0.18, 0.5))
sfx.append(("whoosh1", D["cta"] - 0.12, 0.45))
sfx.append(("whoosh2", D["loop"] - 0.12, 0.4))
def secs(f):
    with wave.open(str(SK / f"assets/sfx/{f}.wav")) as w:
        return w.getnframes() / w.getframerate()
sfx = [x for x in sfx if (SK / f"assets/sfx/{x[0]}.wav").exists()]  # sounds are local only (not in git)
audio = "".join(f'<audio id="sfx{n}" src="assets/sfx/{f}.wav" data-start="{t:.2f}" data-duration="{secs(f):.2f}" data-track-index="{3 + n % 2}" data-volume="{v}"></audio>'
                for n, (f, t, v) in enumerate(sfx))
music = P / "assets/music/bed.wav"
if music.exists():
    audio += f'<audio id="music" src="assets/music/bed.wav" data-start="0" data-duration="{END}" data-track-index="5" data-volume="1"></audio>'
elif (music := SK / "assets/music/bed.mp3").exists():
    (P / "assets/music").mkdir(exist_ok=True); shutil.copy(music, P / "assets/music/bed.mp3")
    audio += f'<audio id="music" src="assets/music/bed.mp3" data-start="0" data-duration="{END}" data-track-index="5" data-volume="0.14" data-fade-out="1"></audio>'

index = f"""<!doctype html>
<html lang="de">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width={W}, height={H}" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:{W}px;height:{H}px;overflow:hidden;background:#0E0F12}}
#root{{position:relative;width:100%;height:100%;background:#0E0F12}}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="{W}" data-height="{H}">
  <div id="scene" data-composition-id="scene" data-composition-src="compositions/scene.html" data-start="0" data-duration="{END}" data-track-index="0" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>
  <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{END}" data-track-index="1" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index:5"></div>
  <audio id="voice" src="assets/voice.wav" data-start="0" data-track-index="2" data-volume="1"></audio>
  {audio}
</div>
<script>
window.__timelines["main"] = gsap.timeline({{ paused: true }});
</script>
</body>
</html>
"""
(P / "compositions").mkdir(exist_ok=True)
acc = T.get("accent", "#FFD21F")  # per-topic accent colour, so the channel does not look mass-produced
scene, captions = scene.replace("#FFD21F", acc), captions.replace("#FFD21F", acc)
(P / "compositions/scene.html").write_text(scene)
(P / "compositions/captions.html").write_text(captions)
(P / "index.html").write_text(index)

yt = T.get("yt", {})
cred = json.loads((P / "assets/credits.json").read_text()) if (P / "assets/credits.json").exists() else []
desc = (yt.get("description", T["lines"][0]) + "\n\n" + T["source"] + ("\nBilder: " + "; ".join(cred) if cred else "")
        + "\n\n" + " ".join("#" + t for t in yt.get("hashtags", ["shorts"])))
(P / "upload.json").write_text(json.dumps({"title": yt.get("title", T["lines"][0])[:100], "description": desc[:4900],
    "tags": yt.get("tags", []), "made_for_kids": False, "category_id": yt.get("category_id", "27")}, ensure_ascii=False, indent=1))
print("built", END, "s,", len(groups), "captions,", len(sfx), "sfx,", "music" if music.exists() else "no music")
