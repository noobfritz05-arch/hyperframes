---
name: viral-shorts
description: Make (and optionally upload) a German YouTube Short for the user's automated channel (3D folklore horror stories with the user's voice, 3D facts/versus, ranking format), with the fixed channel voice, free pictures, sound effects and captions, in one command. Use when the user asks for a new Short, a daily Short, the next video for the channel, or to run/change the Shorts automation.
---

# Viral Shorts (sparsam)

**Standing order from the user: keep improving this skill.** Every new analysis, trend, policy change or lesson from a render goes into this skill in the same session (rules here, evidence in `references/patterns.md`, money rules in `references/monetization.md`, code in `scripts/`), then commit and push. Goal: the best-performing, monetizable Shorts for this niche (German, faceless, facts / versus / 3D), built for reach.

Write ONE file, run ONE command, read only its status lines. Do not open the generated HTML, the log or the skill scripts unless a step fails.

`SK=.claude/skills/viral-shorts` (inside the hyperframes repo)

0. **Until monetized, follow the plan in `references/monetization.md`** (YouTube rejects many channels for "Reused content"): main series = 3D folklore story (`horror3d`), second = 3D facts (`race3d`); no photo rankings; each Short differs in ≥ 3 points.
1. Ranking format (after monetization): pick a topic: a ranking of 4–6 real, sourced values that escalate to a surprising winner (ideas: biggest, fastest, strongest, hottest, oldest). Check each number against a real source; round it; mark `ca.` / `gemessen` / `geschätzt`.
2. Write `<proj>/topic.json` like `$SK/examples/biss.topic.json` (copy it, change only the content). Rules that make it work (`references/patterns.md`):
   - `lines`: 11–12 short German sentences, ≈ 80–90 words, numbers written as words, in this arc (the open loop is the backbone):
     0 **hook** = the most extreme, physical fact, item unnamed ("Ein Tier beißt so fest, als würden vier Autos auf dir stehen.") · 1 the loop question ("Welches Tier ist das?") · one line per item, smallest first (micro → macro) · the runner-up as fake winner (`stamp: "REKORD!"`) · **re-hook** line pointing back to the hook ("Aber es ist nicht das Tier vom Anfang.", `rehook.line`, `pause_after` 0.85) · reveal ("Es ist der T-Rex.") · its number (`countLine`) · **payoff** in 2nd person, closing the loop with the hook's words (`payoff`) · comment question (`cta`).
   - `hook.tease`: the loop on screen, ≤ 18 chars ("= 4 AUTOS AUF DIR").
   - Speak to the viewer (du) from sentence 1; short sentences; a causal thread between items ("Doch…", "Aber…"). The `cta` is an either/or choice answerable in one word ("Krokodil oder T-Rex: Vor wem hättest du mehr Angst?", `cta.big` "KROKODIL ODER T-REX?").
   - `highlight`: extra key words shown yellow in captions (numbers and item names are automatic). `accent`: a new hex colour per topic.
   - Monetization: follow `references/monetization.md` (new research and wording every time; never a name swap).
   - `items[].wiki`: German Wikipedia article for the picture; `file` overrides with a Commons file name (set it when images.py prints none/skipped; only PD, CC0, CC BY, CC BY-SA, credited in upload.json). `climax: true` on the winner.
   - `yt`: title ≤ 60 chars with one emoji, 1–2 sentence description, 5–8 tags, hashtags.
   - **3D horror story** (`"template": "horror3d"`, `"voice": "story"`, example `examples/horror.topic.json`): read `references/story-video-plan.md` first (market check, 30–40 s, world-rule hook, threat visible, own story, no flicker). Topic keys: `shots` [line, pose, blend, offset], `actor`, `events`, `knock_after`, `chapters`, `cards`, `screens`, `clock`, `cta`; poses and states are listed in `scripts/horror3d.js` (`POSE`, `act`). No weapons, no blood, no "fiction" label.
   - **3D variant** (`"template": "race3d"`, example `examples/race.topic.json`): a three.js drag race 0–100 km/h with low-poly cars, drivers and a cheering crowd; the climax car waits under a "?" tarp until the reveal, then all cars race with real manufacturer times and a live speed HUD; CTA "Welchen Schlüssel nimmst du?". Items: `value` seconds, `color`, `shape` hatch|sedan|coupe, `covered` on the climax, `stamp` on the fake winner. Give the model year in `note` (newer versions are faster). Other 3D formats reuse `scripts/race3d.js` as the pattern: everything a pure function of t, drawn in `hf-seek`.
3. Run: `bash $SK/scripts/make_short.sh <proj>/topic.json <proj>` (≈ 8–10 min on CPU; run in background and wait for `DONE`). Visual-only change afterwards: `VOICE=skip bash …` (≈ 2 min).
4. Look at `<proj>/renders/frame0.jpg` only (the hook). Send `renders/short.mp4` to the user.
5. Upload only after the user's OK (or when a schedule they set says so): `vidiq_video_upload` with `localFile` (path, size, video/mp4) → run the returned command → call again with `uploadId` → `videoUrl`; then Windsor `youtube_upload_video` (account from `get_connectors`, `privacy_status` private unless told otherwise) with the fields of `<proj>/upload.json`.

What the template does (no need to re-check): own music from code following the arc (`make_music.py`; `MUSIC=off` to skip), 3D card flips and a slow camera arc, captions 1–2 words with yellow key words, hook frame = dimmed winner photo + big "?" + red tease chip, a "???" row in the ranking until the reveal, fake-winner stamp, re-hook (hook frame returns, shake, flash, impact, heartbeat in the pause), climax flash, last frame = hook frame (seamless loop); photo swaps leftward with whoosh, count-ups with pop, bars rescale to each new maximum, crunch on the climax, cars/payoff, either/or CTA; all text in the YouTube Shorts safe area; voice verified by transcription and weak lines re-spoken automatically.

Sounds: `assets/sfx/*.wav` are free vidIQ library sounds kept local (not in git); if missing, get them with `vidiq_sound_effect_search` (free; whoosh, pop, crunch, heartbeat, impact, metal, drum roll, dark stinger) or the Short is built without them.

Music: generated per Short (free, no Content ID). A fixed instrumental at `$SK/assets/music/bed.mp3` is used only with `MUSIC=off`.

Voice: default `assets/voice/kanalstimme_tief.wav`: the deep male narrator viral German Shorts use (Qwen3-TTS VoiceDesign "deep resonant bass, ~40, cinematic documentary", seed 2, pitched down 0.86 with rubberband; f0 ≈ 106 Hz vs 154 Hz before). `"voice": "warm"` in topic.json uses the first, lighter voice. Never replace it with a real person's voice. `"voice": "story"` (`kanalstimme_story.wav`): the user's own narrator voice from their TikTok account (horror and story videos; given with their consent), slightly altered (pitch 0.955 with shifted formants, +2 dB low end); use it for stories, horror and other narrated formats. The .wav is local only (public repo, the user's real voice); if it is missing, ask the user for one of their TikTok narrations and rebuild it: `ffmpeg -ss <start> -to <start+11> -i <video> -af "highpass=f=70,rubberband=pitch=0.955:formant=shifted,bass=g=2:f=140,loudnorm=I=-18:TP=-2" -ar 24000 -ac 1 assets/voice/kanalstimme_story.wav` (11 s of clean narration, no music), and write its exact words to `kanalstimme_story.txt`.
