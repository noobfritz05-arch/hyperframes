# Learnings (append-only log)

What we found out while making these videos. Read this before starting a video;
add to it after every video (see "Keep improving this skill" in SKILL.md).
Newest entries at the bottom. Each entry: what went wrong or what the user asked for → the rule or fix.

## User preferences
- The skill is used ONLY when the user names it explicitly (/banal-satire-video, „Satire-Skill“). Its description says so; do not trigger it for other video requests.
- No announced open loops: never „Warte aufs Ende“, „Bleib bis zum Ende“ or similar in the text. The tension comes from a question hook, a tracked thing, a cliffhanger cut and a late callback.
- The skill must update itself everywhere and keep improving: `sync_skill.sh pull` before work, `sync_skill.sh publish` after every improvement. The user allowed pushing the skill folder (only it) straight to `main`.
- Hair style (FINAL, user): the original faceted low-poly tufts, but FINER – every big tuft split into 3–4 smaller flat-shaded dodecahedrons, plus the faceted base layer and small fill tufts. Angular, not smooth, not spiky, not a quiff.
- No more „…, [X] hingegen nicht.“ endings (worn out). End with a concrete payoff, twist or callback, different from the previous video.
- The voice is final: keep the cloned narrator exactly as it is. Improve captions, graphics, detail and visual storytelling instead, a bit with every video (see graphics-roadmap.md).
- The user picks the idea from the 5–6 suggestions; the skill should make the generation faster and the result higher quality.
- Always answer the user in German: chat messages, status updates, questions and summaries.
- Ideas: banal everyday problem + a completely over-the-top, unrealistic fix (tear the wall down instead of ringing, book a flight to reach the 5th floor). Not clever life advice, not random nonsense; it should feel "krass übertrieben, aber cool".
- Exaggerate the visual payoff (the whole wall explodes, not a small hole).
- One consistent narrator: the cloned voice, spoken as one take. Never generate line by line (sounds like different people).
- Keep it short and to the point; German text, word-by-word captions.
- The opening line is chosen per video for the strongest TikTok hook (warning, superlative, question, statement, Wusstest du …; see SKILL.md "The hook"). Earlier rule: every video starts with „Wusstest du, dass du nicht … musst, wenn …?“, then the normal fix as a short imperative („Räum einfach auf.“), then „Denn …, … hingegen nicht.“ Shot 1 shows the absurd overkill so the hook lands visually.
- When asked for ideas: give 5–6 with the line + one sentence of what is seen, recommend the best two, wait for the pick.

## Captions
- Whisper put words inside a long pause → captions late in the second sentence. Fix: `align.py` anchors on real pauses (silencedetect) and spreads words by syllables; a sentence end closes its segment.
- Two words visible for one frame at every change → a word must hide exactly when the next shows (`make_hud.py` does this).
- Captions vanish in pauses; a word shows 0.04 s before it is heard.

## Physical correctness (user checks this closely)
- Head went into the wall / feet into the floor → `keepOut()` after every pose: feet exactly on the floor (measure legs + torso only, not the contact-shadow plane), never past the wall face; keep the contact shadow on the floor.
- A kneeling figure with feet on the floor cannot reach a floor socket → put the target at reachable height (second socket above the nightstand) instead of sinking the figure.
- Phone went through the nightstand → objects lie flat on the top surface; cables run along floor and furniture edges.
- Phone floated next to the hand → held objects follow the hand world position every frame.
- Sledgehammer not held → both arms swing together, hands meet in front of the chest, the handle runs through both hands.
- Doorbell not pressed → place the character so the straight arm reaches the button exactly (`aimArm`), move the button in.
- Hair poked through the shower cap → hide the hair tufts under hats/caps.
- Debris flew through the character → debris only flies away from the character.
- Sitting legs went into the bed → sit on the edge, legs in front of the furniture.

## Rendering
- Software GL: ~7–14 min per 8–11 s video at 1.5× supersampling. Render in the background, one at a time.
- Snapshot every shot before rendering; check face/head not cropped and the key prop is in frame.

## Framing and posing (Umzug/Feuerwehr batch)
- Portrait frames are narrow (horizontal FOV ≈ 24° at fov 40): a camera 4 m away sees only ±0.85 m. Put the figure at one end of a long prop (flower bed, room) and shoot diagonally along it, or pull back to 8–10 m for wide shots.
- Raised ground (sidewalk) → `stand(c, groundY, wallZ)` after posing.
- Props must stay out of the walk path; vehicles carry their label on the faces the camera sees.
- `between()` needs an Object3D (use a `holdPt`), not a Vector3.
- Hand to a point that needs a bent elbow (phone at the ear) → `reachArm(c, arm, target, pole)` two-bone IK in the template; `aimArm` only does straight arms.
- Captions: a word one before a pause that follows punctuation belongs to the next segment (`align.py` punctuation rule).

