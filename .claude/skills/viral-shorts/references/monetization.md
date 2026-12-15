# Monetization (YouTube Partner Program): the plan and the rules

Re-check the YPP help page before relying on numbers (support.google.com/youtube/answer/1311392).

Thresholds: ads = 1,000 subscribers + 10M Shorts views in 90 days; early tier (fan funding) = 500 subs + 3 uploads + 3M views in 90 days. Shorts revenue is pooled; our music is own, so nothing is shared.

## Why channels get "Reused content" / "Inauthentic content"

A human reviewer opens ~10 videos and the About page. Rejected: clips, photos or footage of others with little change; slideshows of found pictures; the same template with names swapped; AI voice reading reworded trends over generic visuals. YouTube judges the output, not the tool: AI is fine when the viewer sees original work (own story, own visuals, a recognisable voice and format).

Policy 16.07.2026 (channel-wide demonetisation): "repetitive — easily made with AI, CGI or templates, little variation from video to video". So per video vary place, light/colour, camera, creature/props, overlay layout and twist; never ship a scene that is last week's with new text. No AI persona giving health advice (Fakt-oder-Fiktion: state the source, no advice).

A fixed series format is fine (like any quiz or top-list show): the test is whether each video's substance differs, not its frame. Keep the brand (badge, vote, stamp) but per video change the claim, scene, camera, the real explained fact, and the title wording (lead with the claim, e.g. "Schluckst du nachts Spinnen? 🕷️"; series name only as tag/badge, never one fixed title pattern). Words too: each script gets its own hook type (question, "Stell dir vor", number, warning, flash-forward), sentence rhythm and closing line; no stock phrases repeated across videos. Same tools/engine are fine: YouTube judges what the viewer sees and hears.

Our risk order: photo rankings (`build.py`, Commons pictures) = highest · one template repeated with swaps · everything own (3D + own voice + own story) = lowest.

## The plan until monetization

**Standing approval (15.12.2026):** finished, checked Shorts may be uploaded as private with `publish_at` per
the plan in the private repo; anything else (instant public, delete, channel changes) still needs a yes.

**User priorities (binding, in this order):** 1. get monetized (every Short original, high quality, clearly
different); 2. fast views and subscribers (hooks, cliffhanger series, split-opinion topics); 3. frequency and
schedule, only as far as 1 and 2 allow. Speed-ups (render settings) only when side-by-side stills show no visible
loss; otherwise fewer Shorts per day.

