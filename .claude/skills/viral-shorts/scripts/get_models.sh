#!/bin/bash
# get_models.sh — free Quaternius 3D models + animations into ~/.cache/models3d (local only:
# the licence allows commercial videos but NOT redistributing the files, so never commit them).
# Google Drive links on quaternius.com hit "quota exceeded"; itch.io works.
set -e
O=${MODELS3D:-$HOME/.cache/models3d}; mkdir -p "$O"
dl() { # dl <itch game url> <dir>
  local G=$1 D=$O/$2 J; J=$(mktemp); mkdir -p "$D"
  [ -n "$(ls "$D"/*.zip 2>/dev/null)" ] && { echo "have $2"; return; }
  curl -s -c $J -b $J -m 30 "$G" -o "$J.g"
  local tok; tok=$(grep -oE 'name="csrf_token" value="[^"]+"' "$J.g" | head -1 | sed 's/.*value="//;s/"$//')
  local U; U=$(curl -s -c $J -b $J -m 30 -X POST --data-urlencode "csrf_token=$tok" "$G/download_url" | python3 -c 'import sys,json;print(json.load(sys.stdin)["url"])')
  curl -s -c $J -b $J -m 30 "$U" -o "$J.d"
  grep -oE 'data-upload_id="[0-9]+"' "$J.d" | grep -oE '[0-9]+' | sort -u | while read id; do
    local f; f=$(curl -s -c $J -b $J -m 30 -X POST --data-urlencode "csrf_token=$tok" "$G/file/$id?source=view_game&as_props=1&after_download_lightbox=true" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("url") or "")')
    [ -n "$f" ] && curl -sL -m 900 -o "$D/$id.zip" "$f" && (cd "$D" && unzip -oq "$id.zip") && echo "ok $2/$id"
  done
}
dl https://quaternius.itch.io/universal-animation-library ual        # 43 clips (Idle, Crouch, Walk, Hit, Death…)
dl https://quaternius.itch.io/universal-base-characters ubc          # rigged humans + hair, same rig as ual
dl https://quaternius.itch.io/bestiary-dungeon-monsters-kit bestiary # monsters (static GLB, no clips)
# three r149 has no examples/js: use the r147 non-module loader (works with the r149 core)
if [ ! -f "$O/three/GLTFLoader.js" ]; then
  mkdir -p "$O/three"; T=$(mktemp)
  curl -sL https://registry.npmjs.org/three/-/three-0.147.0.tgz -o "$T"
  tar xzf "$T" -C "$O/three" --strip-components=4 package/examples/js/loaders/GLTFLoader.js package/examples/js/utils/SkeletonUtils.js
fi
echo "models in $O"
