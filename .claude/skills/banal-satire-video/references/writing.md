# Writing the line (immer die besten Sätze)

The voice is fixed, so the words carry the comedy. Every video's text goes through this page and
`scripts/text_check.py` before the voice is generated. Never generate a voice take from a first draft.

## The loop (every video)

1. Write **3 full versions** of the text, each with a different hook pattern (see SKILL.md "The hook").
2. Run `python3 -I $SK/scripts/text_check.py "<text>"` on each. Fix every ✗ it prints.
3. Score each version 1–5 on the five questions below; take the highest total. Tell the user the
   winner in one line and why ("stärkster Hook: ‚Niemals' im zweiten Satz, Pointe kommt als letztes Wort").
4. Read it aloud in your head at the narrator's pace (~2.3 words/s). Anything that stumbles gets cut.

| Question | 5 means |
| --- | --- |
| Hook: would you stop scrolling after 2 s? | the absurd picture + a strong word are in the first sentence |
| Picture: can every sentence be shown? | each clause names something the camera can see |
| Rhythm: short, short, long, short? | no sentence over 9 words, beats of 2–4 words |
| Punch: is the funniest word the last one? | the last word is the payoff (Lauch, Hintern, Mallorca) |
| Fresh: is there one surprising word? | at least one word nobody would expect (Baukran, Lauch, Kraftwerk) |

## Word choice

- **Concrete beats abstract.** „Baukran" not „große Maschine", „zwei Meter" not „ein Stück weg",
  „vier Milliarden" not „sehr viel Geld". Numbers are funny when they are exact.
- **Strong verbs, present tense, du-form.** „Du reißt das Dach ab" not „Das Dach wird entfernt".
- **Cut filler:** eigentlich, irgendwie, halt, mal, einfach (except the one „einfach" in the short
  format's normal fix), sehr, wirklich, quasi, sozusagen, dann (unless it is a beat).
- **One idea per sentence.** If a sentence has „und" twice, split it.
- **The funniest word goes last** in its sentence and the funniest sentence goes last in the video.
- **Callbacks:** repeat one phrase exactly („Vor dir? Günter.", „Level eins/zwei/drei") so the
  viewer can predict the rhythm and enjoys the break of it.
- **Questions as beats:** „Die Vase?" – pause – „Sheesh." A question + one-word answer is the
  fastest joke shape we have; use it 2–3 times per long video, not every line.
- **No swearing** (no „Scheiß-", no slurs): the user wants slang and funny words instead.

## Slang and funny words (Lexikon)

Use **one** slang word per beat, at the end of the beat, never two in a row. Mix the families:

| Family | Words | Best spot |
| --- | --- | --- |
| Anrede | Digga, Bro, Brudi, Alter, Junge, Kollege | first word of the video, end of a refusal („Niemals, Bro.") |
| Staunen | Sheesh, Wallah, Krass, Junge Junge, Oha | right after the damage is shown |
| Urteil | komplett lost, ehrenlos, Ehrenmann/Ehrenfrau, wild, cringe, nicht sicher | the beat after the reaction |
| Liebevolle Beleidigung | du Lauch, du Pfeife, du Vollpfosten, du Lappen, du Kek, du Keks | the very last word of the video |
| Oma-Kontrast | Potzblitz, Herrgottsakra, Sapperlot, Heiliger Bimbam, Papperlapapp | a second character (an old lady, a neighbour) |
| Behörden-Deutsch (Kontrast) | ordnungsgemäß, fristgerecht, Antrag auf …, gemäß Paragraf | an absurd official step („Antrag auf Fernbedienung") |

Visual puns are the strongest endings: a literal **Lauch** for „du Lauch", a **Keks** for „du Keks",
a **Pfeife** whistling for „du Pfeife". Build the prop (`propLeek`, …) and drop it on the word.

## Open loop without saying it

Never announce the loop („Warte aufs Ende", „Bleib bis zum Ende", „Pass auf, was mit … passiert" are banned by the user). Open it with a question hook or by naming the thing whose fate stays open in the first sentence, and close it with „Und [X]?" + the answer as the last beat. Name the tracked thing in the first sentence and again in the last (the checker looks for that callback).

## Sentence shapes that work

- **Refusal hook:** „[Problem]. [Normal fix]? Niemals, Bro." → the viewer knows it will escalate.
- **Level beat:** „Level [n]: [Overkill]. Die/Der [Opfer]? [Ausruf]."
- **Twist question:** „Und [das Ding]?" + one short answer sentence + one slang punchline.
- **Short-format sentence:** „[Hook]. [Normal fix] einfach. Denn [absurde Folge]." + a concrete payoff (see SKILL.md "The ending line"; „… hingegen nicht" is worn out, never use it).
- **Superlative hook:** „Das ist die dümmste Art, [Ziel]."
- **POV hook:** „POV: Du willst nur [Kleinigkeit]." (works best with an escalation)

## Length

- The narrator speaks about **2.3 words per second** (44 words = 19.3 s). Plan: 8–11 s ≈ 20–26 words,
  20 s ≈ 45 words, 30 s ≈ 65–70 words. `text_check.py` prints the estimate.
- Long format: 3 levels for 20 s, 4–5 levels for 30 s. Never pad with filler to reach a length;
  add a level or a second twist instead.
