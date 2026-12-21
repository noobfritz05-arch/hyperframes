---
name: viral-shorts
description: Make (and optionally upload) a German YouTube Short for the user's automated channel (3D folklore horror stories with the user's voice, 3D facts/versus, ranking format), with the fixed channel voice, free pictures, sound effects and captions, in one command. Use when the user asks for a new Short, a daily Short, the next video for the channel, or to run/change the Shorts automation.
---

# Viral Shorts (sparsam)

**Standing order: keep improving this skill, and keep it short.** New lessons go in the same session: rules here, evidence in `references/patterns.md` (merge, don't append diaries), money rules in `references/monetization.md`, code in `scripts/`; commit + push (branch `claude/trusting-planck-6xc9ol`, `type(scope): lowercase subject`). Read only what a step needs; don't open generated HTML, logs or scripts unless something fails.

`SK=.claude/skills/viral-shorts` (inside the hyperframes repo). Channel state, plan, rules and the nightly routine live in the private repo `noobfritz05-arch/shorts-kanal-privat` (`UEBERGABE.md`, `automatik/NACHT.md`, `plan/`, `serien.json`, `projekte/`).

## Current channel workflow (hand-built 3D Shorts)
1. `bash automatik/nacht_setup.sh` in the private repo (voice, venv, models, project copies to `/home/user/shorts-kanal`).
2. Copy the template project (`angst` = Fakt oder Fiktion, `nacht` = story), write lines → voice → align → build a NEW world (other place, light, camera, figures) → max 3 snapshot rounds → render in the background → checks → upload. Structure, figures, 3D craft and checks: `references/patterns.md`. Story planning: `references/story-video-plan.md`.
3. Uploads: only private with `publishAt` from the plan (user's standing permission); everything else (public now, delete, channel changes, credits, money, comment replies) only after the user's yes. vidIQ `video_upload` (localFile → run command → uploadId) → `social_post_draft_create` (YOUTUBE, channel `UCAmUgwGYg8O6dM_FYuSc8Jw`, private, publishAt, categoryId 24) → `social_post_publish` → `social_post_status`.
4. Monetization rules first (`references/monetization.md`): each Short differs in ≥ 3 points (place, light, camera, creature, layout, twist); no reused or template-like content.

## Fixed rules (user)
- **Language (user 21.12.2026): English from the 22.12. videos for the whole current plan.** Spoken lines, captions, HUD, titles, descriptions, tags and the end-card question in natural US English (du-form → "you"); German folklore topics stay, explained for an international audience. `topic.json`: `"language":"English"`, `"voice":"en"` (designed AI narrator `assets/voice/kanalstimme_en.wav`, cloned for every narrator line); roles via `TTS_LANG=English design_voice.py en_creature|en_mom|en_dad|en_kid`. The user's own German story voice is not used for English videos. Reports to the user stay German.
- 25–35 s, hook in 2 s, new shot every 1.5–2.5 s, camera always moving, no flicker, nothing intersects, end ≤ 1 s after the last word, HUD in y 288–1248.
- Figures look real: connected bodies (neck, shoulders, joints), smooth shading, hair on humans; creature non-human (details in patterns.md "Figures"). Niche: creepy until end of January.
- Voices: narrator = ONE cloned voice (`"voice":"fof"`) for every narrator line; each role its own voice via `scripts/design_voice.py` (designed once, then cloned); creature deep and otherworldly; all human voices natural, ~3 words/s. Fakt oder Fiktion = one voice only.
- The user's own story voice (`assets/voice/kanalstimme_story.wav`) is never committed here (public repo); `scripts/get_private_voice.sh` copies it from the private repo. Never clone any other real person's voice.

## One-command generator (ranking / race3d / horror3d templates)
Write `<proj>/topic.json` like `$SK/examples/*.topic.json`, run `bash $SK/scripts/make_short.sh <proj>/topic.json <proj>` in the background (≈ 8–10 min; `VOICE=skip` for visual-only changes), check `renders/frame0.jpg`. Ranking arc: extreme hook with the item unnamed → loop question → items small to big → fake winner "REKORD!" → re-hook → reveal → physical payoff in du-form → either/or CTA. Real, rounded, sourced numbers; pictures only PD/CC0/CC BY(-SA), credited. Sounds: free vidIQ library SFX (`assets/sfx/`, local only); music generated per Short (`make_music.py`).