## Hook batch (Umzug, Feuerwehr, Hauswand, Flug)
- „Wusstest du“ order: shot 1 = the overkill. To reorder an existing 5-shot world, keep its old `__kShots` and map time with `remap()` (see `examples/umzug/world.html`): new shot i plays old shot ORDER[i].
- Whisper stretches the last word before a pause into the pause and can run ~0.5 s late mid-take. `align.py` now anchors on word starts, ignores breaths < 0.12 s, and moves a punctuated word that landed after a pause back before it. Always read the printed alignment: each `|` must sit after a comma/period.
- Flying items (tidy-up, debris) must not pass the figure: put the figure outside every flight path, then check a still at mid-flight.
- `stand()` set the contact shadow twice as high on raised ground → fixed (shadow at gy + 0.012).
- Stairs: pose the walk, then raise the figure to the highest step top under either foot (heel + toe of both feet); the back foot may hover a little, nothing goes into a riser.
- Window opening: hinge the sash, keep the figure outside the swing arc, and drive the hand with `reachArm` to a `handleTip` on the sash every frame.
- Removing a wall: pivot it on its outer bottom edge and tip it away from the figure (onto the lawn), dust at landing.
- Canvas text signs with a round badge need `transparent: true` or the corners show black.
- Narrow portrait frame: a camera can tilt from the figure up to a far target (5th floor) within one shot instead of framing both.

## Kraftwerk
- Lying in bed: rotate the figure `-PI/2 + 0.06` around x (feet at the origin, head towards the headboard, face up; the small tilt lifts the head onto the pillow) and set y explicitly (`BED_TOP + 0.2` with a 5 cm duvet and 7 cm pillow). Hide the contact shadow. A tall box "blanket" over the body reads as a block: let him lie on the duvet instead.
- Two-handed lever: hands via `reachArm` to both ends of the handle every frame; keep the lever travel short enough that the handle stays in front of the chest (otherwise the hands vanish behind the body); turn the figure ~55° towards the camera so the face shows.
- Narrow portrait: aim the camera at the figure first, the background (towers, building) only has to peek in.
- `box(..., parent)` always needs its parent argument; without it the build throws and every frame renders blank.
- Darkness: drop hemi to ~0.07 and key to ~0.18 with a blue moon colour; emissive windows then glow nicely.

## Flickering floors (user report on Kraftwerk)
- The power plant ground (80 m wide at x = 0) and the city ground (120 m wide at x = 60) reached into the bedroom at x = 30 at the same height as its floor → z-fighting, the floor "glitched". Rule: every set's ground stays within ±14 m of its x offset; wide outdoor grounds go to their own far offset (x ≥ 120). Check a still of every interior for flicker/patches before rendering.
- Graphics upgrade shipped with the fix: `propWoodMat` (wood grain planks) and `propSpeckleMat` (plaster/concrete/asphalt noise) and a soft camera-side fill light (`camFill`).

## Fernbedienung (first long-format video, ~20 s)
- User wants to stand apart from the earlier „Wusstest du" videos: escalation in three levels, a narrator who comments in youth slang instead of lecturing, a twist ending; no swearing („Scheiß-") — slang and funny words instead (Digga, Bro, Sheesh, Wallah, ehrenlos, komplett lost, du Lauch).
- 44 words in one take = 19.3 s of voice; for a true 30 s video write ~65–70 words.
- Whisper writes „Sheesh" as „Schisch", „Wallah" as „Walla" and drops a leading „Digga."; `align.py` still matched them (difflib on the neighbours), check the printed alignment anyway.
- Fresh clone: SFX were Git LFS pointers (`make_hud.py` failed on ffprobe) → `git lfs pull` for the skill folder first.
- Overlapping SFX on the same Studio lane gave lint warnings → `make_hud.py` now puts each clip on the first free lane.
- A crane hook placed at the collar (+0.5 m) sat on the head: put the hook tip behind the back (local z -0.42, y 1.6) so the block hides behind the body.
- A small prop flying in a wide room shot (drone) is unreadable: scale it ~1.8× and frame it at 2–3 m.
- A falling object for the punchline must stay in frame: a leek that bounces off leaves the shot; let it land and lie on the head, wobbling out, with the leaves (the readable part) inside the frame.
- Close-ups of the face: keep the whole beanie in frame (camera ≥ 1.6 m from the head).
- Seated on a sofa: poseSit, torso.rotation.x = -0.2 (slouch), y = SEAT_Y + 0.07 - 0.92, hide the contact shadow; the feet then just touch the floor at seat height 0.45.

