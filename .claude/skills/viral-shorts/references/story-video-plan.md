# Story horror Short: the plan (read before every horror/story video)

Built from the user's best-working story video (folklore, ~2 min, flat 2D, 1st person); our cut is 30 s and our own renders.
We take its structure and clarity, not its look one to one: our videos stay 3D, with the user's story voice.

## What we take from the reference (the best points)

1. **Rule hook** from real folklore in the first 3 lines, a new image every ~1.5 s, the scariest image first.
2. **Every shot shows ONE clear subject, big, readable on a phone**: a person, a door, a hand, a jar, footprints.
   Never a dark frame where nothing can be made out. Subject lit and separated from the background (rim/fill light).
3. **People on screen.** A protagonist (in bed, at the door, with the phone, eyes wide) and the warner (grandma).
   Faces with big white eyes carry the fear; POV shots only for the door/handle moments.
4. **Lore cards**: cream paper, dashed border, red uppercase heading, black silhouette, one rule per card.
5. **Chapter titles** at turns: "3. NACHT", "AM MORGEN", "EIN JAHR SPÄTER".
6. **One-word captions** on the spoken word, white with black outline, upper middle, danger words red.
7. **Physical proof** in the morning (footprints that stop exactly at the salt) and a **present-day epilogue**
   that ends on a one-line reveal + the same sound as the hook.
8. Colours: night blue outside, warm brown wood inside, red only for danger. No "fiction" label on screen.

## Clarity rules for our 3D (what was wrong before: too dark, too little to see)

- Exposure ~1.7, hemisphere fill high enough that walls, furniture and faces read; fog light.
- Warm wood interior (planks), lamp/candle light pools; exterior lit by moon + snow bounce.
- A soft camera fill light so the subject in front of the camera is never black.
- Medium shots (subject + context) more than extreme close-ups; close-ups only for a detail that matters (clock, handle, salt, eyes).
- Darkness is a story beat (lights out), never the default.

## Market check Dec 2026 (vidIQ outliers: YouTube DE Shorts + TikTok/Instagram, 3D horror stories)

- **Hook that wins:** a world rule + the threat BIG in frame 1. "In this town…/In meiner Stadt…/In diesem Dorf…"
  (Craftee 1.5M, @storytellerforevers 755× median, @creeps.stories 30× "Gran's rules, one at a time").
  The rule also stands as a title text at the top for the first 2–3 s (guiding text).
- **Look:** bright, toy-like stylised 3D (Roblox/low-poly), many cuts (every 1–2 s), voice + music + SFX,
  the monster/creature is shown, not only hinted. Our dark rooms without a visible threat lose.
- **Length:** YouTube DE 30–40 s (BigDanBabyDe 485K–541K at 0:35–0:40); Instagram 30–90 s; TikTok 78 s+
  (rewards need > 60 s). German TikTok: "Teil 1 / Tag 1" series and "Würdest du …?" choices (Leewalky 24×).
- **Ending:** loop back to the first image/sentence, or a choice question for comments.
- **Frame design of the German winners (thumbnails checked):** faces BIG and centred with exaggerated fear
  (wide eyes, screaming mouth); the creature as a close-up of a pale uncanny face with dark sunken eyes, not a
  black silhouette; dark frame with vignette and high contrast, only the subject lit; a fixed title at the top
  ("WER IST ECHT?"), a time/date stamp ("21:40 · Weihnachtsnacht"), a red warning badge; the choice ending as a
  split frame (OBEN / UNTEN, JA / NEIN). One thing per shot, no wide pastel rooms.
- **No intersections (user feedback):** measure only visible meshes (traverse `visible`, not `Box3.setFromObject`,
  which counts hidden parts); head on the pillow in front of the headboard, body placed by its lowest point;
  blanket = heightfield draped over the body (raycast with head and arms hidden, dilate + blur), arms ON the blanket.
- **Creature:** one smooth body (Lathe torso, Capsule limbs, Tube fingers), pale skin, slanted black sockets,
  wide grin with teeth; never a dark human shape (reads as a black person), never stacked cylinders.
- **Shots that work (Tag 1 example):** creature push-in (hook) → door from inside on the knocks (shake) →
  fingers on the door → hero face from above (`camera.up=(0,0,-1)`) → phone buzzes → message card in HUD
  over the lit face → silence push on the door → light slit with feet shadows → creature whispers (push-in) →
  hero face + JA | NEIN. Night look: door/floor shots with no fill light at camera (exposure ≈ 0.55), hide the
  hall bulb in hall shots. HUD: red badge + title + time stamp at the top, word captions at y ≈ 1180
  (danger words red), white flash on the hit, end card "Schreib's in die Kommentare – Teil 2".
