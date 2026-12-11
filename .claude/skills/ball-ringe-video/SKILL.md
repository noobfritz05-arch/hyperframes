---
name: ball-ringe-video
description: Make a TikTok "ball escapes N rings" video (vertical 1080×1920) from a song the user sends: neon ball bouncing through a spiral of rings with openings, countdown in the middle, music muffled while trapped and opening when the ball escapes. Use when the user asks for a Ball-/Ringe-/"ball escape rings" video or names this skill.
---

# Ball-Ringe-Video (sparsam)

Talk German. Do NOT read the scripts; just run them. One command does everything:

```bash
SK=/home/user/hyperframes/.claude/skills/ball-ringe-video/scripts
$SK/make.sh <song.mp4|.mp3|.wav> /home/user/<name>.mp4 start=<s> dur=<30–40> [phases="s,e;s,e"] [seed=1..20] [hue= drift= swing=]
```

User taste (keep it): natural physics (no rails), NO extra sounds (no boom/riser), NO end text — the counter just runs to 0 and the video ends. Ring count is automatic.

1. Pick the most exciting 30–40 s yourself (build-up → chorus/drop). Find section times cheaply: a 1/2 s-fps frame strip of a lyrics video, or per-second RMS of the audio. Cut TikTok end cards via `dur`.
2. `phases` = seconds (relative to `start`) where the ball may escape and the music opens: short teaser in the pre-chorus, long run from the chorus downbeat, a short trapped gap, last phase to the clip end. Without `phases` they are auto-placed on bars (detected bpm/downbeat is printed).
3. Preview first: target `…/sheet.png` (8 small frames). Output `sim: … escapesInDrops=100% firstEscapeDelay=[≈0…]` → good; else try another `seed=`.
4. Colours: default rainbow; matching the song looks better, e.g. red neon `hue=335 drift=0.012 swing=45`, cyan/purple `hue=185`.
5. Full render ≈ 3 min for 40 s: run in background, then SendUserFile.

Music: never download songs (YouTube etc.); only use files the user sends.
