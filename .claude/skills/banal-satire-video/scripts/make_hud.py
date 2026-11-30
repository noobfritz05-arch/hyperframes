import re, json, subprocess, sys
proj, align, cfgf = sys.argv[1], sys.argv[2], sys.argv[3]
cfg = json.load(open(cfgf))
OFF, LEAD = 0.2, 0.04
W = json.load(open(align))
rows = []
for i, (w, a, b, last) in enumerate(W):
    s = a + OFF - LEAD
    e = (b + OFF) if last else (W[i + 1][1] + OFF - LEAD)  # hide exactly when the next word shows
    rows.append((w, round(s, 2), round(e - s, 2)))
h = open(f'{proj}/compositions/hud.html').read()
red = set(cfg['red'])
slang = set(cfg.get('slang', []))  # yellow exclamation words (Digga, Bro, Sheesh …)
cls = lambda i: " red" if i in red else (" slang" if i in slang else "")
divs = '\n'.join(f'    <div class="w{cls(i)}" id="w{i}">{w}</div>' for i, (w, a, d) in enumerate(rows))
h = re.sub(r'(    <div class="w[^\n]*</div>\n)+', divs + '\n', h)
js = '\n'.join(f'    word("#w{i}", {a}, {d});' for i, (w, a, d) in enumerate(rows))
h = re.sub(r'(    word\("#w\d+"[^\n]*\n)+', js + '\n', h)
# level badges (long format): [[start, end, "LEVEL 1 VON 3", "GREIFARM"], ...]
h = re.sub(r'    <div class="bd"[^\n]*\n', '', h)
h = re.sub(r'    badge\("#bd\d+"[^\n]*\n', '', h)
bds = cfg.get('badges', [])
h = h.replace('    <!-- badges -->\n', '    <!-- badges -->\n' + ''.join(f'    <div class="bd" id="bd{i}"><div class="k">{k}</div><div class="t">{t}</div></div>\n' for i, (a, b, k, t) in enumerate(bds)))
h = h.replace('    // badges\n', '    // badges\n' + ''.join(f'    badge("#bd{i}", {a}, {b});\n' for i, (a, b, k, t) in enumerate(bds)))
# impact flashes (white frame that fades in 0.14 s) on the big hits: "flashes": [6.62, 12.9]
h = re.sub(r'    flash\([0-9.]+\);\n', '', h)
h = h.replace('    // flashes\n', '    // flashes\n' + ''.join(f'    flash({a});\n' for a in cfg.get('flashes', [])))
for k in ('ic1', 'ic2', 'ic3'):  # icons missing from the config are removed (long format)
    if k not in cfg['icons']:
        h = re.sub(rf'    <svg class="ic" id="{k}"[^\n]*\n', '', h)
        h = re.sub(rf'    icon\("#{k}"[^\n]*\n', '', h)
for k, (a, b) in cfg['icons'].items():
    h = re.sub(rf'icon\("#{k}", [0-9.]+, [0-9.]+\);', f'icon("#{k}", {a}, {b});', h)
h = re.sub(r'duration: 0.25, ease: "none" \}, [0-9.]+\);', f'duration: 0.25, ease: "none" }}, {cfg["black"]});', h)
open(f'{proj}/compositions/hud.html', 'w').write(h)
r = open(f'{proj}/index.html').read()
r = re.sub(r'data-duration="[0-9.]+"', f'data-duration="{cfg["dur"]}"', r)
r = re.sub(r'\n      <audio id="sfx\d+"[^\n]*', '', r)
dur = lambda f: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
vd = dur(f'{proj}/assets/audio/voice.wav')
r = re.sub(r'<audio id="voice" src="assets/audio/voice.wav" data-start="0.2" data-duration="[0-9.]+"', f'<audio id="voice" src="assets/audio/voice.wav" data-start="0.2" data-duration="{round(vd, 2)}"', r)
lanes, rowsA = [], []  # first free lane from track 4 up, so no two audible clips share a Studio lane
for i, (n, t, v) in enumerate(cfg['sfx']):
    d = round(min(dur(f"{proj}/assets/audio/{n}.mp3"), cfg["dur"] - t), 2)
    lane = next((k for k, end in enumerate(lanes) if end <= t), len(lanes))
    if lane == len(lanes): lanes.append(0)
    lanes[lane] = t + d
    rowsA.append(f'      <audio id="sfx{i}" src="assets/audio/{n}.mp3" data-start="{t}" data-duration="{d}" data-track-index="{4 + lane}" data-volume="{v}"></audio>')
aud = '\n'.join(rowsA)
r = r.replace('    </div>\n    <script>', aud + '\n    </div>\n    <script>', 1)
open(f'{proj}/index.html', 'w').write(r)
for x in rows: print(x)
