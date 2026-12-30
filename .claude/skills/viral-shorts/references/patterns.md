# Patterns (condensed; newest evidence wins)

## Retention data (Windsor, Dec 2026)

- Avg view %: stories 65–69 %, FoF 48–58 %, old rankings 77 %. Loop start ratio 1.16–1.39: keep the seamless loop.
- Biggest drop at 4–8 s (FoF −36–48 %, stories −20–26 %) when line 2 calms down. Line 2 escalates (shocking detail + proof object), never sets the scene; year/place go on a card.
- Stories lose 15–23 % in the last 4 s when the end is open: always resolve (what happened + why in one line), then the twist image.
- CTA/vote drops: CTA one beat, vote silence ≤ 0.8–1.3 s with ticking, camera keeps moving, no static end card.

## Formats (templates = projects in the private repo `projekte/`; English from 22.12: "FACT or FICTION?", "⏱ Answer at 0:XX", "Comment your answer.", "The next morning, she told me everything: …", end question "Would you …?")

- **Fakt oder Fiktion** (`angst`): hook question + `#pre` (FAKT/FIKTION buttons, "⏱ Auflösung bei 0:XX", filling bar) from 0.15 s → line 2 = shocking number + proof object → one-beat CTA → stamp → `#stat` card (source, number, comparison) → next-topic card. Reveal ≤ 13 s. Answers ~50/50, never 3 the same in a row; description never reveals the answer.
- **Story** (`nacht`, roles: `baby`): hook = rule + sound (knocks before the first word) → escalation → role lines → climax shown slowly, 0.8–1 s silence before it → resolution ("Am Morgen erzählte sie alles: …") → payoff object planted early comes alive → yes/no question ≤ 1 s after the last word. Single episode by default; two parts only when part 1 closes one mystery and opens a new one, and part 2 answers it explicitly (first 2 s = mini recap).
- Folklore rule cold open, du-form or 1st person, one everyday setting, small physical details (breath that doesn't fog the glass), no gore/weapons/blood, no fiction label.
- Captions: 1–2 words exactly on the spoken word, white heavy sans with black outline, red = danger, blue = phone/creature; hidden under the vote card and end card.

## English titles & times (vidIQ outliers 21.12)

- Stories: the rule IS the title ("Never Open Door 24…", "If You Hear …, Never Say It Back", "In This Town, …"); European folklore with a rule breaks out even on tiny channels (Lady Midday: 248 subs, 28k).
- 3D horror breakouts (22.12): family + one concrete anomaly + a time in the title ("My Grandpa's Arms Keep Growing 😨", "His Baby Sister Cried At 3 AM Every NIGHT"); kid/teen lead; characters talk to each other (several voices, little narrator); recurring family/cast; the anomaly visible in frame 1.
- Facts: a bold statement + curiosity ("They put a PIG on trial for murder 🐷 Fact or Fiction?"), not a dry question.
- Upload 17:00 FoF + 23:30 story (Berlin) = US late morning / evening. 95 % of views come from the Shorts feed and 99 % from non-subscribers, so a language switch costs almost nothing.

## Layout & timing

- Text only in the Shorts safe area x 48–888, y 288–1248 (captions top 1110, vote ~850–1060, end card from 300). Check every HUD element.
- Frame 0 = hook with the question on screen. New shot or clear camera move every 1.5–2.5 s, cut on the beat. 25–35 s. Last frame ≤ 1 s after the last word, ideally = hook frame.

## Figures (user rule 21.12: they must look real, not like blocks)

- Humans: prefer the rigged Quaternius Universal Base Characters (`assets/models/Superhero_Male_FullBody.gltf` + hair textures, same rig as `UAL1_Standard.glb` clips). Hand-built only when no model fits.
- `scripts/people.js` (copy to `<proj>/lib/` with `GLTFLoader.js` + `SkeletonUtils.js` from `~/.cache/models3d/three/`): `People.make(scene, {sex, child, top, pattern, hair:[…], hairColor, pos, rotY})` → `p.pose(clip, t)`. Clothes = body texture painted except face + hands (knit stripes by default), a hair cap with the hair texture covers the bare crown, hair/brows attach to the head bone. Needs ALL textures in `assets/models/` (female ones too) and `assets/models/hair/` from `ubc/…/Hairstyles/Origin at 0/glTF (Godot)/` — a missing texture renders the figure grey and nude.
- MakeHuman (`scripts/make_people.mjs`) tested 22.12, rejected by the user. Stories now use the flat 2D style (`projekte/flat2d`): bold outlines, flat fills, big readable faces, one glowing anomaly, head turns by scaleX squash with `transformOrigin` (never `svgOrigin`), always voiced.
- Viral story schema (outliers 22.12): line 1 "In this world/town, [rule]." · mechanic in one line · kid + family routine · family silences the warning · quiet = danger · creature shown · kid acts · payoff reframes the warning as protection · cuts every 1–3 s. Part 1 stops right before the kid acts.
- 2D rhythm: new shot every 1.3–1.8 s (~26 per part); key objects get a mini-sequence (hand reaches → close-up → detail → reaction), slow zooms; walkers get a leg cycle + bob. Never tween x/y/rotation on a `<g transform>`; wrap it.
- The base bodies are anatomical: never scale the adult female body for a child (use the male base, `child: true`); frame people head-and-shoulders in close-ups (look at the head bone, fov 32, camera from the face side via the body's rotation), full bodies only in dim wide shots. Lathe skirts/robes looked like lampshades: don't.
- Hand-built humans are ONE connected body: a neck (cylinder/capsule, ~0.35× head width) that sinks 2–3 cm into both head and torso, so the head never floats; tapered torso (`LatheGeometry`/capsule, wider chest, narrower waist); shoulders as spheres the arms grow out of; upper arm + forearm + elbow sphere; hands with palm + 4 fingers + thumb (capsules); legs the same. No visible gaps at any joint.
- Smooth shading (`flatShading: false`, ≥ 24 segments), real proportions (adult ≈ 7 heads, child ≈ 5), face with brows, nose, lips, ears and eyes set into the head (not stickers on the surface); hair as a volume covering the scalp plus strands/locks; clothes with collar and sleeve edges overlapping the body.
- Hair (user 22.12): no flat strands in front of the face. `people.js` trims fringe triangles in front of the head bone (`trimFront`, default on); Hair_Long/Hair_Buns still keep side strands → for new figures prefer Hair_SimpleParted, Hair_Buzzed(Female), or Buns only for a recurring series character.
- No assembly-line cast (user 22.12): recurring figures only inside one series; every new story gets new people (age, sex, hairstyle, hair colour, clothes, build).
- Lying body (corpse, sleeper): set `body.quaternion` = qy(±90°)·qx(−90°) instead of Euler angles, pose a still frame (Idle_Loop at 0).
- Check each new figure once: one snapshot from the side (3/4) at head height – neck, shoulders and hairline must be continuous.
- Creature stays non-human (long limbs, wrong number of eyes, no mouth or a slit); humans always have hair. The toy-block look (test `kloetze`) was rejected 21.12: stay with the film look.

## Flat 2D stories (template `projekte/flat2d`, examples `gift`, `jagd`)

- One kit per story in `<proj>/lib/*.js` (e.g. `jagd/lib/hunt.js`: own characters, sets, props); copy a kit only as a start and redraw the cast (no assembly line).
- `S(t, svg, [[x,y,s],[x,y,s]], fx)` must name only cue keys that are in `seq.json`: a shot timed with `at("n1", 0)` after n1 was cut from seq leaves the WHOLE video blank (all frames empty in the snapshot). Grep `at("` keys against `window.__C.c` after every seq edit.
- Windows: clip the outside view with an SVG `<clipPath>`; CSS `clip-path: inset()` on SVG groups does not clip.
- Too long after build (39 s): raise `tempo`/`role_tempo` (≤ 1.18), gaps 0.16, then drop a narration line from `seq` (keep the shot, move it to the next cue) – never rush with atempo > 1.2.
- Clarity beats atmosphere (user 24.12 rejected a moody but vague story): show the creature in the first frame, one simple rule the viewer can check (e.g. "count the breath clouds"), on-screen counters/marks for that rule, and a one-line payoff. Kit `karol/lib/carol.js`: parts carry `transform="rotate(a px py)"` attributes tweened with `tl.fromTo(el,{attr:{transform}})` (arms, heads, lock), `.mA/.mB` mouth swap for talking/singing, `.lids` blinks, `.pup` looks, neck/head attr tweens for growth.
- HUD counters as stacked `.clip` divs flicker or all show at once: draw them as SVG `<text>` inside the shot panel. Caption-timed beats: search `C.caps` only after the shot's cue start (`k.a >= c.n1.s`), or an earlier word with the same text matches.
- Night scenes: sky gradient from `#0e1440` up, not near-black, or the dark creatures vanish; hands/arms entering from the frame edge read as floating limbs: give them a body or cut them.

## 3D craft (three.js in HyperFrames)

- Everything a pure function of t, drawn in `hf-seek`; no unseeded random.
- Vertical frame: horizontal FOV ≈ 0.56 × vertical. A 0.5 m prop needs ≥ 1.5 m distance, 0.8 m ≥ 2 m at fov 40. Camera ≥ 0.25 m from props, never inside walls/tables/roof beams (check no mesh spans the camera position).
- Night rooms: moonlight + hemisphere, exposure ~0.6–1.1 so it is dark but readable; key light ≤ 0.9 on pale skin/sheets; give the hero object its own soft key light.
- Reveal shots show the creature's FACE from the victim's side. A lying figure hides what's behind it: put heads together and film from the head end. Raised arms rotate outward, not across the face.
- Doors: a real hole in the wall (split the wall boxes) with a dark box behind; a gap ≥ 0.45 m to film through, from the handle side.
- Small bright details (eyes) ~3 cm, fog off. Glow: additive sprite behind lights; emissive ≤ 3 near glossy floors (bloom smears). Snow/dust `Points`: `sizeAttenuation: false`.
- Wet tracks: glossy light-blue emissive discs; metal needs an env map or renders black.
- Post pass on every world: `scripts/film_look.py` `add_look(src, D, grade="cold|warm|neon", grain=0.16 bright / 0.08 dark)`. Optional heavier post (DOF + bloom + grade): bundle three 0.187 + pmndrs `postprocessing` 6.39 into one IIFE with `bun build --format=iife` (`window.K`), `EffectComposer({frameBufferType: HalfFloatType})`, DOF in its own `EffectPass`, ACES `ToneMappingEffect` last; 18 s ≈ 18 min render.
- Free CC0 props: Kenney Furniture Kit GLBs via npm `cortico-world-coo-room-3d` (`web/models/`; kenney.nl is blocked); Quaternius via itch.io (`scripts/get_models.sh`, never commit those files). Fit imported models with `Box3` to a target size.

## Audio & voice

- Narrator `voice.py` `"voice":"fof"` for every narrator line; roles via `design_voice.py` (once per role, then cloned); creature: asetrate 0.84 + light echo. Tempo ~3 words/s (trim inner pauses, atempo 1.12–1.2). TTS never in parallel with a render.
- Mix ≈ −14/−15 dB mean. Don't `cp` audio folders between projects (overwrites `voice.wav`). Whisper drifts after filtered role lines: remap words per line onto measured voice spans.

## Checks before upload

- Duration, `volumedetect`, YAVG flicker scan (a single-frame spike that decays smoothly = intended flash; cut + HUD fade = one-frame dip, fine), contact sheet (max 3 snapshot rounds).
- Thumbnail: hook frame with the title, `#caps #vote #pre #end #end2` hidden; JPEG pushed to the orphan branch `shorts-thumbs` (`<videoId>.jpg`, public hyperframes repo), then Windsor `youtube_update_video_thumbnail` (account `202837`) with the raw.githubusercontent URL.

## Ops

- Found-footage/CCTV shot: set `canvas.style.filter = "grayscale(1) sepia(1) hue-rotate(58deg) saturate(2.4) contrast(1.35) brightness(1.15)"` on the three.js canvas for the cue range, high corner camera (fov ~62, zoom to ~9 on the face), plus a green REC HUD card.
- A shell pipe after a script that leaves a server running (`… | tail`) hangs forever; a backgrounded `&` render inside a tool call is cancelled when the call ends (`render_cancelled_parent_exited`).
- Renders and long jobs only with `run_in_background` (timeout 7200000), never chained with `&`; after a worker restart check the log for `EXIT` and restart.
- `nacht_setup.sh` leaves `http.server 8765` running, so its background job never ends: check for the copied projects instead.
- vidIQ: 3 YouTube uploads/day (reset 09:00 Berlin). `social_post_draft_update` drops `publishAt`: always resend `publishAt` + `privacyStatus`, check `scheduledFor`.
- Pull a scheduled video back (vidIQ `replaceScheduled` fails, "YouTube kept its publish time"): Windsor `youtube_update_video_details` with `privacy_status: private` and a far-future `publish_at`; delete only with the user's yes.

- **Caption lookup for counters:** search from `c[k0].s - 0.05`, not `>= c[k0].s` — the first word cap can start a few ms before the cue and `find` returns undefined, which kills the whole timeline (blank frames). Always open the page once in Playwright and check `pageerror` before snapshotting.
- **Faces in small door windows:** put the face so the eyes sit in the window centre and keep the vote buttons above the window (camera y lower), or the buttons hide the eyes.
- **Thumbnail:** take the hook frame (creature face over the setting), not an empty establishing shot.
- Long eerie role lines: `role_tempo` 1.16 keeps two-part stories under 35 s.
- **Memory:** the TTS model needs ~9 GB. Never run two TTS jobs, or Chromium (snapshot/render/Playwright), during TTS: OOM kills one (exit 137). After a container restart run `build.py` with `$HOME/.cache/viral-shorts/venv/bin/python` (system python lacks soundfile).
- **Creepy faces:** a cute face kills the scare. Use dark eye sockets with solid black eyes and a tiny highlight, angled brows and a toothy grin (Moon Man kit `projekte/mond/lib/moon.js`). For a "copy" of a character (mirror reflection), use the same kit figure and toggle a `.evil` black-eye overlay on single beats (kit `projekte/spiegel/lib/mirror.js`: bathroom, mirror with clipped reflection, cloth with a hand bump, hallway with sheet-covered mirrors).
- **Over-the-shoulder mirror shot:** back of the hero's head large in the foreground, the reflection inside the mirror. It makes a strong hook with a knock ripple from inside.
- **Forest kit** (`projekte/pfeif/lib/forest.js`): night forest with a path, a lantern item with its own `glow` (flicker via `.glow, .flame`), a cabin with a `.door` (`scaleX` opens it) and a tall creature with a `.wmo` mouth (tween `r` to talk). Shots with no forest need their own `<defs>` gradient; a gradient defined in another panel can be missing.
- **Laundry kit** (`projekte/waesche/lib/laundry.js`): `backyard({hoodie, still, clothes, day})` with a clothesline, `kitchen(outside, {lock})` whose back-door pane clips `outside`, and an empty `hoodie({face, limp, aL, aR})` creature (`.hsL/.hsR` sleeves, `.hmo` mouth). Keep pane mullions and window frames off faces; the last part's thumbnail must be a different shot from Part 1's. querySelectorAll has no `.reverse()`: spread it first. Windsor allows only 10 YouTube writes a day in total (uploads, details, thumbnails, replies), so budget them.
- **Two-part thumbnails:** use different frames (P1 the hook, P2 the final creature close-up), never the same image twice.
- **Container restarts:** check the vidIQ draft status before publishing again. A publish cut off by a restart is still a `draft` and needs one more `social_post_publish`.
- **Real globe hook** (`projekte/tanzwut`, True Horror format): Natural Earth data from npm `world-atlas` (land-110m + countries-50m cut to the region) baked into `lib/geo.js`, drawn with local `d3-geo` + `d3-array` UMD files. One GSAP tween on a proxy `{t}` calls `draw(t)` in `onUpdate` (orthographic rotate, then scale up), so seeking stays deterministic. Spin about 1.4 s, pin drop, zoom to the country (highlight fill) before the cut. No network at render time.

**Neujahrs-Kit (lib/newyear.js, projekte/silvester):** MAYA/RUTH, `oldYear()` (Kalenderblatt-Körper + Uhrkopf, `.ohand` tickt), `fw()` Feuerwerk, `balcony()`, `wall()` Glastür, `leaf({back})`, `confetti()`. Blick durch die Glastür: Figur bei x≈395 setzen, sonst teilt der Mittelsteg das Gesicht.
