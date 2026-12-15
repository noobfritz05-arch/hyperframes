#!/usr/bin/env python3
"""Build a 3D POV horror story Short from topic.json + voice timings (template "horror3d").

usage: build_horror.py <project_dir>
needs: topic.json (lines, shots, events, clock, screens, cta), assets/lines.json, assets/voice.wav
writes: index.html, compositions/scene.html (HUD + phone screens), compositions/captions.html,
        assets/sfx/* (code-made knock, buzz, ring, creak), assets/music/drone.wav, upload.json
Arc (references/patterns.md "Horror POV"): sound-first hook (3 knocks before the first word), a ticking clock,
twist chain told through full-screen phone screens (message -> unknown caller -> last message), silence before
each turn, a final twist that re-reads the start, yes/no CTA, last frame = frame 0. No weapons, no blood.
topic keys:
  shots   [[line, pose, blend?]]  poses: bed window low clock door handle gap wardrobe wardrobeClose (hard cut if no blend)
  events  {jar, oma, omaEnd, shadeTurn, shadeEnd, salt, feet, lightsout, rattle, prints, present, sting, handle2, cta, ...}:
          line number or [line, seconds] (all optional but cta)
  actor   [[line, state, seconds?]]  protagonist: hidden bed situp bedphone salt door phone back
  clock   [["03:07", line], ...]  the time on the clock + HUD pill from that line on
  screens [{type lock|call|chat, line, lead, until, answer?, reveal?, time?, date?, from, text?}]  phone screen from
          line start + lead until line `until` starts; a call switches to "answered" at line `answer`; a chat bubble pops at line `reveal`
"""
import json, sys, html, re, shutil, wave
from pathlib import Path
import numpy as np

SK = Path(__file__).resolve().parent.parent
S = SK / "scripts"
P = Path(sys.argv[1])
T = json.loads((P / "topic.json").read_text())
L0 = json.loads((P / "assets/lines.json").read_text())
INTRO = T.get("intro_knocks", True)  # open with three knocks before the first word
O = 1.45 if INTRO else 0.3
L = [dict(x, start=round(x["start"] + O, 3), end=round(x["end"] + O, 3)) for x in L0]
END = round(L[-1]["end"] + 1.6, 2)
LOOP = round(END - 0.6, 2)
W, H = 1080, 1920
esc = html.escape
acc = T.get("accent", "#FF3B30")
ls = lambda i: L[i]["start"]
ev = T["events"]
at = lambda v: round(ls(v[0]) + v[1], 2) if isinstance(v, list) else ls(v)  # line or [line, seconds after its start]
b = {k: at(v) for k, v in ev.items()}
KN = [0.15, 0.62, 1.09] if INTRO else []
KA = T.get("knock_after", [ev["knock"] - 1] if "knock" in ev else [])
KN2 = [L[i]["end"] + d for i in KA for d in (0.15, 0.55, 0.95)]
STING = b["sting"] if "sting" in ev else b["knock"] - 0.1 if "knock" in ev else L[-2]["end"]
def blend(i, s):
    if len(s) > 2:
        return s[2]
    return 0.5 if i and s[1].startswith("wardrobe") and not T["shots"][i - 1][1].startswith("wardrobe") else 0
shots = [[0 if i == 0 else round(ls(s[0]) + (s[3] if len(s) > 3 else 0), 2), s[1], blend(i, s)] for i, s in enumerate(T["shots"])]
scr = []
for s in T.get("screens", []):
    t0 = ls(s["line"]) + s.get("lead", 0)
    scr.append(dict(s, t0=round(t0, 2), t1=round(ls(s["until"]) - 0.1, 2), ta=round(ls(s["answer"]), 2) if "answer" in s else None,
                    tr=round(ls(s["reveal"]), 2) if "reveal" in s else round(t0 + 1.1, 2)))
