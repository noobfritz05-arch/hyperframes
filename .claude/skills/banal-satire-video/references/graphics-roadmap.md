# Graphics roadmap (gets better with every video)

The user wants every new video to look a bit better than the last one: nicer graphics, richer
scenes, more detail, clearer visual storytelling. The voice stays as it is.

**Rule:** every new video ships **at least one** item from "Next" below, built into the shared code
(`template/lib/base.part.js`, `template/lib/props.part.js`, `template/compositions/*.html`) so all later
videos get it for free. Then move the item to "Done" with the video name and one line on how it works.
Add new ideas to "Next" whenever you notice something that would look better.

Check each upgrade on snapshots of the new video before rendering; if an upgrade makes a frame worse
(noise, banding, slower than 15 min render), revert it and note why under "Tried, rejected".

## Next (ranked: biggest visible gain for the least render time first)

1. **Softer, warmer lighting (rest):** a faint coloured rim per set (warm indoors, cool outdoors); slightly stronger contact shadows under furniture. (The camera-side fill light is done.)
2. **Character polish (rest):** eyebrows that move more with each expression, slight cloth folds at the elbows/hips, a cleaner shirt-to-trousers seam.
3. **Camera life:** every shot gets a gentle push-in or arc (0.3–0.6 m over the shot) instead of a static frame; cuts land on the stressed word.
4. **Caption style:** a short pop-in (scale 0.85 → 1, 0.08 s) and the red key word slightly bigger; keep the timing rules unchanged.
5. **Shot transitions:** a quick whip (motion blur streak) or white flash only on the cut into the overkill shot and into the consequence shot.
6. **Particles with purpose:** water, dust, sparks and confetti use 2–3 sizes and fade out instead of popping.
7. **Depth:** light atmospheric fog on outdoor sets so far buildings fade a little.
8. **Ending card:** last 0.3 s holds on the ✅ shot with a tiny zoom; no extra text.

## Done

- (Realistic head) Human head shape with jawline and chin, side-part hair with structure and moderate volume, smaller eyes on the narrower face.

- (Smooth character) Round one-piece head with cheeks and chin, round nose/ears, eye highlights, smooth curls, collar/placket/cuffs/belt, hands with thumb, rounded sneakers; all smooth shading.

- (Mouth) Natural lips: upper lip with cupid's bow, fuller lower lip, parting line, soft bevel; open mouths with dark inside, tongue, teeth; new smirk for `smug`.
- (Frame check) `scripts/check_frames.mjs`: automatic CUT / FEET / HIDDEN / ICON / CAPTION / SMALL / FLICKER report before rendering.

- (Kraftwerk v2) Material detail: `propWoodMat` (grain, knots) and `propSpeckleMat` (plaster, concrete, asphalt); camera-side fill light `camFill` (0.28, dimmed to 0.06 in night scenes).

- (Kraftwerk) Set dressing: `propPlant`, `propFrame` (3 painted motifs), `propClock` (settable hands), `propRug`, `propShelf` (random books), `propFloorLamp` (glows), `propNightstand`. Rule: every interior gets 5–8 of them, every exterior trees/signs/poles.

- (Umzug/Feuerwehr/Hauswand/Flug batch) Prop library `props.part.js` (plane, truck, palm, tree, window sash, stairs, crowd, phone, suitcase, watering can, carton, flower, dust puffs, text signs) → new sets are assembled instead of modelled from scratch.
- (same batch) `reachArm` two-bone IK: hands really hold phones at the ear, window handles and suitcase grips.

- Idea: night scenes look best with emissive windows (canvas window grid as `emissiveMap`) and a wave of lights switching off by distance.

## Tried, rejected

- Path tracing (three-gpu-pathtracer) on CPU: ~76 s per sample, far too slow for 270+ frames.
