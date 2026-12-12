#!/usr/bin/env bash
# make.sh <song (audio or video)> <out.mp4|out.png> [start=S] [dur=S] [speed=1.1] [punch=1] [N=1000] [title=..] [sub=..] [outro=..] [phases="s,e;s,e"] [bpm=..]
# out.png = cheap 8-frame preview sheet instead of the full render.
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"; IN="$1"; OUT="$(realpath -m "$2")"; shift 2
START=0; DUR=""; SPEED=""; PUNCH=""; ARGS=()
for a in "$@"; do case "$a" in start=*) START="${a#start=}";; speed=*) SPEED="${a#speed=}";; punch=*) PUNCH="${a#punch=}";; dur=*) DUR="${a#dur=}";; *) ARGS+=("$a");; esac; done
W="${BALL_WORK:-$(mktemp -d)}"; mkdir -p "$W"
ffmpeg -v error -y -ss "$START" ${DUR:+-t "$DUR"} -i "$IN" -vn -ac 2 -ar 44100 "$W/full.wav"
# optional TikTok-style remix: speed= (sped up, pitch follows, e.g. 1.1) and punch=1 (bass, glue compression, wider, limiter)
FX=""; [ -n "$SPEED" ] && FX="asetrate=44100*$SPEED,aresample=44100"
[ -n "$PUNCH" ] && FX="${FX:+$FX,}bass=g=3:f=90,acompressor=threshold=-16dB:ratio=3:attack=8:release=120:makeup=2,extrastereo=m=1.25,alimiter=limit=0.95"
if [ -n "$FX" ]; then ffmpeg -v error -y -i "$W/full.wav" -af "$FX" -ar 44100 "$W/fx.wav" && mv "$W/fx.wav" "$W/full.wav"; fi
ffmpeg -v error -y -i "$W/full.wav" -af "lowpass=f=1500,lowpass=f=1500,equalizer=f=1100:t=q:w=1.2:g=4,bass=g=2,aecho=0.8:0.6:50:0.08" "$W/lp1.wav"
ffmpeg -v error -y -i "$W/full.wav" -af "lowpass=f=4000,equalizer=f=1100:t=q:w=1.2:g=2" "$W/lp2.wav"
python3 "$D/analyze.py" "$W/full.wav" "$W/params.json" "${ARGS[@]}"
node "$D/events.js" "$W"
python3 "$D/mix.py" "$W"
node "$D/render.js" "$W" "$OUT"
echo "work: $W"