clock = [[0 if i == 0 else ls(ln), c] for i, (c, ln) in enumerate(T["clock"])]
D = {"b": b, "knocks": KN + KN2, "sting": round(STING, 2), "loop": LOOP, "end": END, "shots": shots,
     "glow": [[s["t0"], s["t1"]] for s in scr], "clockTimes": clock + ([[LOOP, clock[0][1]]] if INTRO else []),
     "rattleLen": T.get("rattle_len", 4), "actor": [[round(ls(a[0]) + (a[2] if len(a) > 2 else 0), 2), a[1]] for a in T.get("actor", [])], "flash": T.get("flash", True)}
PILL = T.get("clock_pill", True)
chapters = [dict(c, t=round(0.05 if c["line"] == 0 else ls(c["line"]) + c.get("off", 0), 2)) for c in T.get("chapters", [])]
cards = [dict(c, t0=round(ls(c["line"]) - 0.05, 2), t1=round(ls(c.get("until", c["line"] + 1)) - 0.05, 2)) for c in T.get("cards", [])]
D["chapters"], D["cards"] = [[c["t"], c.get("dur", 2.4)] for c in chapters], [[c["t0"], c["t1"]] for c in cards]

# ---------- story cards: paper poster, red heading, black silhouette (rule / lore beats) ----------
ART = {
    "riders": '<circle cx="300" cy="90" r="38" fill="#111"/>' + "".join(f'<polygon points="{x},330 {x+30},{230+(x*7)%60} {x+60},330" fill="#111"/>' for x in range(-20, 600, 45))
              + "".join(f'<g transform="translate({x},{y}) scale({k})"><ellipse cx="0" cy="0" rx="55" ry="22" fill="#111"/><path d="M40 -10 L80 -45 L92 -38 L60 0 Z" fill="#111"/>'
                        f'<rect x="-40" y="10" width="9" height="48" fill="#111"/><rect x="30" y="10" width="9" height="48" fill="#111"/><rect x="-8" y="-62" width="18" height="44" fill="#111"/>'
                        f'<circle cx="1" cy="-72" r="11" fill="#111"/><path d="M-6 -60 L-70 -40 L-60 -30 Z" fill="#111"/></g>' for x, y, k in ((150, 190, .9), (330, 170, 1.0), (480, 200, .8))),
    "voices": '<rect x="170" y="140" width="260" height="190" fill="#111"/><polygon points="150,145 300,40 450,145" fill="#111"/>'
              '<rect x="205" y="190" width="50" height="50" fill="#f2b84b"/><rect x="345" y="190" width="50" height="50" fill="#f2b84b"/>'
              '<rect x="285" y="240" width="40" height="90" fill="#2b2b2b"/><g fill="#111"><rect x="470" y="200" width="30" height="130"/><circle cx="485" cy="185" r="16"/></g>'
              '<path d="M440 170 q-20 15 0 30 M425 160 q-30 25 0 50" stroke="#a3201a" stroke-width="5" fill="none"/>',
    "door": '<rect x="320" y="60" width="150" height="270" fill="#111"/><rect x="332" y="72" width="126" height="258" fill="#2b2b2b"/><circle cx="440" cy="205" r="7" fill="#f2b84b"/>'
            '<g fill="#111"><rect x="190" y="110" width="60" height="220"/><circle cx="220" cy="85" r="26"/><rect x="185" y="52" width="70" height="10"/><rect x="200" y="22" width="40" height="34"/></g>'
            '<rect x="0" y="328" width="600" height="6" fill="#111"/><rect x="300" y="336" width="190" height="8" fill="#ddd"/>',
}
def card_html(i, c):
    return (f'<div class="card" id="card{i}"><div class="ct">{esc(c["title"])}</div>'
            f'<svg viewBox="0 0 600 340" class="art">{ART.get(c.get("art", "door"), "")}</svg></div>')

