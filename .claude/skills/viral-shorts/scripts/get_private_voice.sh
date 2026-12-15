#!/bin/bash
# get_private_voice.sh — fetch the user's own story voice (kanalstimme_story.wav/.txt) from the private repo
# noobfritz05-arch/shorts-kanal-privat into assets/voice/ (never commit it here: this repo is public).
set -e
SK=$(cd "$(dirname "$0")/.." && pwd); D=${PRIVATE_REPO_DIR:-$HOME/shorts-kanal-privat}
[ -f "$SK/assets/voice/kanalstimme_story.wav" ] && exit 0
[ -d "$D/.git" ] || git clone --depth 1 https://github.com/noobfritz05-arch/shorts-kanal-privat "$D"
cp "$D/voice/kanalstimme_story.wav" "$D/voice/kanalstimme_story.txt" "$SK/assets/voice/"
echo "story voice copied from $D"