## Skill update: writing, ideas, sound, impact
- User wants better graphics, always the best sentences, better word choice and creative ideas in every video → `references/writing.md` (3 versions, scoring, slang lexicon, sentence shapes) + `scripts/text_check.py` (length estimate, swearing, sentence length, filler, hook word, slang density, last word) and `references/ideation.md` (problem × overkill matrix, techniques, 5-gate scoring, idea bank, done list).
- The template's 8 SFX were too generic (whoosh on everything) → `make_sfx.py` synthesizes 14 action-specific sounds; the user listens to `alle-soundeffekte` style reels to judge them (synthetic: cartoon sounds are good, shatter/splash/rip are the weakest).

## Hook log
- Kraftwerk: „Wusstest du …“ · Vulkan: warning „niemals“ · Kran-Haus: superlative „dümmste Art“ · Pizza: question „Hunger auf Pizza?“ · Fliege: statement „kein Grund“ + twist ending. · Fernbedienung (long format): slang address + refusal „Digga. Die Fernbedienung liegt zwei Meter weg. Aufstehen? Niemals, Bro.“

## Mouth (user request: "less like an open circle, more natural")
- Old: boxes for neutral/smile and a torus ring for surprise → looked like an open circle. New in `template/lib/base.part.js`: closed lips built from two extruded, bevelled shapes (thinner upper lip with a cupid's bow, fuller lower lip in a lighter rose) and a dark parting line; `happy` corners up, new `smug` mouth (one corner up), `frozen` = slightly open oval with dark inside, tongue and lip rim (upper thin, lower full), `chatter` = teeth rows with gaps inside the lip rim. Colours close to the skin (0xa85f58 / 0xbd736a). `setExpr(c, "smug")` now shows the smirk instead of the smile.
- Old examples keep their own copy of the base; new projects get the new mouth from the template.

## Automatic frame check (`scripts/check_frames.mjs`)
- First run found real misses that looking at stills had not: shoes cut by the frame edge in the bed shots and a cut shoulder at the light switch (Kraftwerk), cut legs in the kitchen medium shots (Vulkan). Use exact vertex bounds, not Box3 of rotated parts (those are too big and give false alarms).

## Kran-Haus (first video built with the frame check)
- The check caught 5 real problems before any render: mailbox right in front of the camera, figure outside the frame while phoning, sofa wider than the door it had to come out of, van parked in front of the final scene, and a camera standing inside a tree crown (HIDDEN).
- Things that leave through a door/window must be narrower than the opening (swap a sofa for an armchair, scale shelves/tables to 0.85), and appear well outside the wall (exit point ≥ 1 m in front of it).
- Vehicle labels: `propTruck` puts the label on +z and -x; when the van drives towards -x (rotation π), the camera has to look from the -z/-x side to read it.
- A camera that must show the figure and something far behind it: put the camera beside the building, aim along a diagonal, and put the figure on that line at 4–5 m.

## Smooth character (user request: "less angular, more realistic: face, hair, clothes, hands")
- `makeChar` now uses smooth-shaded materials and round geometry with the same joints and sizes (poses, reachArm, handOf keep working; the hand group must stay the last child of the elbow).
- Head: ONE deformed sphere (lower half narrows into cheeks and a soft chin, front pushed forward so the mouth sits on the surface). Separate chin/cheek spheres made visible lumps – don't.
- Eyes moved to z 0.236 (they sank into the rounder face), with a small highlight. Brows: rotate the geometry, not the mesh – `setExpr` overwrites `rotation.z` of the brows every frame.
- Hair: icosahedron detail 2 curls (smooth) plus small curls; nose/ears round; shirt with placket, collar, cuffs; belt; hands = palm + curled fingers + thumb; sneakers with a sole.

## Realistic head + side part (user: "Kopfform wie bei einem echten Menschen", "Jawline", "Seitenscheitel schräg nach oben", "Haare nicht so hoch, mehr Struktur, etwas Volumen")
- `HEAD(nx, ny, nz)` in makeChar maps a unit direction to the head surface: oval (x 0.8, y 1.12), back of the skull, forehead sloping back, temples, cheekbones, jaw angle at ny ≈ -0.5, defined chin. Exposed as `P.headSurface`; the hair cap is built from the same function, so hair always fits the head.
- Features moved onto the narrower face: eyes ±0.083 at z 0.218 (smaller), ears ±0.2, brows ±0.085.
- Hair: cap = sphere triangles above a hairline (`0.1 + 0.52·nz` in front, `0.68·nz` at the back down to the nape) pushed 4.5 % outside the head; long narrow capsule strands laid along the scalp with a basis (side, comb, normal); side part at nx = -0.32 kept clear and drawn as a thin skin line; the big side combed across and up (tips lift at the front). Big blobs and tilted caps looked like a helmet or left the back bald.
- Hair, FINAL: "zackig" meant the ORIGINAL faceted low-poly tufts (flat-shaded dodecahedrons) from the first videos – the user disliked both the smooth strands and the spiky cones ("sieht scheiße aus"). Keep the original tufts (x × 0.85 for the narrower head, front tufts slightly higher, 3 extra tufts fill the back). Rejected attempt: flat 6-sided cones with the base on the scalp, tips along the comb direction; tips stand up only at the front of the big side (swept diagonally up), lie close at the sides and are combed down at the back. Fully standing spikes everywhere looked like a hedgehog.
- Hair fill (user: "ein paar mehr Blöcke, die Lücken füllen"): a faceted base layer (icosahedron detail 2, pushed 6 % outside HEAD, cut along the hairline) under the tufts, plus 12 smaller fill tufts placed on HEAD directions. No scalp shows through from any angle.
- Quiff build (reference image): smooth cap for sides/back along the hairline + LatheGeometry teardrop clumps (round base, pointed tip; scale x wide, y long, z thin). Front row of 5 across the forehead (`S2` normalises the direction before `HEAD`), each with a tip clump flicking back and to the side; three rows behind, the back row pointing DOWN along the skull. Tube/ribbon clumps with Frenet frames twisted and looked crumpled – don't.
- Final hair: user showed a screenshot of the first faceted hair and asked "wie da, aber ein bisschen feiner, dennoch eckig" → split tufts into 3–4 smaller dodecahedrons (r × 0.6–0.72) around each original spot. The quiff attempt (smooth teardrops) was dropped.

## Pizza (first video after merging the other session's skill: setMood, drift, shake, SFX kit, text check)
- Text check caught a 18-word sentence in the first draft; 3 versions → the question+warning hook with an exact number won. Don't reuse the previous video's hook pattern („dümmste Art" was Kran-Haus).
- Driving: keep the car still and scroll the road (stripes, trees, signs by `(x - t·v) mod L`), wheels spin; much easier to frame than a moving car.
- Doors in the back wall must open towards the side the camera is NOT on, or the open leaf hides the doorway.
- A hand-over: `give = sm(...)`, the object lerps from the giver's hold point to the receiver's; both characters' hands follow the object while they touch it; end with the receiver turning to the camera (the payoff needs a face).
- The frame check also catches syntax errors ("SCRIPT ERROR") before any render.
- Hook log: Pizza = short question + warning („Hunger auf Pizza? Fahr niemals nach Italien!") with a concrete ending („Der Pizzabote? Dreißig Minuten.").
- NEVER wave away a HIDDEN line from `check_frames.mjs`: in Pizza a one-sample HIDDEN at 5.55 s was a roadside tree scrolling right through the camera (a fully green frame in the render). Scrolling props must stay on the far side of the road / behind the camera; re-check with a finer step (`check_frames.mjs <project> 0.1`).

## Fliege (first video with the open loop)
- Open loop in practice: question hook („Eine Fliege?") + (explicit promise „Warte aufs Ende." – the user does NOT want that any more) + the fly in every shot + cliffhanger cut (turret aims, cut to the window) + callback ending („Und die Fliege? Sitzt auf deiner Nase."). text_check reports both loop lines ✓.
- A walled room that must be flattened: put the back wall on a pivot at its outer bottom edge (`backPivot`) and tip it outwards onto the lawn; flatten furniture by scale.y; move the backdrop and trees out of the fallen wall's footprint.
- A tracked small prop: cartoon-size it (×1.8) in wide shots, real-ish (×0.95) in the close-up; it goes in `__kFocus` so the check keeps it in frame and does not count it as HIDDEN.
- check_frames now treats a figure taller than 2.2 frame heights as a deliberate close-up (only the head must be in frame) and ignores focus props passing the face.
- Swatting: aim the hand where the fly was 0.35 s ago – it never looks like he holds it.
- Furniture placement: check every standing spot of every shot (the armchair stood where he opens the window).

## Weihnachten (user script, youth slang, story format)
- User scripts: keep the escalation and the twist, cut to ≤ 9-word sentences (~30 s budget, the take came out at 23 s), slang words in yellow (`"slang"`), no icons for a pure story (put the icon windows after the end).
- "Talks to YOU" = looks into the camera: the duck turns its head to the camera, not to the hero.
- Objects coming alive: `eyePair(parent, r, …)` with scale 0 → 1; small props must face the camera they are filmed from.
- Save usage: one combined snapshot round, fix only what is visibly wrong, then render; frame-check lines about the hero in shots where an object is the subject can be ignored.