- **Sound:** knocks/drone/buzz generated with numpy; `assets/sfx/*.wav` for impact, whoosh, heartbeat.
  The template's `*.mp3` are 130-byte placeholders and break the audio mix: delete them.
- **Stand out (checked against the market):** (1) own twist, never a known creepypasta ending ("Mama ruft, schreibt
  aber, sie ist auf Arbeit" is worn out) — prefer a twist built from the world rule itself, e.g. "it knocks once
  more than there are people in the house" + a message that one person is away = someone extra is inside;
  (2) one recurring named creature across the series (name in the badge, same look every episode) so viewers
  recognise and follow it; (3) scarier creature: slow, then jerky head snaps (step easing, no smooth sway), the
  grin shown late (first on the whisper/hit), eyes/teeth only in close-up. Each episode still differs in ≥ 3 points.
- **Better 3D models (free, local):** `scripts/get_models.sh` fetches Quaternius packs to `~/.cache/models3d`
  (commercial use OK, credit not needed, never commit the files). Universal Base Characters + Universal Animation
  Library share one rig: `GLTFLoader` + `AnimationMixer.clipAction(clip).play(); mixer.setTime(t)` (seekable, so
  deterministic). Best uses: hero head/hair on the pillow; the creature = pale base human in `Crouch_Idle_Loop`
  (uncanny) with our own face; bestiary monsters are static. Serve gltf over http (external .bin/textures).
  Proven creature (Tag 1, user-approved "not human"): base male body, scale 1.28, flat pale skin (keep normalMap),
  Eyes/Eyebrows hidden, neck_01 scale (0.85,1.35,0.85) re-set after every `setTime`, `Push_Loop` = both hands on
  the door. Its own head: a smooth long skull (sphere 0.118×0.2×0.125, no normalMap) that hides the human face,
  with slanted black sockets, black tear streaks, a wide grin of cone teeth (late). Build it in world space in
  `A_TPose` (head bone + y 0.16, z 0.143, scale 1.28), then `headBone.attach(group)`; only then switch to the
  real clip and place the body by the finger tip (`middle_04_leaf_r`). Call `mixer.setTime()` twice before
  measuring. A real human face, even pale with painted sockets, still reads human. Head snaps via a
  world-axis rotation on top of the clip. Hero hair: `Hairstyles/Origin at 0/*.gltf` is already placed for
  the body at the origin (add as is, tint the material). Face close-ups from the room: hide the door leaf in those shots.
- **Graphics engine:** use the satire skill's character and set kit (`banal-satire-video/template/lib`:
  `makeChar`, prop library, `drift` camera, flashes + shake, `check_frames.mjs`) instead of `horror3d.js` people.

## Rules from the user (binding)

- **Improve, don't multiply:** one story at a time; change its elements until it works, no flood of new videos.
- **Pattern, not plot:** take the viral pattern of a reference (hook, rule, night, proof, twist), never its story,
  characters or twist. Own story, own twist; the reference may be recognisable only by rhythm.
- **25–35 s.** Hook in the first 2 s: a thesis or question that creates a gap ("Wer in den Rauhnächten klopft, ist kein Mensch.").
- **No flicker:** only one set visible per shot (`ext.visible`), no two surfaces at the same height (z-fighting),
  decals ≥ 0.004 above the floor with `depthWrite:false`, shadow bias set. Check: one-frame brightness spikes
  (`signalstats` YAVG, a frame differing > 3 from both neighbours) must be 0 outside cuts.

## Structure (≈ 30 s, 10–12 lines, ≈ 65 words, cut every 1.5–2.5 s)

| Beat         | Lines | Picture                                                                    |
| ------------ | ----- | -------------------------------------------------------------------------- |
| Hook (0–2 s) | 0     | the scariest image at once (feet shadows under the door) + thesis          |
| Rule         | 1–2   | one lore card; "Ich habe es nicht gemacht." (protagonist shrugs)           |
| Night        | 3–5   | "3. NACHT", clock 03:07, knocks in the pause, protagonist awake, eyes wide |
| Proof        | 6–8   | "AM MORGEN", footprints in the snow, the detail that is wrong              |
| Twist + loop | 9–10  | two short lines that flip everything; handle moves, knocks, end card       |

