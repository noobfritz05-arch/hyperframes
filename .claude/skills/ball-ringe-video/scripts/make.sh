#!/usr/bin/env bash
# make.sh <song (audio or video)> <out.mp4|out.png> [start=S] [dur=S] [N=1000] [title=..] [sub=..] [outro=..] [phases="s,e;s,e"] [bpm=..]
# out.png = cheap 8-frame preview sheet instead of the full render.
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"; IN="$1"; OUT="$(realpath -m "$2")"; shift 2
START=0; DUR=""; ARGS=()
for a in "$@"; do case "$a" in start=*) START="${a#start=}";; dur=*) DUR="${a#dur=}";; *) ARGS+=("$a");; esac; done
W="${BALL_WORK:-$(mktemp -d)}"; mkdir -p "$W"
ffmpeg -v error -y -ss "$START" ${DUR:+-t "$DUR"} -i "$IN" -vn -ac 2 -ar 44100 "$W/full.wav"
ffmpeg -v error -y -i "$W/full.wav" -af "lowpass=f=650,lowpass=f=650,aecho=0.8:0.75:70|130:0.22|0.15,bass=g=2" "$W/lp1.wav"
ffmpeg -v error -y -i "$W/full.wav" -af "lowpass=f=2200,aecho=0.8:0.8:70:0.12" "$W/lp2.wav"
python3 "$D/analyze.py" "$W/full.wav" "$W/params.json" "${ARGS[@]}"
node "$D/events.js" "$W"
python3 "$D/mix.py" "$W"
node "$D/render.js" "$W" "$OUT"
echo "work: $W"