1. **One channel identity.** Main series (≈ 70 %): German folklore horror stories in our 3D look with the user's own voice (`horror3d`, `voice: story`), numbered "Legende #N". Second series (≈ 30 %): 3D facts / versus (`race3d` or new three.js sets, `voice: tief`). No more photo rankings until monetized (they stay as an option for later).
2. **Every Short differs in ≥ 3 of:** legend/topic, set (room, farmhouse, ship, forest, city), people, ritual object, proof, final reveal, camera poses, colour. Never reuse a script structure word for word. Track used legends in `references/patterns.md`.
3. **Cadence and times (DE, agreed Dec 2026):** volume is not penalised (each Short is tested on its own) and
   Teil 1/2 are not copies; the limits are quality/variety (YPP reviewers judge the whole channel) and render time
   (~40 min per 3D Short). So 2 a day: 12:30 "Fakt oder Fiktion?", 18:00 story (Teil 2 the NEXT day so comments
   can vote). 3/day (from week 2 if quality holds): 11:30 yesterday's Teil 2 (2 s recap first), 15:30 Fakt oder
   Fiktion, 19:30 a new Teil 1 (≥ 4 h apart; 3/day adds total views, not views per Short) — never Teil 1 and 2 the same day (kills the vote and the return visit). Times (Europe/Berlin):
   Mon–Fri 18:00 (horror also 20:30 test), Sat/Sun 11:00 or 18:00; TikTok 19:00–21:00. Fixed daily times + scheduled uploads carry no penalty (no source shows one; consistency helps viewers). Niche: every Short creepy (death, night, superstition, monsters, body horror); no harmless trivia. Upload as scheduled/private
   2–3 h early so processing is done. Measure per 10 uploads and move the slot to the best hour.
   Formats in priority: (a) "Würdest du …?" horror POV series, Teil 1/2, 25–35 s; (b) "Fakt oder Fiktion?" (fits
   the channel name: a creepy claim in 3D, comments vote, reveal at the end; facts must be checked);
   (c) calendar series: Rauhnächte "Nacht 1/12" daily from 25.12. to 5.1., then Perchten (Jan),
   Walpurgis 30.4., Allerheiligen 1.11. TikTok rewards need > 60 s.
   Keyword check DE (vidIQ, 15.12.2026): "rauhnächte" ≈ 22k DE searches/month but its long tail is esoteric
   (rituale, räuchern, 13 wünsche) → use the customs as a backdrop, not the word in the hook; "rauhnächte bräuche"
   3.5k at low competition (18) → good for "Fakt oder Fiktion?". Horror: "horrorgeschichten" 93k (DE 29k),
   "gruselgeschichten" 40k and +65 %, "horrorgeschichten animiert" 5.5k at competition 24 = our niche; titles and
   tags use these words. Topics: start from what everyone has heard (broken mirror = 7 years, Frau Holle,
   Coca-Cola Santa) and add the creepy origin; obscure customs only inside a story. "Fakt oder Fiktion?" only
   with claims people really split on (believed myths that are false, unbelievable truths), never ones whose
   answer is obvious (7 years bad luck); answers mixed about half/half; reveal stamp + one surprising detail.
   Christmas Eve and New Year's Eve: post 11:00 instead of 18:00.
4. **Measure after every 10 uploads** (vidIQ `user_videos`, cheap): keep the hooks/legends with the best retention and views, drop the rest; write the finding into `patterns.md`.
5. **Before applying:** set weak or near-duplicate videos to private; About page: "Eigene Geschichten, eigene 3D-Animation, eigene Stimme"; channel trailer = the best story. Apply once both series show variety.
6. After a rejection: fix the named reason, wait the 30 days, re-apply with ≥ 10 new clearly different videos.

## Rules every Short follows

1. **Original:** own script, own 3D, own music, royalty-free sounds; no clips, pictures or footage of other creators. Pictures only PD/CC0/CC BY/CC BY-SA, credited.
2. **Accuracy:** facts from a named source, rounded, marked ca./gemessen/geschätzt. No health, finance or news claims.
3. **Advertiser-friendly:** no gore, blood, weapons, swearing, tragedies or politics; scary through suggestion (knocks, shadows), not violence.
4. **AI disclosure:** stylised 3D needs no label. Set YouTube's "altered or synthetic" label for realistic generated people/places (for example `vidiq_generate_video` clips; credits, use only for a single hook shot and only with the user's OK).
5. **Voices:** `tief` (designed, facts), `warm` (designed, light), `story` (the user's own voice with consent, stories). Never a third party's voice.
6. **Audience:** `made_for_kids: false`, general audience.

## Thumbnails (15.12.2026)

- Shorts feed shows no thumbnail (the hook counts), but channel page, search and subscriptions do: set the hook frame
  with the big question, captions hidden. Free path: push JPEG to the public branch `shorts-thumbs/`, then Windsor
  `youtube_update_video_thumbnail` with the raw URL. Needs a phone-verified channel (youtube.com/verify), else refused.
- Engagement (15.12.): draft a reply to every viewer comment, but post it (Windsor youtube_reply_to_comment, free)
  ONLY after the user approves that exact reply, one by one — never reply on your own
  with a teasing counter-question; the description opens with the viewer question. No API posts or pins a top-level
  comment: suggest the pinned question to the user.