# ---------- HUD: hook title, clock pill, phone screens, CTA ----------
def screen_html(i, s):
    top = f'<div class="sb"><span>{esc(s.get("time", ""))}</span><span>▮▮ ▭</span></div>'
    if s["type"] == "lock":
        body = (f'<div class="date">{esc(s.get("date", ""))}</div><div class="big">{esc(s.get("time", ""))}</div>'
                f'<div class="note" id="note{i}"><div class="av">{esc(s["from"][:1])}</div><div><b>{esc(s["from"])} ❤️</b><em>jetzt</em>'
                f'<p>{esc(s["text"])}</p></div></div>')
    elif s["type"] == "call":
        body = (f'<div class="caller">{esc(s["from"])}</div><div class="sub" id="csub{i}">Mobil</div><div class="avb">👤</div>'
                f'<div class="wave" id="wave{i}">{"".join("<i></i>" for _ in range(18))}</div>'
                f'<div class="btns" id="btns{i}" data-layout-allow-safe-zone><span class="r">✕</span><span class="g">✆</span></div>'
                f'<div class="btns one" id="end{i}" data-layout-allow-safe-zone><span class="r">✕</span></div>')
    else:
        body = (f'<div class="hd"><div class="av">?</div>{esc(s["from"])}</div><div class="day">Heute {esc(s.get("time", ""))}</div>'
                f'<div class="typing" id="typ{i}"><i></i><i></i><i></i></div><div class="bub" id="bub{i}">{esc(s["text"])}</div>')
    return f'<div class="scr scr-{s["type"]}" id="scr{i}">{top}{body}</div>'