Example (own story, `examples/horror.topic.json`): footprints lead AWAY from the door — "Es wollte nicht rein. Es wollte raus."

## Voice

The user's story voice (`"voice": "story"`), 1st person, calm, ~2.4 words/s; pauses 0.5–1.3 s before every turn
(`pause_after`), knocks placed in those pauses (`knock_after`).

## Fakt-oder-Fiktion build notes (Spinnen, 15.12.2026)

- Flow 26 s: flash-forward hook (the creature already at the lips, top-down macro) → room → face → it moves on the
  duvet → macro legs → it comes at the camera → freeze + comment vote (FAKT|FIKTION buttons, 2 s countdown bar, voice
  silent, heartbeat) → red stamp + impact → it turns and leaves while the voice explains → "MORGEN: <next claim>" card.
- Insert the vote silence into the voice wav (ffmpeg atrim/concat at the gap) and shift the later word times.
- Small creatures: legs as point-to-point cylinders (hip → knee up/out → foot on the cloth); a stop-go walk (bursts) reads
  creepier than gliding. After replacing a code block check `scene.add(...)` survived (lost once = invisible creature).
- The hero head is not raycast-solid: height on the duvet from the drape's own height grid (`__drapeH`), on the face
  from the mouth position (`P0.mO`) — never a raycast. Closed eyes: setExpr "frozen" then eyes scale y 0.07.
- Look per video must differ (policy): Spinnen = teal/green duvet, warm nightlight, yellow/black overlays; Tag 1 = red
  duvet, blue moon, red badge.
- Render: keep auto workers (2) — `-w 4` on 4 cores failed (page busy > 45 s per frame with swiftshader); set PRODUCER_PAGE_UNRESPONSIVE_TIMEOUT_MS=300000 and run it as a Bash background job (`run_in_background`,
  timeout 7200000). `setsid nohup … < /dev/null` gets `render_cancelled_parent_exited` at once (18.12).

## Voices per role (15.12.2026, `scripts/design_voice.py`, Qwen3-TTS VoiceDesign = described voices, nobody cloned)

- Narrator of stories = channel voice (clone of the user's own voice). Fakt oder Fiktion = `voice.py` with topic
  `"voice":"fof"`: a clone of the one designed `fof` line the user liked best ("Auf der Bettdecke…",
  assets/voice/kanalstimme_fof.wav, synthetic, nobody's real voice). Designed voices vary from line to line, so
  never design each FoF line anew. Then `silenceremove` inner pauses + atempo ~1.08 (~2.8 words/s).
- Lines of characters get their own voice, cut into the narrator track at the narrator's pause:
  `kreatur` (thing imitating a parent, through the door: asetrate 0.93, highpass 140, lowpass 2600, short aecho,
  loudnorm -19), `papa` (real parent as voice message: atempo 1.2, band 320–3400 Hz phone, -18), `fluester`
  (whispered key line, dry and close, compressor ratio 5, -16 — louder than you'd think, a whisper drowns otherwise).
  Narrator -15 LUFS, drone ~-30, impact on the scare word right after a silence.
- User feedback 15.12.: every voice must sound **plainly human, not overacted** (no theatre, normal speed). Papa's
  message: faster and normal (atempo ~1.25, only a light phone band 250–3800 Hz). Only the creature may sound
  otherworldly — but creepy (pitch down + a little echo), never silly.
- Tempo (user 15.12.): slow TTS sounds odd. Target ~2.8–3.2 words/s. After trimming: shorten inner pauses
  (`silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB`), then `atempo` 1.12–1.2 (narrator, fof,
  papa ~1.25); whisper-check words/s, if < 2.6 speed up more. Creature may stay slower (it is meant to be wrong).
- The contrast is the scare: the door voice says "Mach auf, schnell!", the real Papa's calm message says he is at work.
- Trim each TTS line (silenceremove both ends), check its words with whisper, then concat with 0.25–0.6 s gaps;
  remap the shot list with a piecewise time map (`mapT`) instead of rewriting every shot.
- Titles: the big question shows 0–3.7 s and again with the vote at the end, not the whole video. No "Rauhnacht" in Teil 1.

## Series parts (15.12.2026)

- Part 2 gets far fewer views unless it stands alone: 2 s recap in the hook, own scare, own ending. Ask the user once to link
  part 1 → part 2 in Studio ("Verknüpftes Video", no API for it). Numbered series: number small, every episode self-contained.
- Every FoF claim must be creepy (death, night, body, superstition, monsters); a harmless science fact (e.g. goosebumps) is off-niche.
