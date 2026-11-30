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
divs = '\n'.join(f'    <div class="w{" red" if i in red else ""}" id="w{i}">{w}</div>' for i, (w, a, d) in enumerate(rows))
h = re.sub(r'(    <div class="w[^\n]*</div>\n)+', divs + '\n', h)
js = '\n'.join(f'    word("#w{i}", {a}, {d});' for i, (w, a, d) in enumerate(rows))
h = re.sub(r'(    word\("#w\d+"[^\n]*\n)+', js + '\n', h)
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
aud = '\n'.join(f'      <audio id="sfx{i}" src="assets/audio/{n}.mp3" data-start="{t}" data-duration="{round(min(dur(f"{proj}/assets/audio/{n}.mp3"), cfg["dur"] - t), 2)}" data-track-index="{4 + i % 3}" data-volume="{v}"></audio>' for i, (n, t, v) in enumerate(cfg['sfx']))
r = r.replace('    </div>\n    <script>', aud + '\n    </div>\n    <script>', 1)
open(f'{proj}/index.html', 'w').write(r)
for x in rows: print(x)
