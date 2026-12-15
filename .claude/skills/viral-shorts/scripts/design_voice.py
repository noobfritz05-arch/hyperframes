"""Second voices without cloning anyone: Qwen3-TTS VoiceDesign speaks from a text description.

Usage: <venv>/bin/python design_voice.py <preset> OUT.wav "Text" [OUT2.wav "Text 2" ...]
Presets (see references/story-video-plan.md "Voices"): kreatur, fof, fluester.
"""
import sys, time
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

PRESETS = {
    # the thing at the door imitating a parent: almost right, but wrong
    "kreatur": "Eine männliche Stimme, die versucht freundlich wie ein Vater zu klingen, aber heiser, zu langsam und "
               "zu ruhig ist, fast flüsternd, sehr nah am Mikrofon, unheimlich und leicht krächzend.",
    # Fakt-oder-Fiktion host: clear, mysterious, a bit faster
    "fof": "Ein deutscher Erzähler um die 35, mittlere bis tiefe Stimme, klar und deutlich, geheimnisvoll und "
           "spannend wie ein Mystery-Moderator, mittleres Tempo, sachlich aber mit Neugier.",
    # whispered key line for a story
    "fluester": "Eine leise geflüsterte männliche Stimme, sehr nah am Ohr, langsam, gehaucht, ohne Stimmton.",
}
preset, jobs = sys.argv[1], list(zip(sys.argv[2::2], sys.argv[3::2]))
torch.manual_seed(7)
t = time.time()
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
print("loaded", round(time.time() - t), "s", flush=True)
for out, text in jobs:
    t = time.time()
    w, sr = m.generate_voice_design(text=text, instruct=PRESETS.get(preset, preset), language="German")
    a = np.asarray(w[0], dtype=np.float32).reshape(-1)
    sf.write(out, a, sr)
    print("done", out, round(len(a) / sr, 2), "s audio,", round(time.time() - t), "s compute", flush=True)