scene = f"""<template>
<style>
#scene{{position:absolute;inset:0;font-family:Inter,sans-serif;color:#fff;overflow:hidden}}
#vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,#0000 45%,#000c 100%)}}
#dim{{position:absolute;inset:0;background:#02040a;opacity:0}}
#tease{{position:absolute;left:0;right:0;top:340px;text-align:center;font:700 120px/1 Oswald,sans-serif;color:{acc};letter-spacing:6px;text-shadow:0 0 40px #ff000088}}
#tease small{{display:block;font:800 34px/1.4 Inter,sans-serif;color:#fff;letter-spacing:4px}}
#clk{{position:absolute;left:64px;top:300px;padding:8px 18px;background:#000a;border:2px solid {acc}55;border-radius:12px;font:700 46px/1 "Courier New",monospace;color:{acc};text-shadow:0 0 18px {acc};opacity:0}}
#phone{{position:absolute;left:190px;width:640px;top:330px;height:1320px;border-radius:84px;background:#0b0c10;border:14px solid #22252c;box-shadow:0 30px 90px #000,0 0 0 3px #3a3e48;overflow:hidden;opacity:0}}
#phone .isl{{position:absolute;left:50%;top:22px;width:170px;height:46px;margin-left:-85px;background:#000;border-radius:30px;z-index:3}}
#phone .scr{{position:absolute;inset:0;opacity:0;padding:0 44px}}
#phone .sb{{display:flex;justify-content:space-between;padding:30px 16px 0;font:700 28px/1 Inter,sans-serif;color:#ddd}}
.scr-lock{{background:linear-gradient(#1b2a4a,#0b1020)}}
.scr-lock .date{{text-align:center;margin-top:90px;font:600 30px/1 Inter,sans-serif;color:#cfd6e6}}
.scr-lock .big{{text-align:center;font:300 150px/1.1 Inter,sans-serif;color:#eef2ff}}
.scr-lock .note{{display:flex;gap:18px;margin-top:70px;background:#e9ecf3ee;color:#111;border-radius:30px;padding:24px}}
.scr-lock .note b{{font:800 30px/1.2 Inter,sans-serif}} .scr-lock .note em{{float:right;font:500 28px Inter;color:#777;font-style:normal}}
.scr-lock .note p{{font:500 30px/1.3 Inter,sans-serif;margin-top:6px;width:390px}}
.av{{flex:none;width:64px;height:64px;border-radius:50%;background:#7b8296;color:#fff;font:800 32px/64px Inter;text-align:center}}
.scr-call{{background:linear-gradient(#20232b,#0d0e12);text-align:center}}
.scr-call .caller{{margin-top:140px;font:500 54px/1.15 Inter,sans-serif}}
.scr-call .sub{{margin-top:14px;font:500 32px/1 Inter;color:#9aa0ad}}
.scr-call .avb{{width:190px;height:190px;margin:70px auto 0;border-radius:50%;background:#555b68;font:110px/190px sans-serif}}
.scr-call .wave{{display:flex;gap:9px;justify-content:center;align-items:center;height:120px;margin-top:60px;opacity:0}}
.scr-call .wave i{{display:block;width:9px;height:100px;border-radius:5px;background:#7fb2ff;transform:scaleY(.15)}}
.scr-call .btns{{position:absolute;left:0;right:0;top:960px;display:flex;justify-content:space-around;padding:0 60px}}
.scr-call .btns span{{width:130px;height:130px;border-radius:50%;font:700 60px/130px Inter;color:#fff}}
.scr-call .r{{background:#ff3b30}} .scr-call .g{{background:#34c759}}
.scr-call .one{{opacity:0;justify-content:center}}
.scr-chat{{background:#0d0e12}}
.scr-chat .hd{{display:flex;flex-direction:column;align-items:center;gap:12px;padding:30px 0 26px;margin:0 -44px;background:#1a1c22;font:700 30px/1 Inter}}
.scr-chat .day{{text-align:center;margin:40px 0;font:500 28px Inter;color:#888}}
.scr-chat .bub{{display:inline-block;max-width:430px;background:#2c2f37;border-radius:30px;padding:22px 28px;font:500 36px/1.3 Inter;opacity:0}}
.scr-chat .typing{{display:inline-flex;gap:10px;background:#2c2f37;border-radius:30px;padding:24px 28px;position:absolute;opacity:0}}
.scr-chat .typing i{{width:16px;height:16px;border-radius:50%;background:#999}}
#cta{{position:absolute;left:60px;right:200px;top:420px;text-align:center;opacity:0}}
#cta .big{{font:700 84px/1.05 Oswald,sans-serif;color:#fff;text-shadow:0 6px 0 #000}}
#cta .small{{margin-top:22px;display:inline-block;background:{acc};color:#fff;font:800 38px/1 Inter,sans-serif;padding:16px 28px;border-radius:16px}}
#scene .card{{position:absolute;left:150px;width:640px;top:430px;height:760px;background:#efe6d0;border-radius:10px;box-shadow:0 30px 80px #000c;padding:40px 36px;opacity:0;background-image:radial-gradient(#0000 60%,#8a6a3a33)}}
#scene .card::before{{content:"";position:absolute;inset:14px;border:3px dashed #b39b72;border-radius:6px}}
#scene .card .ct{{position:relative;font:800 36px/1.25 Inter,sans-serif;color:#a3201a;text-align:center;letter-spacing:1px}}
#scene .card .art{{position:absolute;left:20px;right:20px;bottom:60px;width:600px;height:340px}}
#scene .chap{{position:absolute;left:60px;right:200px;top:330px;text-align:center;font:700 80px/1.05 Oswald,sans-serif;color:#fff;letter-spacing:3px;text-shadow:0 6px 30px #000;opacity:0}}
#flash{{position:absolute;inset:0;background:{acc};opacity:0;mix-blend-mode:screen}}
</style>
<div id="scene" data-composition-id="scene" data-width="{W}" data-height="{H}">
  <div id="vig"></div>
  <div id="dim"></div>
  {f'<div id="tease" data-layout-allow-overlap>{esc(T["title"])}<small>NICHT AUFMACHEN</small></div>' if INTRO else ""}
  {f'<div id="clk" data-layout-allow-overlap>{esc(clock[0][1])}</div>' if PILL else ""}
  {"".join(card_html(i, c) for i, c in enumerate(cards))}
  {"".join(f'<div class="chap" id="chap{i}" data-layout-allow-overlap>{esc(c["text"])}</div>' for i, c in enumerate(chapters))}
  <div id="phone" data-layout-allow-overlap data-layout-allow-overflow><div class="isl"></div>{"".join(screen_html(i, s) for i, s in enumerate(scr))}</div>
  <div id="cta" data-layout-allow-overlap><div class="big">{esc(T["cta"]["big"])}</div><div class="small">{esc(T["cta"]["small"])}</div></div>
  <div id="flash"></div>
</div>
<script>
{{
const D = {json.dumps(D)}, SC = {json.dumps([{k: s.get(k) for k in ("type", "t0", "t1", "ta", "tr")} for s in scr])};
const tl = gsap.timeline({{paused:true}});
const has = q => document.querySelector(q);
if (has("#tease")) {{
  D.knocks.slice(0,3).forEach(k => tl.fromTo("#tease",{{scale:1.08}},{{scale:1,duration:0.2,ease:"power4.out",immediateRender:false}},k));
  tl.to("#tease",{{opacity:0,y:-40,duration:0.3,ease:"power4.in"}},2.6);
  tl.fromTo("#tease",{{y:0,opacity:0}},{{y:0,opacity:1,duration:0.2,immediateRender:false}},D.loop);
}}
if (has("#clk")) {{
  tl.fromTo("#clk",{{opacity:0,x:-30}},{{opacity:1,x:0,duration:0.35,ease:"power4.out",immediateRender:false}},2.75);
  D.clockTimes.slice(1).filter(([t]) => t < D.loop).forEach(([t,v]) => {{ tl.set("#clk",{{textContent:v}},t); tl.fromTo("#clk",{{scale:1.35}},{{scale:1,duration:0.4,ease:"power4.out",immediateRender:false}},t); }});
  tl.to("#clk",{{opacity:0,duration:0.2}},D.loop-0.2);
}}
D.chapters.forEach(([t,d],i) => {{ tl.fromTo("#chap"+i,{{opacity:0,y:20}},{{opacity:1,y:0,duration:0.3,ease:"power4.out",immediateRender:false}},t);
  tl.to("#chap"+i,{{opacity:0,duration:0.25}},t+d); }});
D.cards.forEach(([a,z],i) => {{ tl.set("#card"+i,{{opacity:1}},a); tl.fromTo("#card"+i,{{scale:1.04}},{{scale:1,duration:z-a,ease:"none",immediateRender:false}},a);
  tl.set("#card"+i,{{opacity:0}},z); }});
SC.forEach((s,i) => {{
  const el = "#scr"+i;
  tl.set(el,{{opacity:1}},s.t0); tl.set(el,{{opacity:0}},s.t1+0.4);
  tl.fromTo("#phone",{{y:1400,opacity:1}},{{y:0,opacity:1,duration:0.45,ease:"power4.out",immediateRender:false}},s.t0);
  tl.to("#phone",{{y:1700,duration:0.35,ease:"power4.in"}},s.t1); tl.set("#phone",{{opacity:0}},s.t1+0.36);
  tl.fromTo("#dim",{{opacity:0}},{{opacity:0.55,duration:0.3,immediateRender:false}},s.t0); tl.to("#dim",{{opacity:0,duration:0.3}},s.t1);
  if (s.type==="lock") tl.fromTo("#note"+i,{{y:-60,opacity:0}},{{y:0,opacity:1,duration:0.35,ease:"power4.out",immediateRender:false}},s.t0+0.45);
  if (s.type==="chat") {{
    tl.fromTo("#typ"+i,{{opacity:0}},{{opacity:1,duration:0.15,immediateRender:false}},s.t0+0.35);
    tl.set("#typ"+i,{{opacity:0}},s.tr);
    tl.fromTo("#bub"+i,{{opacity:0,scale:0.8}},{{opacity:1,scale:1,duration:0.25,ease:"back.out(1.6)",immediateRender:false}},s.tr);
  }}
  if (s.type==="call") {{
    tl.fromTo("#btns"+i+" .g",{{scale:1}},{{scale:1.12,duration:0.3,repeat:Math.max(1,Math.floor((s.ta-s.t0)/0.3)-1),yoyo:true,immediateRender:false}},s.t0+0.45);
    tl.set("#btns"+i,{{opacity:0}},s.ta); tl.set("#end"+i,{{opacity:1}},s.ta); tl.set("#wave"+i,{{opacity:1}},s.ta);
    const o = {{t:0}}, sub = document.querySelector("#csub"+i), bars = document.querySelectorAll("#wave"+i+" i");
    tl.to(o,{{t:s.t1-s.ta,duration:s.t1-s.ta,ease:"none",onUpdate:()=>{{
      sub.textContent = "00:0"+Math.floor(o.t);
      bars.forEach((b,k)=>{{ b.style.transform = "scaleY("+(0.15+0.85*Math.abs(Math.sin(o.t*9+k*1.7)*Math.sin(o.t*2.3+k)))+")"; }});
    }}}},s.ta);
  }}
}});
if (D.flash) tl.fromTo("#flash",{{opacity:0.7}},{{opacity:0,duration:0.6,ease:"power2.out",immediateRender:false}},D.sting);
tl.fromTo("#cta",{{y:120,opacity:0}},{{y:0,opacity:1,duration:0.45,ease:"power4.out",immediateRender:false}},D.b.cta);
tl.to("#cta",{{opacity:0,duration:0.25,ease:"power2.in"}},D.loop-0.25);
window.__timelines["scene"] = tl;
}}
</script>
</template>
"""

