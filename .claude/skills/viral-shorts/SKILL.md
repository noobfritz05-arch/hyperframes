---
name: viral-shorts
description: Make (and optionally upload) a German YouTube Short for the user's automated channel in the proven viral ranking format ("Wer ist am stärksten/schnellsten/…?"), with the fixed channel voice, free pictures, sound effects and captions, in one command. Use when the user asks for a new Short, a daily Short, the next video for the channel, or to run/change the Shorts automation.
---

# Viral Shorts (sparsam)

Write ONE file, run ONE command, read only its status lines. Do not open the generated HTML, the log or the skill scripts unless a step fails.

`SK=.claude/skills/viral-shorts` (inside the hyperframes repo)

1. Pick a topic: a ranking of 4–6 real, sourced values that escalate to a surprising winner (ideas: biggest, fastest, strongest, hottest, oldest). Check each number against a real source; round it; mark `ca.` / `gemessen` / `geschätzt`.
2. Write `<proj>/topic.json` like `$SK/examples/biss.topic.json` (copy it, change only the content). Rules that make it work (`references/patterns.md`):
   - `lines`: 11–12 short German sentences, ≈ 80–90 words, numbers written as words, in this arc (the open loop is the backbone):
     0 **hook** = the most extreme, physical fact, item unnamed ("Ein Tier beißt so fest, als würden vier Autos auf dir stehen.") · 1 the loop question ("Welches Tier ist das?") · one line per item, smallest first (micro → macro) · the runner-up as fake winner (`stamp: "REKORD!"`) · **re-hook** line pointing back to the hook ("Aber es ist nicht das Tier vom Anfang.", `rehook.line`, `pause_after` 0.85) · reveal ("Es ist der T-Rex.") · its number (`countLine`) · **payoff** in 2nd person, closing the loop with the hook's words (`payoff`) · comment question (`cta`).
   - `hook.tease`: the loop on screen, ≤ 18 chars ("= 4 AUTOS AUF DIR").
   - `items[].wiki`: German Wikipedia article for the picture; `file` overrides with a Commons file name (set it when images.py prints none/skipped; only PD, CC0, CC BY, CC BY-SA, credited in upload.json). `climax: true` on the winner.
   - `yt`: title ≤ 60 chars with one emoji, 1–2 sentence description, 5–8 tags, hashtags.
3. Run: `bash $SK/scripts/make_short.sh <proj>/topic.json <proj>` (≈ 8–10 min on CPU; run in background and wait for `DONE`). Visual-only change afterwards: `VOICE=skip bash …` (≈ 2 min).
4. Look at `<proj>/renders/frame0.jpg` only (the hook). Send `renders/short.mp4` to the user.
5. Upload only after the user's OK (or when a schedule they set says so): `vidiq_video_upload` with `localFile` (path, size, video/mp4) → run the returned command → call again with `uploadId` → `videoUrl`; then Windsor `youtube_upload_video` (account from `get_connectors`, `privacy_status` private unless told otherwise) with the fields of `<proj>/upload.json`.

What the template does (no need to re-check): hook frame = dimmed winner photo + big "?" + red tease chip, a "???" row in the ranking until the reveal, fake-winner stamp, re-hook (hook frame returns, shake, flash, impact, heartbeat in the pause), climax flash, last frame = hook frame (seamless loop); photo swaps leftward with whoosh, count-ups with pop, bars rescale to each new maximum, crunch on the climax, cars/payoff, CTA; captions ≤ 3 words; all text in the YouTube Shorts safe area; voice verified by transcription and weak lines re-spoken automatically.

Sounds: `assets/sfx/*.wav` are free vidIQ library sounds kept local (not in git); if missing, get them with `vidiq_sound_effect_search` (free; whoosh, pop, crunch, heartbeat, impact, metal) or the Short is built without them.

Optional music bed: put a ≥ 60 s instrumental at `$SK/assets/music/bed.mp3`; every build then mixes it at 0.14.

Voice: `assets/voice/kanalstimme.wav` (designed with Qwen3-TTS VoiceDesign: male ~35, warm, mid-low, calm documentary, ≈ 2.3 words/s). Never replace it with a real person's voice.
