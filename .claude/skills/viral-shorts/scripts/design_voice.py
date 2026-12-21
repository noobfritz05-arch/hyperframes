"""Second voices without cloning anyone: Qwen3-TTS VoiceDesign speaks from a text description.

Usage: <venv>/bin/python design_voice.py PRESET OUT.wav "Text" [PRESET2 OUT2.wav "Text 2" ...]
Presets (see references/story-video-plan.md "Voices"): kreatur, papa, mama, kind, erzaehler_leise, fluester, fof — or a free description.
English (TTS_LANG=English): en_narrator, en_creature, en_mom, en_dad, en_kid.
"""
import os, sys, time
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

PRESETS = {
    # the thing at the door imitating a parent: almost right, but wrong
    "kreatur": "Eine männliche Stimme, die versucht freundlich wie ein Vater zu klingen, aber nicht ganz menschlich: "
               "tief, heiser, unnatürlich gleichmäßig und zu ruhig, sehr nah am Mikrofon, unheimlich und leicht krächzend.",
    # Fakt-oder-Fiktion host: clear, mysterious, a bit faster
    "fof": "Ein deutscher Erzähler um die 35, mittlere bis tiefe Stimme, klar und deutlich, geheimnisvoll und "
           "spannend wie ein Mystery-Moderator, zügiges natürliches Sprechtempo wie im Gespräch, sachlich aber mit Neugier, keine langen Pausen.",
    # the real parent (phone message): warm, tired, normal - the contrast makes the door voice wrong
    "papa": "Ein ganz normaler deutscher Vater um die 45, natürliche alltägliche Stimme, zügiges normales Sprechtempo, "
            "unaufgeregt und freundlich, spricht kurz eine Sprachnachricht von der Arbeit, nicht theatralisch.",
    # a mother (voice message, call through the door): natural, normal tempo
    "mama": "Eine ganz normale deutsche Mutter um die 40, natürliche warme Frauenstimme, zügiges normales Sprechtempo, "
            "unaufgeregt und liebevoll, nicht theatralisch.",
    # a child in a story: natural, not cartoonish
    "kind": "Ein deutsches Kind von etwa 9 Jahren, natürliche helle Stimme, leise und etwas ängstlich, normales Tempo, "
            "nicht übertrieben.",
    # creepy story narrator variant: quiet, close, suspenseful (still a voice, not a breathy whisper)
    "erzaehler_leise": "Ein deutscher Erzähler um die 40, tiefe ruhige Stimme, leise und sehr nah am Mikrofon, fast "
                       "flüsternd aber verständlich, unheimlich und spannend, normales Tempo.",
    # whispered key line for a story
    "fluester": "Eine leise geflüsterte männliche Stimme, sehr nah am Ohr, langsam, gehaucht, ohne Stimmton.",
    # English channel voices (from 22.12.2026)
    "en_narrator": "A male American storyteller around 35, deep warm voice, clear and close to the microphone, "
                   "mysterious and suspenseful like a late-night mystery podcast host, brisk natural conversational pace, no long pauses.",
    "en_creature": "A deep, hoarse, unnaturally calm male voice trying to sound friendly but not quite human, very close to the microphone, slow and eerie.",
    "en_mom": "An ordinary American mother around 40, natural warm voice, normal brisk pace, calm and loving, not theatrical.",
    "en_dad": "An ordinary American father around 45, natural everyday voice, normal brisk pace, friendly and relaxed, not theatrical.",
    "en_kid": "An American child about 9 years old, natural bright voice, quiet and a little scared, normal pace, not exaggerated.",
}
jobs = list(zip(sys.argv[1::3], sys.argv[2::3], sys.argv[3::3]))
torch.manual_seed(7)
t = time.time()
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
print("loaded", round(time.time() - t), "s", flush=True)
for preset, out, text in jobs:
    t = time.time()
    w, sr = m.generate_voice_design(text=text, instruct=PRESETS.get(preset, preset), language=os.environ.get("TTS_LANG", "German"))
    a = np.asarray(w[0], dtype=np.float32).reshape(-1)
    sf.write(out, a, sr)
    print("done", out, round(len(a) / sr, 2), "s audio,", round(time.time() - t), "s compute", flush=True)