# ---------- captions ----------
# "word" (default, like the best story channels): one word at a time, timed to the spoken word (assets/words.json from
# the transcription, aligned to the script); "phrase": up to 3 words / 20 chars, timed by length.
groups = []
WORDMODE = T.get("captions", "word") == "word"
if WORDMODE:
    import difflib
    script = [(w, i) for i, ln in enumerate(L) for w in ln["text"].split()]
    nrm = lambda w: re.sub(r"[^\wäöüß]", "", w.lower())
    heard = json.loads((P / "assets/words.json").read_text()) if (P / "assets/words.json").exists() else []
    times = [None] * len(script)
    sm = difflib.SequenceMatcher(None, [nrm(w) for w, _ in script], [nrm(h["text"]) for h in heard], autojunk=False)
    for bl in sm.get_matching_blocks():
        for k in range(bl.size):
            h = heard[bl.b + k]; st = h["start"] + O; en = h["end"] + O
            li = script[bl.a + k][1]
            if L[li]["start"] - 0.5 <= st <= L[li]["end"] + 0.5:  # ignore matches in the wrong line
                times[bl.a + k] = (st, en)
    for li, ln in enumerate(L):  # unmatched words: spread over the gaps inside their line by length
        idx = [k for k, (_, i) in enumerate(script) if i == li]
        k = 0
        while k < len(idx):
            if times[idx[k]] is not None:
                k += 1; continue
            j = k
            while j < len(idx) and times[idx[j]] is None:
                j += 1
            a0 = times[idx[k - 1]][1] if k > 0 else ln["start"]
            a1 = times[idx[j]][0] if j < len(idx) else ln["end"]
            run = idx[k:j]; tot = sum(len(script[r][0]) for r in run) or 1; t = a0
            for r in run:
                d = (a1 - a0) * len(script[r][0]) / tot; times[r] = (t, t + d); t += d
            k = j
    for k, (w, li) in enumerate(script):
        st, en = times[k]
        nxt = times[k + 1][0] if k + 1 < len(script) and script[k + 1][1] == li else L[li]["end"]
        groups.append({"text": w, "start": round(st, 3), "end": round(max(st + 0.12, min(nxt, en + 0.35)), 3)})
