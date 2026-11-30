#!/usr/bin/env bash
# Trim silence, normalise, transcribe (word times) and align a voice take.
# Usage: prep_voice.sh <dir-with-all.wav> "<exact sentence>"
set -euo pipefail
D="$1"; TEXT="$2"; HERE="$(cd "$(dirname "$0")" && pwd)"
ffmpeg -v error -y -i "$D/all.wav" -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-15:TP=-1.5" -ar 44100 "$D/all_t.wav"
ffmpeg -v error -y -i "$D/all_t.wav" -ar 16000 -ac 1 "$D/a16.wav"
(cd "$D" && npx hyperframes transcribe a16.wav -e whisper -m small -l de --json >/dev/null)
python3 -I "$HERE/align.py" "$D/all_t.wav" "$D/transcript.json" "$TEXT" > "$D/align.json"
python3 -I -c "import json,sys;[print(f'{w:14s} {a:5.2f}-{b:5.2f}{\" |\" if e else \"\"}') for w,a,b,e in json.load(open(sys.argv[1]))]" "$D/align.json"
