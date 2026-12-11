#!/usr/bin/env bash
# make.sh <song (audio or video)> <out.mp4|out.png> [start=S] [dur=S] [N=1000] [title=..] [sub=..] [outro=..] [phases="s,e;s,e"] [bpm=..]
# out.png = cheap 8-frame preview sheet instead of the full render.
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"; IN="$1"; OUT="$(realpath -m "$2")"; shift 2
START=0; DUR=""; ARGS=()
for a in "$@"; do case "$a" in start=*) START="${a#start=}";; dur=*) DUR="${a#dur=}";; *) ARGS+=("$a");; esac; done
W="${BALL_WORK:-$(mktemp -d)}"; mkdir -p "$W"
ffmpeg -v error -y -ss "$START" ${DUR:+-t "$DUR"} -i "$IN" -vn -ac 2 -ar 44100 "$W/full.wav"
ffmpeg -v error -y -i "$W/full.wav" -af "lowpass=f=1500,lowpass=f=1500,equalizer=f=1100:t=q:w=1.2:g=4,bass=g=2,aecho=0.8:0.6:50:0.08" "$W/lp1.wav"
ffmpeg -v error -y -i "$W/full.wav" -af "lowpass=f=4000,equalizer=f=1100:t=q:w=1.2:g=2" "$W/lp2.wav"
python3 "$D/analyze.py" "$W/full.wav" "$W/params.json" "${ARGS[@]}"
node "$D/events.js" "$W"
python3 "$D/mix.py" "$W"
node "$D/render.js" "$W" "$OUT"
echo "work: $W"
