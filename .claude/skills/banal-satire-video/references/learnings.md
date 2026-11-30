# Learnings (append-only log)

What we found out while making these videos. Read this before starting a video;
add to it after every video (see "Keep improving this skill" in SKILL.md).
Newest entries at the bottom. Each entry: what went wrong or what the user asked for → the rule or fix.

## User preferences
- Always answer the user in German: chat messages, status updates, questions and summaries.
- Ideas: banal everyday problem + a completely over-the-top, unrealistic fix (tear the wall down instead of ringing, book a flight to reach the 5th floor). Not clever life advice, not random nonsense; it should feel "krass übertrieben, aber cool".
- Exaggerate the visual payoff (the whole wall explodes, not a small hole).
- One consistent narrator: the cloned voice, spoken as one take. Never generate line by line (sounds like different people).
- Keep it short and to the point; German text, word-by-word captions.
- Every video starts with the hook „Wusstest du, dass du nicht … musst, wenn …?“, then the normal fix as a short imperative („Räum einfach auf.“), then „Denn …, … hingegen nicht.“ Shot 1 shows the absurd overkill so the hook lands visually.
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
