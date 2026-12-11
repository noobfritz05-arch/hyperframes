---
name: ball-ringe-video
description: Make a TikTok "ball escapes N rings" video (vertical 1080×1920) from a song the user sends: steered neon ball, spiral of rings with openings, countdown in the middle, music muffled while trapped and opening like a remix drop when the ball escapes. Use when the user asks for a Ball-/Ringe-/"ball escape rings" video or names this skill.
---

# Ball-Ringe-Video (sparsam)

Talk German. Do NOT read the scripts; just run them. One command does everything:

```bash
SK=/home/user/hyperframes/.claude/skills/ball-ringe-video/scripts
$SK/make.sh <song.mp4|.mp3|.wav> /home/user/<name>.mp4 [dur=38] [start=0] [N=1000] [title="1000 RINGE"] [sub="schafft er es raus?"] [outro=FREI]
```

- Song from TikTok/screen recording: cut the TikTok end card with `dur=` (it is ~3–4 s; look at where the music stops if unsure).
- Cheap check first (optional): same command with `/tmp/…/sheet.png` instead of `.mp4` → 8-frame strip (~0.3k tokens to view).
- Output line `sim: … gapBounces=0 dropDelay=[…]` must show `rings=N/N` and `gapBounces=0`; otherwise retry with `seed=` 1..20.
- Drops are placed automatically on bars (bpm/downbeat detected). Override: `phases="5.2,10.1;12.6,15.0"` (seconds, open runs; last run ends the rings → outro "FREI" + visualizer) or `bpm=` / `ph=` (first downbeat, s).
- Full render ≈ 2.5 min for 38 s: run it in the background, then send the mp4 with SendUserFile.

Music: never download songs (YouTube etc.); only use files the user sends.
