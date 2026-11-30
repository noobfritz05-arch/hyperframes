---
name: banal-satire-video
description: Make a short German low-poly 3D satire video in the "Wusstest du, dass du nicht … musst, wenn …? … einfach … Denn …, … hingegen nicht." format (banal problem, normal fix, absurdly exaggerated alternative), with the cloned narrator voice (Voicebox), word-synced captions and physically clean 3D scenes (HyperFrames + Three.js). Use when the user asks for "so ein banales Video", a new idea in this format, or says "benutze den Satire-Skill" / "banal-satire-video". Also for ideas and fixes on these videos.
metadata:
  internal: true
---

# Banal 3D satire video

**Talk to the user in German** (chat, status, questions, summaries); the video text is German too.

Output: a 1080×1920 MP4, about 8–11 s, in the house style of the Kühlschrank/Klo/Nachbar/Akku videos:
the same low-poly character, the same narrator voice, word-by-word captions, ✅ / ⚠️ icons, small SFX.

## The format

Every video opens with the hook **„Wusstest du, dass …“** (user rule since the Umzug/Feuerwehr batch):

> „Wusstest du, dass du nicht [völlig übertriebene Lösung] musst, wenn [Alltagsproblem]? [Normale Lösung als kurzer Imperativ, mit „einfach“]. Denn [absurde Folge], [normale Lösung] hingegen nicht.“

Example: „Wusstest du, dass du nicht umziehen musst, wenn dein Zimmer unordentlich ist? Räum einfach auf. Denn ein Umzug kostet ein Vermögen, Aufräumen hingegen nicht.“
The older form („Wenn …, solltest du … und nicht …“) is only used when the user asks for it.

Ideas must be **banal but wildly over the top**, not clever life advice: tear down the wall instead of ringing, book a flight to reach the 5th floor, call the fire brigade to water flowers. When asked for ideas, give 5–6 with the line and one sentence of what is seen; recommend the two strongest. Keep it cartoonish, no real violence.

Five shots, one per clause. The hook shows the absurd image first, so the first second already grabs:
1. „Wusstest du, dass du nicht [Übertreibung] musst“: the absurd overkill ⚠️
2. „wenn [Problem]?“: the problem
3. „[Normale Lösung]“: the normal fix ✅
4. „Denn [Folge]“: the absurd consequence
5. „[normale Lösung] hingegen nicht“: back to the normal fix ✅

## Work loop

`SK=.claude/skills/banal-satire-video` (paths below are relative to it). The CLI is `npx hyperframes` (or a global `hyperframes`).
Before starting, read `references/learnings.md` and `references/graphics-roadmap.md`.

1. **Idea**: give the user 5–6 ideas (line + one sentence of what is seen), recommend two; the user picks. Never start a video on an idea they have not picked.
2. **Project + voice + captions in one command** (once per machine first: `$SK/scripts/setup_voice_env.sh <venv>`):
   `VENV=<venv> $SK/scripts/new_video.sh <project> "<Wusstest du, dass …? … . Denn …, … hingegen …>"`
   It copies the template, speaks the sentence in the cloned voice (one take), aligns the words, drafts `hud_cfg.json`, applies the captions and prints `window.__kShots`.
   Read the printed alignment: every `|` (pause) must sit after a comma or period; if a word is misheard, rephrase that word and run again.
3. **Timing**: paste the printed `window.__kShots` into `compositions/world.html`. Add one big SFX (impact, glitch) on the stressed word of shot 1 and shot 4 in `hud_cfg.json`, then `python3 $SK/scripts/make_hud.py <project> <project>/voice/align.json <project>/hud_cfg.json`.
4. **Scenes**: write `lib/sets.part.js` (each set at its own x offset: 0, 30, 60, 90) from the prop library first (`lib/props.part.js`: `propPlane`, `propTruck`, `propPalm`, `propTree`, `propSash`, `propStairs`, `propCrowd`, `propPhone`, `propSuitcase`, `propWateringCan`, `propCarton`, `propFlower`, `propPuffs`, `propSign`/`propLabel`/`propTextTex`, set dressing: `propPlant`, `propFrame`, `propClock`, `propRug`, `propShelf`, `propFloorLamp`, `propNightstand`), then build:
   `cat lib/base.part.js lib/props.part.js lib/sets.part.js > lib/build.js`
   Write the five shots in `compositions/world.html`. Copy patterns from the worked examples (each has `sets.part.js`, `world.html`, `hud_cfg.json`, `text.txt`):
   - `examples/akku`: phone in hand, kneeling, sparks, electrocution, charring
   - `examples/nachbar`: sledgehammer held with both hands, exploding brick wall, doorbell press, shower, door
   - `examples/umzug`: carrying a box on a sidewalk, moving truck, items flying into a basket, unrolling invoice, broom; `remap()` for hook order
   - `examples/feuerwehr`: watering can pour, phone at the ear (`reachArm`), fire truck with water cannon, growing water jet, flood, things washing away
   - `examples/hauswand`: front wall tipping out, window opened by its handle, sweating, crowd with phones, character in underwear
   - `examples/flug`: airport departure board, boarding pass + suitcase held, tall building with camera tilt, walking up stairs, beach with a passing plane
   - `examples/kraftwerk`: two-handed lever, power plant with cooling towers and steam, lying in bed, light switch press, room going dark, night city whose lights go out in a wave, Zzz
   (Older examples define their own helpers; new sets use the `prop*` library.)
5. **Graphics upgrade**: take the top item of "Next" in `references/graphics-roadmap.md`, build it into the shared code (template base/props/compositions) and use it in this video. Every video must look at least a little better than the last.
6. **Check**: `npx hyperframes lint`, then `npx hyperframes snapshot --at <one time per shot, plus mid-action moments> --no-end` and look at every still: full figure and face in frame, nothing inside anything, key prop readable. Fix, re-snapshot.
7. **Render** in the background, one render at a time (software GL, ≈10–14 min): `npx hyperframes render -o <out>.mp4`. Look at a contact sheet of the result before sending it.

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
5. Commit only the skill folder (`.claude/skills/banal-satire-video/`) with a `docs:`/`feat:` message and push it to the session's development branch; say in one line what was improved. Never push to `main` directly; a pull request carries it there.
