#!/usr/bin/env bash
# One command: topic.json -> checked, rendered Short + upload.json. Prints only short status lines.
# usage: make_short.sh <topic.json> <project_dir>
#   VOICE=skip   reuse assets/voice.wav + lines.json (only re-build/render after a visual change)
set -euo pipefail
SK="$(cd "$(dirname "$0")/.." && pwd)"; S="$SK/scripts"
TOPIC="$(realpath "$1")"; P="$(realpath -m "$2")"
HF="npx -y hyperframes@${HF_VERSION:-0.10.44}"
VENV="${VENV:-$HOME/.cache/viral-shorts/venv}"; PY="$VENV/bin/python"
step() { echo "• $*"; }
if [ ! -f "$P/hyperframes.json" ]; then  # init needs a missing or empty folder
  step "init project"; mkdir -p "$(dirname "$P")"; [ -d "$P" ] && rmdir "$P" 2>/dev/null
  (cd "$(dirname "$P")" && $HF init "$(basename "$P")" --skip-skills >/tmp/viral-shorts-init.log 2>&1) || { cat /tmp/viral-shorts-init.log; exit 1; }
fi
LOG="$P/.make.log"; : >"$LOG"
mkdir -p "$P/assets" "$P/compositions"; cp "$TOPIC" "$P/topic.json"

if [ "${VOICE:-}" != "skip" ]; then
  [ -x "$PY" ] || { step "voice env (one-time, ~3 min)"; bash "$S/setup_voice_env.sh" "$VENV" >>"$LOG" 2>&1; }
  step "voice"; "$PY" "$S/voice.py" "$P" >>"$LOG" 2>&1
  for round in 1 2; do
    (cd "$P" && $HF transcribe assets/voice.wav --model small --language de --json >>"$LOG" 2>&1)
    BAD="$(python3 "$S/verify_voice.py" "$P" 2>>"$LOG")"
    [ -z "$BAD" ] && { step "voice verified"; break; }
    step "re-speak lines $BAD (round $round)"; "$PY" "$S/voice.py" "$P" --only "$BAD" --seed $((round * 100)) >>"$LOG" 2>&1
  done
  [ -n "${BAD:-}" ] && (cd "$P" && $HF transcribe assets/voice.wav --model small --language de --json >>"$LOG" 2>&1) && \
    BAD="$(python3 "$S/verify_voice.py" "$P" 2>>"$LOG")" && [ -n "$BAD" ] && step "WARN lines still unclear: $BAD (see $LOG)"
  [ -f "$P/assets/transcript.json" ] && mv "$P/assets/transcript.json" "$P/assets/words.json"  # word timings for captions
fi

TPL="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1])).get("template","ranking"))' "$P/topic.json")"
[ "$TPL" = horror3d ] || { step "images"; python3 "$S/images.py" "$P" 2>>"$LOG" | tr "\n" " "; echo; }
[ "${MUSIC:-on}" = off ] || [ "$TPL" = horror3d ] || { step "music"; python3 "$S/make_music.py" "$P"; }
B=build.py; [ "$TPL" = race3d ] && B=build_race3d.py; [ "$TPL" = horror3d ] && B=build_horror.py
step "build"; python3 "$S/$B" "$P" | tail -1
(cd "$P" && $HF lint >>"$LOG" 2>&1) || { echo "lint failed, see $LOG"; exit 1; }
(cd "$P" && $HF check --json >>"$LOG" 2>&1) || true
python3 "$S/summarize_check.py" "$P" || { echo "fix the errors above, then: VOICE=skip $0 $*"; exit 1; }

OUT="$P/renders/short.mp4"; mkdir -p "$P/renders"
step "render"; (cd "$P" && $HF render --quality delivery --output "$OUT" >>"$LOG" 2>&1)
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
I=$(ffmpeg -i "$OUT" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
ffmpeg -y -loglevel error -i "$OUT" -frames:v 1 -vf scale=270:-1 "$P/renders/frame0.jpg"
echo "DONE $OUT  ${D%.*}s  ${I} LUFS  bytes=$(wc -c <"$OUT")  meta=$P/upload.json"
