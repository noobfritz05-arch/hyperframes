"""Progress bar for a running render: python3 progress.py <render.log> [<out.mp4>]
Reads the @hf-progress lines that `hyperframes render` prints and draws one bar line.
Use it whenever the user asks how far a video is (they like the bar)."""
import os, re, sys
log = open(sys.argv[1], errors="ignore").read()[-4000:]
out = sys.argv[2] if len(sys.argv) > 2 else ""
if out and os.path.exists(out):
    print("[████████████████████████] 100 %  fertig"); sys.exit()
m = re.findall(r'"code":"(\w+)","done":(\d+),"total":(\d+)', log)
if not m:
    print("[░░░░░░░░░░░░░░░░░░░░░░░░] 0 %  startet …"); sys.exit()
code, d, n = m[-1]; d, n = int(d), int(n)
p = d / n if code == "capture" else 1.0
f = round(p * 24)
phase = {"capture": "Bilder", "encode": "kodieren", "mux": "Ton mischen"}.get(code, code)
print(f"[{'█' * f}{'░' * (24 - f)}] {p * 100:.0f} %  ({d}/{n} {phase})")