for ln in ([] if WORDMODE else L):
    chunks, cur = [], []
    for w in ln["text"].split():
        if cur and (len(cur) == 3 or len(" ".join(cur + [w])) > 20):
            chunks.append(cur); cur = []
        cur.append(w)
        if re.search(r"[.:?!,]$", w):
            chunks.append(cur); cur = []
    if cur:
        chunks.append(cur)
    total = sum(len(" ".join(c)) for c in chunks); t = ln["start"]; span = ln["end"] - ln["start"]
    for c in chunks:
        d = span * len(" ".join(c)) / total
        groups.append({"text": " ".join(c), "start": round(t, 3), "end": round(t + d, 3)}); t += d
KEY = {w.lower() for w in T.get("highlight", [])}
cap = lambda text: " ".join(f'<span class="hl">{esc(w)}</span>' if re.sub(r"[^\w'-]", "", w.lower()) in KEY else esc(w) for w in text.split())
CAPTOP, CAPSIZE = (640, 78) if WORDMODE else (1100, 64)
captions = f"""<template>
<style>
#captions{{position:absolute;inset:0}}
#captions .cg{{position:absolute;left:60px;right:200px;top:{CAPTOP}px;text-align:center;font:800 {CAPSIZE}px/1.1 Inter,sans-serif;color:#fff;opacity:0;white-space:nowrap;-webkit-text-stroke:9px #000;paint-order:stroke fill;text-shadow:0 4px 14px #000}}
#captions .hl{{color:{acc}}}
</style>
<div id="captions" data-composition-id="captions" data-width="{W}" data-height="{H}">{"".join(f'<div class="cg" id="cg{i}">{cap(g["text"])}</div>' for i, g in enumerate(groups))}</div>
<script>
{{
const G = {json.dumps(groups)};
const tl = gsap.timeline({{paused:true}});
G.forEach((g,i)=>{{
  const el = "#cg"+i;
  tl.fromTo(el,{{opacity:0,y:14}},{{opacity:1,y:0,duration:0.12,ease:"power2.out"}},g.start);
  tl.to(el,{{opacity:0,duration:0.08,ease:"power2.in"}},Math.max(g.start+0.14,g.end-0.08));
  tl.set(el,{{opacity:0,visibility:"hidden"}},g.end);
}});
window.__timelines["captions"] = tl;
}}
</script>
</template>
"""

