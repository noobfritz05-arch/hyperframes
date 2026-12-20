#!/usr/bin/env python3
"""Add the house film look to a built index.html: animated film grain (deterministic, 24 fps) + colour grade.
Usage from a build script:  from film_look import add_look;  src = add_look(src, duration, grade="cold"|"warm"|"neon")
Idempotent: an existing look block is replaced."""
import re

GRADES = {
    "cold": "linear-gradient(180deg, rgba(20,40,80,.30), rgba(0,0,0,0) 35%, rgba(0,0,0,0) 65%, rgba(10,20,50,.45))",
    "warm": "linear-gradient(180deg, rgba(120,70,20,.28), rgba(0,0,0,0) 35%, rgba(0,0,0,0) 65%, rgba(60,30,5,.45))",
    "neon": "linear-gradient(180deg, rgba(90,20,120,.30), rgba(0,0,0,0) 35%, rgba(0,0,0,0) 65%, rgba(20,60,90,.40))",
}

def add_look(src: str, D: float, grade: str = "cold", grain: float = 0.16) -> str:
    src = re.sub(r"\s*<!--LOOK-->.*?<!--/LOOK-->", "", src, flags=re.S)
    src = re.sub(r"\s*/\*LOOK\*/.*?/\*/LOOK\*/", "", src, flags=re.S)
    div = (f'\n      <!--LOOK--><div id="grade" class="clip" data-start="0" data-duration="{D}" data-track-index="23" style="position:absolute;inset:0;z-index:3;pointer-events:none;'
           f'background:{GRADES[grade]};mix-blend-mode:multiply"></div>'
           f'<div id="grainwrap" class="clip" data-start="0" data-duration="{D}" data-track-index="22" style="position:absolute;inset:0;z-index:7;pointer-events:none;overflow:hidden;opacity:{grain};mix-blend-mode:overlay">'
           '<canvas id="grain" width="640" height="1100" style="position:absolute;left:-120px;top:-120px;width:1320px;height:2160px"></canvas></div><!--/LOOK-->')
    src = src.replace('\n      <div id="caps"', div + '\n      <div id="caps"', 1)
    js = ('/*LOOK*/(function () { const c = document.getElementById("grain"), g = c.getContext("2d"), im = g.createImageData(640, 1100); let s = 7;'
          ' for (let i = 0; i < im.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 256; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); })();\n'
          f'      tl.fromTo("#grain", {{ x: 0, y: 0 }}, {{ x: 2400, y: 2400, duration: {D}, ease: "none", immediateRender: false, modifiers: {{'
          f' x: (x) => {{ const f = Math.floor(parseFloat(x) / 2400 * {D} * 24); return (((f * 7919) % 211) - 105) + "px"; }},'
          f' y: (y) => {{ const f = Math.floor(parseFloat(y) / 2400 * {D} * 24); return (((f * 104729) % 199) - 99) + "px"; }} }} }}, 0);/*/LOOK*/\n      ')
    src = src.replace('window.__timelines["main"] = tl;', js + 'window.__timelines["main"] = tl;', 1)
    return src
