---
name: ball-ringe-video
description: Make a TikTok "ball escapes N rings" video (vertical 1080×1920) from a song the user sends: small colour-cycling ball in a dense field of fine colourful rings with jagged openings, countdown in the middle, music muffled while trapped and opening exactly on the beat when the ball drills through. Use when the user asks for a Ball-/Ringe-/"ball escape rings" video or names this skill.
---

# Ball-Ringe-Video (sparsam)

Talk German. Do NOT read the scripts; just run them. One command does everything:

```bash
SK=/home/user/hyperframes/.claude/skills/ball-ringe-video/scripts
$SK/make.sh <song.mp4|.mp3|.wav> /home/user/<name>.mp4 start=<s> dur=<30–40> [phases="s,e;s,e"] [N=2000] [hue=222 sat=18] [speed=1.1 punch=1]
```

How it works (no need to read code): between drops the openings are elsewhere (the wedge jumps after each drop) and the ball bounces only on full rings; it is steered to hit the opening exactly at each drop start, drills out (~80 rings/s, field glows, music opens with a ~10 ms cut) and stops on full rings at the drop end (music closes). Seed is auto-picked for tightest timing. Muffled = soft (~1.5 kHz + voice boost, lyrics stay understandable, auto-gain keeps it at ~60 % of the song level so quiet breaks never sound like the music stopped); music fades out smoothly over the last 2.5 s (`fade=`); let the last drop end ~1.5 s before the clip end. No extra sounds, NO text at start or end (title= only if the user asks): counter hits 0 at the end of the last drop, then fade.

1. Pick the most exciting 30–40 s (pre-chorus → chorus → hook/riff). Find sections cheaply: 1 frame / 2 s strip of a lyrics video (crop to the lyrics), or per-second RMS. Cut TikTok end cards via `dur`.
2. `phases` (seconds relative to `start`, ON BAR LINES): make.sh prints `bpm` + `downbeat`; bar = 4·60/bpm (at ~85 bpm detected for a ~170 bpm song, a real bar is half that). Pattern that works: short 1-bar bursts on the pre-chorus lines, 2–3 bars trapped before the chorus (tension), long run from the chorus downbeat, 1-bar trapped gaps between chorus lines, short trap on hook ("hey hey"), last run on the riff to ~0.7 s before the end. Without `phases` a default pattern is placed on the detected bars.
3. Preview: target `…/sheet.png` (8 small frames). Need `sim: … dropDelay=[≈0.0x] gapHits=0 OK`.
4. Colour: default colourful drifting bands (user likes it colourful); `hue`/`sat` = single tint (e.g. red `hue=350 sat=45`).
   Quiet screen recordings (RMS ~0.03): first `loudnorm=I=-12:TP=-1` + cut before the loud TikTok end sound (spikes ~1 s before the end card). If the best drop is at the very end, make it the finale: last phase = drop → ~0.6 s after, `fade=1.2`.
5. "Make it cool / remix": `speed=1.1 punch=1` (sped-up TikTok style + bass/compression/width). For a TikTok sound (screen recording) with build-up → drop that is cut off: splice the build-up into the song's earlier beat section on the exact kick (find onsets as max rise of a low-passed envelope; 12 ms crossfade), check for clicks, then run make.sh on the spliced wav. With speed, all times shrink by the factor; measure kick phase per section (build-ups often have no kick: count bars backwards from the drop).
   "Krasser / more toggles / small remix" recipe (worked well): splice in numpy, then make.sh `speed=1.1 punch=1` on it: (a) 2-bar drop teaser at the start (bar 1 muffled, bar 2 open), hard cut into the quiet part, (b) quiet part ×1.7 so open bursts still hit, (c) last beat before the drop = 4× 1/8-beat stutter of the song's own vocal, rising gain 0.7→1.45, (d) loudnorm I=-11. Phases: half-bar open bursts every 1–2 bars in the quiet part, ~1 bar trapped before the drop, drop open 2 bars then half-bar traps every 1.5 bars. Drop downbeat = biggest RMS jump (20 ms windows), not the hi-hat grid fit; a beatless part can sit ~0.1 s off the drop grid: measure its phase separately.
6. Never edit make.sh while a render runs (bash reads it while running).
7. Full render ≈ 3 min for 40 s: background, then SendUserFile. Output is capped at 8 Mbit/s (~40 MB): uncapped fine rings reach 33 Mbit/s and stall on phones (sound drops out mid-video).

Music: never download songs (YouTube etc.); only use files the user sends.