# ---------- code-made sounds ----------
SR = 48000
def save(name, x, folder="sfx"):
    (P / f"assets/{folder}").mkdir(parents=True, exist_ok=True)
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    with wave.open(str(P / f"assets/{folder}/{name}.wav"), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32000).astype(np.int16).tobytes())
rng = np.random.default_rng(3)
def lp(x, a):  # one-pole low-pass as a truncated exponential kernel (numpy only)
    k = a * (1 - a) ** np.arange(int(8 / a))
    return np.convolve(x, k)[: len(x)]
t = np.arange(int(0.35 * SR)) / SR
save("knock", np.tanh(1.6 * (np.sin(2 * np.pi * 95 * t) * np.exp(-t * 28) + 0.6 * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 45)
                              + lp(rng.standard_normal(len(t)), 0.15) * np.exp(-t * 60) * 1.5)))
t = np.arange(int(1.1 * SR)) / SR
gate = ((t % 0.55) < 0.38).astype(float)
save("buzz", (np.sign(np.sin(2 * np.pi * 150 * t)) * 0.4 + np.sin(2 * np.pi * 300 * t) * 0.3) * lp(gate, 0.01))
t = np.arange(int(4.0 * SR)) / SR  # ringtone: two soft bell notes, repeated
ring = np.zeros_like(t)
for k0 in np.arange(0, 4, 1.0):
    for dt, f in ((0, 988), (0.18, 1319)):
        m = t >= k0 + dt; tt = t[m] - k0 - dt
        ring[m] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 6) + 0.3 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 9)
save("ring", ring)
t = np.arange(int(4.0 * SR)) / SR  # handle rattle: metal clicks in bursts
rat = np.zeros_like(t)
for k0 in np.arange(0.05, 4, 0.11):
    if np.sin(k0 * 2.1) > -0.3:
        m = t >= k0; tt = t[m] - k0
        rat[m] += (np.sin(2 * np.pi * 2300 * tt) + 0.6 * np.sin(2 * np.pi * 3700 * tt)) * np.exp(-tt * 90)
save("rattle", rat)
t = np.arange(int(2.4 * SR)) / SR
f = 240 + 110 * np.sin(t * 2.1) + 50 * t
cr = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * t)))
save("creak", lp(cr * (rng.random(len(t)) > 0.3), 0.3) * np.minimum(1, t / 0.2) * np.minimum(1, (2.4 - t) / 0.5))
t = np.arange(int(END * SR)) / SR  # drone bed that breathes with the story
dr = (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 58.3 * t) * 0.8 + np.sin(2 * np.pi * 110.7 * t) * 0.3
      + lp(rng.standard_normal(len(t)), 0.02) * 6 * (0.6 + 0.4 * np.sin(t * 0.7)))
