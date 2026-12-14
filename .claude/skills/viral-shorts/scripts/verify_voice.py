#!/usr/bin/env python3
"""Compare the spoken lines with a whisper transcript. Prints bad line indexes as '3,7' (empty = all good).

usage: verify_voice.py <project>   (needs assets/lines.json and assets/transcript.json)
Number words / digits are ignored (TTS says 'siebenhundert', whisper writes '700').
"""
import json, re, sys, difflib
from pathlib import Path

P = Path(sys.argv[1]) / "assets"
L = json.loads((P / "lines.json").read_text())
d = json.loads((P / "transcript.json").read_text())
W = d if isinstance(d, list) else d.get("words", [])
NUM = re.compile(r"(null|eins?|zwei|drei|vier|fünf|sechs?|sieb(en)?|acht|neun|zehn|elf|zwölf|zig|ßig|hundert|tausend|million|milliarde|komma)", re.I)


def norm(ws):
    out = []
    for w in ws:
        w = re.sub(r"[^\wäöüß]", "", w.lower())
        if not w or re.search(r"\d", w) or len(NUM.sub("", w).replace("und", "")) < 3:
            continue  # digits and pure number words are skipped on both sides
        out.append(w)
    return out


def close(a, b):
    return difflib.SequenceMatcher(None, a, b).ratio() >= .75


bad = []
for l in L:  # window +-0.4 s: neighbour words at the edges are ignored, only words inside the matched span count
    heard = [w["text"] for w in W if l["start"] - .4 <= (w["start"] + w["end"]) / 2 <= l["end"] + .4]
    e, h = norm(l["text"].split()), norm(heard)
    h = [next((x for x in e if close(x, w)), w) for w in h]  # tolerate small spelling differences
    sm = difflib.SequenceMatcher(None, e, h, autojunk=False)
    blocks = [b for b in sm.get_matching_blocks() if b.size]
    hit = sum(b.size for b in blocks)
    inner = (blocks[-1].b + blocks[-1].size - blocks[0].b - hit) if blocks else 0
    if not e:
        continue
    if hit / len(e) < .8 or inner >= 1:  # words missing/garbled, or an extra word inside the line (stutter)
        bad.append(str(l["i"]))
        print(f"  line {l['i']}: {hit}/{len(e)} words, {inner} extra, heard='{' '.join(heard)}'", file=sys.stderr)
print(",".join(bad))
