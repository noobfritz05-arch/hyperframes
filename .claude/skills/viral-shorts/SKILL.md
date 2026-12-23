---
name: viral-shorts
description: Make (and optionally upload) a YouTube Short for the user's automated channel FaktundFiktion. Since 24.12.2026 English two-part horror stories (Part 1 hook + cliffhanger, Part 2 payoff) in a flat 2D cartoon style with an AI narrator and role voices, captions and sound effects. Use when the user asks for a new Short, a daily Short, the next video for the channel, or to run/change the Shorts automation.
---

# Viral Shorts (sparsam)

**RULE 1 (user, before everything else): no mass-produced content – also for the English videos with AI voices.** YouTube demonetises whole channels for repetitive, template-like or "inauthentic" AI/CGI videos (policy 16.07.2026, `references/monetization.md`). Every Short must be clearly its own work:

- a newly written script with its own sourced research (never a translation or name swap of an older Short) and a real payoff;
- a NEW world: differs from the last Shorts in ≥ 3 points (place, light/colour grade, camera language, figures/creature, HUD layout, hook type, twist);
- hand-built scenes and real figures (no stock clips, no one-click generated video); voice delivery and role voices cast for this story, not the same read every time;
- unique title, thumbnail and description; vary length (25–35 s), structure beats and music/SFX so no two uploads look like copies.
  If a Short would look like a copy of an earlier one, change it before uploading or skip it and say why.

**Standing order: keep improving this skill, and keep it short.** New lessons go in the same session: rules here, evidence in `references/patterns.md` (merge, don't append diaries), money rules in `references/monetization.md`, code in `scripts/`; commit + push (branch `claude/trusting-planck-6xc9ol`, `type(scope): lowercase subject`). Read only what a step needs; don't open generated HTML, logs or scripts unless something fails.

`SK=.claude/skills/viral-shorts` (inside the hyperframes repo). Channel state, plan, rules and the nightly routine live in the private repo `noobfritz05-arch/shorts-kanal-privat` (`UEBERGABE.md`, `automatik/NACHT.md`, `plan/`, `serien.json`, `projekte/`).

## Current channel workflow (hand-built 3D Shorts)

1. `bash automatik/nacht_setup.sh` in the private repo (voice, venv, models, project copies to `/home/user/shorts-kanal`).
2. Copy the template project (English: `tiere` = Fact or Fiction, `advent` = story; older German: `angst`, `nacht`), write lines → voice → align → build a NEW world (other place, light, camera, figures) → max 3 snapshot rounds → render in the background → checks → upload. Structure, figures, 3D craft and checks: `references/patterns.md`. Story planning: `references/story-video-plan.md`.
3. Uploads: only private with `publishAt` from the plan (user's standing permission); everything else (public now, delete, channel changes, credits, money, comment replies) only after the user's yes. vidIQ `video_upload` (localFile → run command → uploadId) → `social_post_draft_create` (YOUTUBE, channel `UCAmUgwGYg8O6dM_FYuSc8Jw`, private, publishAt, categoryId 24) → `social_post_publish` → `social_post_status`.
4. Check RULE 1 before every upload.

## Fixed rules (user)

- **Approved standard (user 21.12.2026): English videos, AI voices, real figures, film look.** Lines, captions, HUD, titles, descriptions, tags in natural US English; topics stay (German folklore explained). `topic.json` `"language":"English"`, `"voice":"en"` (designed narrator `assets/voice/kanalstimme_en.wav`, cloned for every narrator line); roles `TTS_LANG=English design_voice.py en_creature|en_mom|en_dad|en_kid`; people via `scripts/people.js`. The user's own German voice is not used. Reports to the user stay German.
- 25–35 s, hook in 2 s, new shot every 1.5–2.5 s, camera always moving, no flicker, nothing intersects, end ≤ 1 s after the last word, HUD in y 288–1248.
- **Stories (user 22.12): flat 2D vector cartoon look, template `projekte/flat2d` (SVG + GSAP, camera = transform on `#world`), ALWAYS with voice: English narrator + role voices in dialogue (never silent captions only).** 3D/MakeHuman figures rejected for stories. From 24.12: stories only, one story per day in 2 parts (P1 17:00 hook + cliffhanger, P2 23:30 clear payoff); one premise, one emotional core, nothing distressing; each episode freshly drawn scenes (no template videos, YouTube inauthentic-content rule).
- Figures look real: connected bodies (neck, shoulders, joints), smooth shading, hair on humans; creature non-human (details in patterns.md "Figures"). Niche: creepy until end of January.
- Voices: narrator = ONE cloned voice for every narrator line; each role its own voice via `scripts/design_voice.py` (designed once, then cloned); creature deep and otherworldly; all human voices natural, ~3 words/s. Fakt oder Fiktion = one voice only.
- The user's own story voice (`assets/voice/kanalstimme_story.wav`) is never committed here (public repo); `scripts/get_private_voice.sh` copies it from the private repo. Never clone any other real person's voice.

## One-command generator (ranking / race3d / horror3d templates)

Write `<proj>/topic.json` like `$SK/examples/*.topic.json`, run `bash $SK/scripts/make_short.sh <proj>/topic.json <proj>` in the background (≈ 8–10 min; `VOICE=skip` for visual-only changes), check `renders/frame0.jpg`. Ranking arc: extreme hook with the item unnamed → loop question → items small to big → fake winner "REKORD" → re-hook → reveal → physical payoff in du-form → either/or CTA. Real, rounded, sourced numbers; pictures only PD/CC0/CC BY(-SA), credited. Sounds: free vidIQ library SFX (`assets/sfx/`, local only); music generated per Short (`make_music.py`).
