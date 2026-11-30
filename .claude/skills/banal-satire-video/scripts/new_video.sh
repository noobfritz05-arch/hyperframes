#!/usr/bin/env bash
# One command from sentence to a ready-to-build project:
#   new_video.sh <project-dir> "<hook … . … einfach … . Denn …, … hingegen …>" ["first words of shots 2-5"]
# Env: VENV (python venv with qwen-tts; default ./vbenv), VOICEBOX_DIR.
# Makes the project from the template, speaks the sentence in the cloned voice (one take, fixed
# seed), aligns words, copies the voice, drafts hud_cfg.json + shot cuts and applies the captions.
set -euo pipefail
P="$1"; TEXT="$2"; CUTS="${3:-}"; HERE="$(cd "$(dirname "$0")" && pwd)"; SK="$(dirname "$HERE")"
VENV="${VENV:-./vbenv}"
[ -e "$P" ] && { echo "$P exists"; exit 1; }
cp -r "$SK/template" "$P"
python3 -I "$HERE/make_sfx.py" "$P/assets/audio" >/dev/null  # comedy SFX kit (boing, shatter, rip, …)
mkdir -p "$P/voice"
"$VENV/bin/python" "$HERE/clone_voice.py" "$P/voice/all.wav" "$TEXT"
"$HERE/prep_voice.sh" "$P/voice" "$TEXT"
cp "$P/voice/all_t.wav" "$P/assets/audio/voice.wav"
python3 -I "$HERE/plan_shots.py" "$P/voice/align.json" "$P/hud_cfg.json" "$CUTS"
python3 -I "$HERE/make_hud.py" "$P" "$P/voice/align.json" "$P/hud_cfg.json" >/dev/null
echo "Next: put the __kShots line above into $P/compositions/world.html, write lib/sets.part.js, then"
echo "  cat lib/base.part.js lib/props.part.js lib/sets.part.js > lib/build.js"
