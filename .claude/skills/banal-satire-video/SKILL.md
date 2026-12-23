---
name: banal-satire-video
description: 'ONLY when the user explicitly asks for this skill by name – e.g. "/banal-satire-video", "benutze den Satire-Skill", "mit dem Satire-Skill", "banal-satire-video". Then: make a short German low-poly 3D TikTok video (satire or story) with the cloned narrator voice, word-synced captions and the house character. Do NOT use it for any other video, animation or TikTok request, even similar ones; without an explicit mention, use the normal tools.'
metadata:
  internal: true
---

# Banal 3D TikTok video (compact start page)

Talk German. Two modes:

- **sparsam** (default when the user says „sparsam“/„spar“, or asks to save usage): follow ONLY this page. Do not open other docs.
- **voll** (otherwise): first read `references/full-guide.md`, then `references/learnings.md`.

## Sparsam: the whole loop

`SK=.claude/skills/banal-satire-video`, venv `VENV` (once: `$SK/scripts/setup_voice_env.sh <venv>`).

1. `$SK/scripts/sync_skill.sh pull`.
2. Text: 6–8 short sentences (≤ 9 words), hook first (question/warning/strong word, never „Warte aufs Ende“), absurd overkill, normal fix with „einfach“, „Denn …“, last word = punchline that calls back the hook. No „hingegen nicht“. One `text_check.py "<text>"` run.
3. `VENV=… $SK/scripts/new_video.sh <proj> "<text>" "<first words of shots 2–5>"` → voice (locked, one take), captions, `__kShots`.
4. Copy the closest example (`examples/*/sets.part.js` + `world.html`) and change only what differs. Props: `$SK/template/lib/props.part.js` (`prop*`). Build: `cat lib/base.part.js lib/props.part.js lib/sets.part.js > lib/build.js`.
5. Rules: hero = `makeChar` (do not change hair/face); `keepOut`/`stand` after posing; hands via `reachArm`; nothing inside anything; each set within ±14 m of its x offset; scrolling props never on the camera side; camera 4–6 m for a full figure (portrait is narrow); props that leave through a door are narrower than it.
6. `NODE_PATH=$(npm root -g) node $SK/scripts/check_frames.mjs <proj> 0.25` until no CUT/HIDDEN (FEET ok). Then ONE `npx hyperframes snapshot --at <one per shot>` round; fix only what is visibly wrong.
7. Render in background: `npx hyperframes render -o <out>.mp4 > <log> 2>&1`; progress: `python3 $SK/scripts/progress.py <log> <out>`. One contact sheet before sending.
8. Skip graphics upgrades and skill upkeep in sparsam mode, except a one-line note in `references/learnings.md` if something new broke (then commit + `sync_skill.sh publish`).