hi = np.sin(2 * np.pi * 932 * t) * 0.08 + np.sin(2 * np.pi * 988 * t) * 0.08
pts = [(0, 0.5), (1.4, 0.7)]
for k in ("lightsout", "dark"):
    if k in ev:
        e = L[ev[k]]["end"]
        pts += [(e - 0.2, 0.9), (e + 0.1, 0.0), (e + 0.9, 0.0), (e + 1.6, 0.8)]
pts += [(STING - 0.05, 1.0), (STING + 0.5, 0.5), (LOOP, 0.6), (END, 0.5)]
pts.sort()
env = np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
henv = np.interp(t, [0, STING - 0.01, STING, STING + 0.4, END], [0, 0, 1, 0, 0])
save("drone", (dr * env + hi * henv * 6) * 0.5, "music")
for name in ("heartbeat", "stinger", "whoosh1", "whoosh2"):
    if (SK / f"assets/sfx/{name}.wav").exists():
        shutil.copy(SK / f"assets/sfx/{name}.wav", P / f"assets/sfx/{name}.wav")
def secs(name):
    with wave.open(str(P / f"assets/sfx/{name}.wav")) as w:
        return w.getnframes() / w.getframerate()
sfx = [("knock", k, 1.0) for k in KN] + [("knock", k, 0.8) for k in KN2]
for s in scr:
    if s["type"] in ("lock", "chat"):
        sfx.append(("buzz", s["t0"] - 0.3, 0.6))
    if s["type"] == "call" and s["ta"]:
        sfx.append(("ring", s["t0"], 0.35))
if "lightsout" in ev:
    sfx.append(("heartbeat", L[ev["lightsout"]]["end"] - 0.05, 0.9))
if "handle" in ev:
    sfx.append(("creak", b["handle"] + 0.5, 0.35))
if "rattle" in ev:
    sfx.append(("rattle", b["rattle"], 0.5))
sfx += [("whoosh1", c["t0"] - 0.1, 0.25) for c in cards] + [("whoosh2", c["t"], 0.3) for c in chapters]
if "wardrobe" in ev:
    sfx += [("whoosh2", b["wardrobe"] - 0.1, 0.35), ("creak", b["wardrobe"] + 0.6, 0.6)]
sfx += [("stinger", STING, 0.85)] + ([("whoosh1", b["cta"] - 0.12, 0.35)] if "cta" in ev else [])
sfx = [x for x in sfx if (P / f"assets/sfx/{x[0]}.wav").exists()]
audio = ""
for n, (f, t0, v) in enumerate(sfx):
    d = secs(f)
    if f == "ring":
        d = min(d, next(s["ta"] - s["t0"] for s in scr if s["type"] == "call"))
    audio += f'<audio id="sfx{n}" src="assets/sfx/{f}.wav" data-start="{t0:.2f}" data-duration="{d:.2f}" data-track-index="{3 + n % 3}" data-volume="{v}"></audio>'
audio += f'<audio id="music" src="assets/music/drone.wav" data-start="0" data-duration="{END}" data-track-index="6" data-volume="0.22"></audio>'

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
  <canvas id="three" width="{W}" height="{H}" data-layout-allow-overflow style="position:absolute;left:0;top:0;width:{W}px;height:{H}px"></canvas>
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
desc = (yt.get("description", T["lines"][0]) + "\n\nMusik & Sounds: eigene Produktion.\n\n"
        + " ".join("#" + h for h in yt.get("hashtags", ["shorts"])))
(P / "upload.json").write_text(json.dumps({"title": yt.get("title", T["lines"][0])[:100], "description": desc[:4900],
    "tags": yt.get("tags", []), "made_for_kids": False, "category_id": yt.get("category_id", "24")}, ensure_ascii=False, indent=1))
print("horror3d", END, "s,", len(groups), "captions,", len(sfx), "sfx,", len(scr), "screens")
