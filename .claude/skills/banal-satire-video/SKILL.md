---
name: banal-satire-video
description: Make a short German low-poly 3D satire video (gripping TikTok hook with an absurd overkill, everyday problem, „… einfach …“, „Denn …“ and a concrete payoff ending) with the cloned narrator voice (Voicebox), word-synced captions and physically clean 3D scenes (HyperFrames + Three.js). Use when the user asks for "so ein banales Video", a new idea in this format, or says "benutze den Satire-Skill" / "banal-satire-video". Also for ideas and fixes on these videos.
metadata:
  internal: true
---

# Banal 3D satire video

**Talk to the user in German** (chat, status, questions, summaries); the video text is German too.

Output: a 1080×1920 MP4, about 8–11 s, in the house style of the Kühlschrank/Klo/Nachbar/Akku videos:
the same low-poly character, the same narrator voice, word-by-word captions, ✅ / ⚠️ icons, small SFX.

## The format

> [Hook: the overkill in one punchy line] [the everyday problem] · [normal fix as a short imperative with „einfach“] · „Denn [absurde Folge] – [Schluss-Pointe].“

**The ending line (user rule: „… hingegen nicht“ is worn out, don't use it any more).** End with a concrete, visual payoff instead, and vary the pattern from video to video:
- **Concrete promise**: „… – der Lieferdienst klingelt in dreißig Minuten.“
- **Twist**: „… – und die Fliege ist immer noch da.“
- **Callback to the hook**: „… Und das Kraftwerk? Läuft einfach weiter.“
- **Short contrast without „hingegen“**: „Die Mikrowelle braucht dreißig Sekunden.“
The last shot shows exactly that payoff (the doorbell + pizza box, the fly still sitting there).

The structure stays (overkill → problem → normal fix → absurd consequence → normal fix), but the **first sentence is chosen per video** (see "The hook" below). „Wusstest du, dass du nicht … musst, wenn …?“ is one option, not a must.

Ideas must be **banal but wildly over the top**, not clever life advice: tear down the wall instead of ringing, book a flight to reach the 5th floor, call the fire brigade to water flowers. When asked for ideas, give 5–6, each with its best hook line and one sentence of what is seen; recommend the two strongest. Keep it cartoonish, no real violence.

Five shots, one per clause; the absurd image comes first, so the first second already grabs:
1. hook line: the absurd overkill ⚠️ (or, for a question hook, the problem in a striking image, then the overkill)
2. the problem
3. the normal fix ✅
4. „Denn [Folge]“: the absurd consequence
5. the ending line: the payoff of the normal fix ✅ (or a twist ending, e.g. the fly survives)

## Long format: escalation with slang (~20–30 s)

When the user wants a longer video or the youth-slang tone („Digga", „Bro", „Sheesh", „Wallah", „ehrenlos", „komplett lost", „du Lauch"), use this instead of the 5-shot sentence:

> [Hook: problem + refusal of the normal fix] · Level eins: [overkill 1]. [what breaks]? [Ausruf]. · Level zwei: … · Level drei: … · [Twist question]? [Twist answer]. [Slang punchline].

- The narrator talks like a mate who comments, not a teacher; slang words sit at the end of a beat (one per beat at most) and are coloured yellow (`"slang"` in `hud_cfg.json`), the things that break are red.
- Each level is bigger than the last (furniture → room → house); a „LEVEL n VON 3 · NAME" badge (`"badges"` in `hud_cfg.json`) sits top left during its level.
- The twist undoes the whole effort (the remote was under his butt) and the last word gets a visual pun (a leek drops on his head at „Lauch").
- Plan: `plan_shots.py <align> <cfg> "Aufstehen,Level,Level,Level,Und,Lag"` (any number of cut words) prints `s2..sN`; put beats inside shots (the hit, the rip) into `window.__kBeats` in `world.html` by hand from `align.json`.
- Reference: `examples/fernbedienung` (sofa, telescopic grabber, vase crash, drone shredding a curtain, tower crane lifting a roof, crane hook lifting the hero, leek).

## The hook (find the most exciting opening for every video)

Viewers decide in the first 1–2 seconds whether they keep watching. For every video, before generating the voice:
1. Write **3–4 hook variants** from different patterns and pick the strongest; tell the user which one and why in one line.
   - **Warning**: „Halt deinen Kaffee **niemals** in einen Vulkan, nur weil er kalt ist.“
   - **Superlative / judgement**: „Das ist die **dümmste Art**, in dein Haus zu kommen, wenn du den Schlüssel vergessen hast.“
   - **Short question + command**: „**Hunger auf Pizza?** Fahr bloß nicht bis nach Italien!“
   - **Flat statement that is already the punchline**: „Eine Fliege im Zimmer ist **kein Grund**, die Armee zu rufen.“
   - **Wusstest du**: „Wusstest du, dass du nicht das ganze Kraftwerk abschalten musst, wenn du schlafen willst?“
   - **Direct address / POV**: „Du machst es falsch, wenn du …“, „POV: …“
2. Pick the hook that wins this check:
   - the absurd picture is on screen from frame 0 and the first spoken word lands at 0.2 s (no intro, no logo, no title card);
   - the first sentence makes sense without the video and is under ~2.5 s spoken;
   - it opens a loop (the viewer wants to see how absurd it gets or how it ends);
   - the strongest word (niemals, dümmste, kein Grund, Hunger) is in the first three words and is a red caption word;
   - it is not the same pattern as the previous video, unless that pattern is clearly the best.
3. Keep viewers to the end: a cut every ~1.5–2.5 s, the biggest visual (explosion, flood, city going dark) in shot 4, a calm satisfying payoff or a twist in shot 5, total length 8–11 s so the loop restarts quickly.
4. Log which hook pattern each video used in `references/learnings.md` (and anything the user says about how it performed).

## The open loop (keep them watching to the very end)

The hook stops the scroll; the open loop keeps people until the last second. Build it into every video, text and picture together:
1. **Open a question in the first 2–3 s** that only the last shot answers: a question hook („Eine Fliege?") or a thing on screen whose fate stays open (the fly, the remote, the pizza). **No explicit promises** like „Warte aufs Ende", „Bleib bis zum Ende" or „Pass auf, was passiert" (user rule): the loop must come from the story itself.
2. **Keep one thing to follow through all shots**: the same prop, sound or character keeps appearing (the fly buzzes through every shot, the counter keeps rising, the van is on its way).
3. **Cut away at the peak (cliffhanger)**: stop the overkill shot one beat BEFORE the result (the tank aims – cut), show the normal fix, and only then reveal the consequence.
4. **Pay off as late as possible**: the answer is the last sentence and its funniest word is the last word; the last shot closes the loop with a callback to the hook (same word, same prop), ideally with a twist.
5. **Never resolve early**: nothing in shots 2–4 may answer the hook's question. Every shot ends on a small new question (what will he do? – where is the fly?).
6. `text_check.py` prints „Loop geöffnet" and „Loop schließt am Ende"; both must be ✓. In `world.html` the tracked thing gets its own line in `window.__kFocus` so the frame check keeps it in view.

## Work loop

`SK=.claude/skills/banal-satire-video` (paths below are relative to it). The CLI is `npx hyperframes` (or a global `hyperframes`).
**First, always:** `$SK/scripts/sync_skill.sh pull` – merges the newest version of this skill from `main` (other sessions improve it too). Then read `references/learnings.md` and `references/graphics-roadmap.md`.
On a fresh clone the SFX and voice reference are Git LFS pointers: run `git lfs pull --include=".claude/skills/banal-satire-video/**"` first (a 130-byte `.mp3` means it was not pulled).

1. **Idea**: follow `references/ideation.md` (problem × overkill family, at least two techniques, score the 5 gates, skip "Done"). Give the user 5–6 ideas (title, hook line, one sentence of what is seen, format), recommend two; the user picks. Never start a video on an idea they have not picked.
1b. **Text**: follow `references/writing.md`: write 3 versions with different hooks, run `python3 -I $SK/scripts/text_check.py "<text>" --target <s>` on each, fix every ✗, pick the best and say why in one line. Never voice a first draft.
2. **Project + voice + captions in one command** (once per machine first: `$SK/scripts/setup_voice_env.sh <venv>`):
   `VENV=<venv> $SK/scripts/new_video.sh <project> "<hook … . … einfach … . Denn … – [payoff].>" [first words of shots 2–5, e.g. "wenn,Stell,Denn,der"]`
   It copies the template, speaks the sentence in the cloned voice (one take), aligns the words, drafts `hud_cfg.json`, applies the captions and prints `window.__kShots`. Without the cuts argument it finds the shots for the „Wusstest du“ pattern or falls back to the spoken pauses; pass the cuts for any other hook.
   Read the printed alignment: every `|` (pause) must sit after a comma or period; if a word is misheard, rephrase that word and run again.
3. **Timing and sound**: paste the printed `window.__kShots` into `compositions/world.html`. Every big hit gets three things at the same time: the right SFX from the kit (table below), a `"flashes"` entry in `hud_cfg.json` and the time in `window.__kHits` (camera shake). Then `python3 $SK/scripts/make_hud.py <project> <project>/voice/align.json <project>/hud_cfg.json`.
4. **Scenes**: write `lib/sets.part.js` (each set at its own x offset: 0, 30, 60, 90; a set's ground and floors must stay within ±14 m of its offset, wide outdoor grounds go to x ≥ 120, or overlapping floors flicker) from the prop library first (`lib/props.part.js`: `propSofa`, `propRemote`, `propHook`, `propDrone`, `propLeek`, `propPlane`, `propTruck`, `propPalm`, `propTree`, `propSash`, `propStairs`, `propCrowd`, `propPhone`, `propSuitcase`, `propWateringCan`, `propCarton`, `propFlower`, `propPuffs`, `propSign`/`propLabel`/`propTextTex`, set dressing: `propPlant`, `propFrame`, `propClock`, `propRug`, `propShelf`, `propFloorLamp`, `propNightstand`), then build:
   `cat lib/base.part.js lib/props.part.js lib/sets.part.js > lib/build.js`
   Write the shots in `compositions/world.html`; call `setMood("indoor" | "outdoor" | "night")` at the top of each shot (warm/cool rim light, light fog outdoors) and let every shot move with `drift(...)`. Copy patterns from the worked examples (each has `sets.part.js`, `world.html`, `hud_cfg.json`, `text.txt`):
   - `examples/akku`: phone in hand, kneeling, sparks, electrocution, charring
   - `examples/nachbar`: sledgehammer held with both hands, exploding brick wall, doorbell press, shower, door
   - `examples/umzug`: carrying a box on a sidewalk, moving truck, items flying into a basket, unrolling invoice, broom; `remap()` for hook order
   - `examples/feuerwehr`: watering can pour, phone at the ear (`reachArm`), fire truck with water cannon, growing water jet, flood, things washing away
   - `examples/hauswand`: front wall tipping out, window opened by its handle, sweating, crowd with phones, character in underwear
   - `examples/flug`: airport departure board, boarding pass + suitcase held, tall building with camera tilt, walking up stairs, beach with a passing plane
   - `examples/vulkan`: long pole held with both hands over lava, mug melting in drips, microwave with turntable and button press, steam, mug at the mouth
   - `examples/kran-haus`: tower crane with cables to the roof, whole house lifted and tilted, furniture tumbling out of the door onto the street, pocket patting, locksmith van with readable label, second character holding up a key; uses `__kFocus`
   - `examples/kraftwerk`: two-handed lever, power plant with cooling towers and steam, lying in bed, light switch press, room going dark, night city whose lights go out in a wave, Zzz
   - `examples/pizza`: seated on a sofa with a thought bubble, phone shown to the camera, convertible with hands on the steering wheel on a scrolling highway (road, trees and a big green sign move, the car stays), day→dusk→night→day time-lapse, door that opens towards the wall, courier handing boxes over (`give` blend) and the hero turning to the camera
   - `examples/fliege` (open loop): a fly buzzing around the head through every shot (the tracked thing), swatting a moment too late, a tank bursting through a brick wall (bricks fly sideways out of its path), turret aiming – cut before the shot, window opened and the fly leaving, the payoff (back wall tipped outwards, furniture flattened, sooty hero, muzzle flash + shake), fly landing on the nose, cross-eyed close-up
   - `examples/weihnachten` (story format from a user script, ~24 s, 8 shots, youth slang): family seated at a table (`seat()` + hands on the table), `eyePair()` to bring food/objects alive (roast duck turning its head to the camera = eye contact with the viewer, potato rolling, baubles), wriggling fairy lights, Santa (hat + beard on the head, hair under the hat hidden), bathroom, knocking door, clock spinning three hours
   - `examples/fernbedienung` (long format): seated on a sofa, telescopic grabber from the hand, vase tipping off a sideboard and shattering, drone through a window, curtain strips torn off, tower crane lifting a roof (ropes via `link()`), hero hanging from a crane hook by the collar, leek landing on a head
   (Older examples define their own helpers; new sets use the `prop*` library.)
5. **Graphics upgrade**: take the top item of "Next" in `references/graphics-roadmap.md`, build it into the shared code (template base/props/compositions) and use it in this video. Every video must look at least a little better than the last.
6. **Check**: `npx hyperframes lint`, then the automatic frame check `node $SK/scripts/check_frames.mjs <project>` (needs `NODE_PATH=$(npm root -g)`; ~1 min, no rendering). It lists every moment where the figure or a focus prop is cut off (CUT), only the feet are cut (FEET), the face is hidden behind something (HIDDEN), the ✅/⚠️ badge or the caption sits on the face (ICON, CAPTION), the figure is tiny (SMALL), and floors that overlap in one plane and will flicker (FLICKER). Register props that must stay in frame with `window.__kFocus = (t) => [obj, …]` in `world.html`. Fix until it prints OK (a FEET line is fine for a deliberate medium shot; every HIDDEN or CUT line is a real problem, even a single sample – run again with step 0.1), then `npx hyperframes snapshot --at <one time per shot, plus mid-action moments> --no-end` and look at every still: nothing inside anything, key prop readable, it reads at a glance.
7. **Render** in the background, one render at a time (software GL, ≈10–14 min): `npx hyperframes render -o <out>.mp4`. Look at a contact sheet of the result before sending it.
   When the user asks how far a video is, answer with the bar from `python3 $SK/scripts/progress.py <render.log> <out.mp4>` (redirect the render output to a log file for this).

## Sound effects

`new_video.sh` synthesizes a comedy kit into `assets/audio/` (`scripts/make_sfx.py`, deterministic, no downloads), next to the template's whoosh/impact/glitch/ping/chime/pop. Pick the sound that matches the action, never a generic whoosh for everything:

| SFX | Use for | Volume |
| --- | --- | --- |
| shatter | glass, vase, plate breaks | 0.45 |
| bonk / boing | hit on the head, something lands or bounces (visual pun) | 0.5 / 0.4 |
| rip | curtain, paper, clothes tear | 0.45 |
| buzz / drill | drone, fly / drill, saw, power tools | 0.2 |
| rumble / creak | crane, truck, earthquake / roof, door, ladder | 0.45 / 0.4 |
| slide-up / slide-down | something lifts / falls, fail moment | 0.2 |
| scratch | freeze before the twist („Und die Fernbedienung?") | 0.35 |
| swish | fast camera move, throw | 0.3 |
| ding | level badge pops in | 0.3 |
| splash | water, flood, drink | 0.4 |
| impact-bass-1/2, glitch-1 | under the biggest hit (layer with the specific sound) | 0.4–0.55 |

## Voice (locked)

The narrator voice is finished: always the cloned voice from `assets/voice/` via `clone_voice.py` (Qwen3-TTS 1.7B, seed 7), one take per video. Do not change the reference, model, seed or speaking style, and do not try other voices, unless the user asks. Improve the captions around the voice instead (timing via `align.py`, look via the roadmap).

## Physical correctness (the user checks this)

Nothing may pass through anything. In every shot:
- `keepOut(hero, WALL_Z)` after posing: feet exactly on the floor, never in the back wall; the contact shadow stays on the floor.
- Held objects follow the hand (`atHand`); a hand that must land on a point with a bent elbow (ear, handle, grip) uses `reachArm(c, arm, target, pole)`; tools run through both hands (see the sledgehammer); buttons are pressed with `aimArm` so the fingertip lands on them, and the button moves in.
- Objects lie on surfaces (top + half thickness), cables run along floor and furniture, sitting figures sit on the edge with legs in front of the furniture.
- Hats/caps hide the hair under them. Flying debris flies away from the character.
- Reset every changed property at the top of `renderAt` so any frame renders the same in any order.

## Captions

Word by word, centred, Outfit 800, white with dark stroke; red for the "wrong" key words. A word shows 0.04 s before it is heard and hides exactly when the next one shows; nothing on screen in pauses. If captions drift, the transcript put words into a pause: `align.py` anchors on the real pauses, check `align.json`.

## Improvement requests

The user's prompt sheet `references/video-prompts.md` lists the usual asks: caption timing, collisions, grip, exaggeration, camera, voice emphasis, length, SFX. Apply the request, snapshot the affected moments, re-render.

## Keep improving this skill (always)

The user wants this skill to get better with every video: graphics a bit nicer each time (more detail, richer sets, clearer visual storytelling) and the making faster. Before starting, read `references/learnings.md` and `references/graphics-roadmap.md`. After a video is delivered (and after every correction the user asks for):
1. Add what was learned to `references/learnings.md`: the problem, and the rule or fix that solved it. New user preferences go under "User preferences".
2. If a fix is reusable, put it into the code too: a helper in `template/compositions/world.html` or `template/lib/base.part.js`, a script in `scripts/`, or a new worked example under `examples/<name>/` (its build file, `world.html`, `hud_cfg.json`).
3. Move the graphics upgrade you shipped to "Done" in `references/graphics-roadmap.md`; add new upgrade ideas to "Next". Props you modelled for this video that could appear again go into `template/lib/props.part.js` as a `prop*` factory.
4. Update this SKILL.md when the work loop or a rule changed.
5. Commit only the skill folder (`.claude/skills/banal-satire-video/`) with a `docs:`/`feat:` message, then run `$SK/scripts/sync_skill.sh publish`: it merges `main` (keeps other sessions' progress), pushes the session branch and puts the skill folder onto `main`. **The user allowed pushing this folder – and only this folder – directly to `main`, so every session always has the newest skill; no pull request needed.** On a merge conflict keep both sides' improvements (never drop another session's work), commit, publish again. If the push to `main` is refused, tell the user. Say in one line what was improved.
