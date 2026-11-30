"""Draft shot cuts and hud_cfg.json from align.json.

Usage: python3 plan_shots.py <align.json> [<project>/hud_cfg.json] [cuts]
cuts = first words of shots 2-5, comma separated (e.g. "nur,Stell,Denn,in"); any other number of cuts
is the long format (s2..sN, hud_cfg without icons). Without it the
"Wusstest du" pattern is used, else the spoken pauses with "Denn" as shot 4.
Prints window.__kShots and the word list with indices; with a second argument it also
writes a hud_cfg.json draft (icons, black, dur, default SFX on every cut, red = the overkill words).
Shots: 1 "Wusstest du … musst," (overkill) · 2 "wenn …?" · 3 imperative · 4 "Denn …" · 5 last clause.
"""
import json, re, sys
OFF = 0.2  # voice starts at 0.2 s
W = json.load(open(sys.argv[1]))
words = [w[0] for w in W]
low = [re.sub(r'[^a-zäöüß]', '', w.lower()) for w in words]
def first(pred, start=0):
    for i in range(start, len(words)):
        if pred(i): return i
    raise SystemExit(f"could not find a shot start after word {start}: check the sentence format")
cuts = [c for c in (sys.argv[3].split(',') if len(sys.argv) > 3 else []) if c]
if cuts:  # explicit first words of shots 2-5, matched in order
    idx, at = [], 1
    for c in cuts:
        cc = re.sub(r'[^a-zäöüß]', '', c.lower())
        at = first(lambda i, cc=cc: low[i] == cc, at)
        idx.append(at); at += 1
    if len(idx) != 4:  # long format: any number of shots, plain s2..sN, no 5-shot hud draft
        t = lambda i: round(W[i][1] + OFF, 2)
        dur = round(W[-1][2] + OFF + 0.8, 1)
        print("window.__kShots = { " + ", ".join(f"s{k + 2}: {t(i)}" for k, i in enumerate(idx)) + f" }};  // dur {dur}")
        print('  '.join(f'{i}:{w}' for i, w in enumerate(words)))
        if len(sys.argv) > 2 and sys.argv[2]:
            cuts_t = [t(i) for i in idx]
            cfg = {"red": [], "icons": {}, "black": round(dur - 0.25, 2), "dur": dur,
                   "sfx": [["pop", 0.05, 0.3]] + [["whoosh-short", round(x - 0.03, 2), 0.3] for x in cuts_t]}
            json.dump(cfg, open(sys.argv[2], 'w'))
            print('wrote', sys.argv[2], '(long format: set red words, big SFX and level badges by hand)')
        raise SystemExit(0)
    i2, i3, i4, i5 = idx
else:
    try:  # "Wusstest du, dass … musst, wenn …? … . Denn …, … hingegen …"
        i2 = first(lambda i: low[i] == 'wenn', 1)
        i3 = first(lambda i: words[i - 1].endswith('?'), i2 + 1)
        i4 = first(lambda i: low[i] == 'denn', i3)
        i5 = first(lambda i: W[i - 1][3] and re.search(r'[,–-]$', words[i - 1]) is not None or words[i - 1] in ('–', '-'), i4 + 1)
    except SystemExit:  # any other hook: use the spoken pauses, "Denn" as shot 4
        starts = [i for i in range(1, len(words)) if W[i - 1][3]]
        i4 = first(lambda i: low[i] == 'denn', 1)
        before = [i for i in starts if i < i4]
        after = [i for i in starts if i > i4]
        i3 = before[-1] if before else i4 - 3
        i2 = before[-2] if len(before) > 1 else max(1, i3 - 4)
        i5 = after[0] if after else len(words) - 3
t = lambda i: round(W[i][1] + OFF, 2)
s2, s3, s4, s5 = t(i2), t(i3), t(i4), t(i5)
dur = round(W[-1][2] + OFF + 0.6, 1)
print(f"window.__kShots = {{ s2: {s2}, s3: {s3}, s4: {s4}, s5: {s5} }};  // dur {dur}")
# overkill words: between "nicht"/"keinen"/"kein" and "musst"
# the overkill clause ends at its verb (musst / brauchst / sollst …) or right before "wenn"
verbs = ('musst', 'brauchst', 'sollst', 'solltest', 'kannst')
im = next((i for i in range(i2) if low[i] in verbs), i2)
ik = max([i for i in range(im) if low[i] in ('nicht', 'keinen', 'kein', 'keine')] or [0])
red = list(range(ik + 1, im)) if ik else []
red = [i for i in red if low[i] not in ('die', 'der', 'das', 'den', 'dem', 'einen', 'eine', 'ganze')] or red
print('red (overkill words):', [words[i] for i in red], red)
print('  '.join(f'{i}:{w}' for i, w in enumerate(words)))
if len(sys.argv) > 2 and sys.argv[2]:
    cfg = {"red": red,
           "icons": {"ic2": [0.3, s2], "ic1": [round(s3 + 0.05, 2), s4], "ic3": [round(s5 + 0.05, 2), dur]},
           "black": round(dur - 0.25, 2), "dur": dur,
           "sfx": [["pop", 0.05, 0.3]] + [["whoosh-short", round(x - 0.03, 2), 0.3] for x in (s2, s3, s4, s5)]
                  + [["ping", round(s3 + 0.12, 2), 0.45], ["impact-bass-1", round(s4 + 0.3, 2), 0.4], ["chime", round(s5 + 0.12, 2), 0.4]]}
    json.dump(cfg, open(sys.argv[2], 'w'))
    print('wrote', sys.argv[2], '(add a big SFX on the stressed word of shot 1 and shot 4)')
