"""Speak German lines in the cloned narrator voice (Voicebox, Qwen3-TTS 1.7B Base).

Usage: <venv>/bin/python clone_voice.py OUT1.wav "Text 1" [OUT2.wav "Text 2" ...]
Env:   VOICEBOX_DIR (default /home/user/voicebox)
The reference recording + transcript live next to this script in ../assets/voice/.
"""
import asyncio, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.environ.get("VOICEBOX_DIR", "/home/user/voicebox"))
import numpy as np, soundfile as sf
from backend.backends.pytorch_backend import PyTorchTTSBackend

# VOICE_REF=<wav> (with <wav minus .wav>.txt beside it) swaps the narrator, e.g. the viral-shorts story voice
REF = os.environ.get("VOICE_REF") or os.path.join(HERE, "..", "assets", "voice", "erzaehler_ref.wav")
REF_TEXT = open(REF[:-4] + ".txt", encoding="utf-8").read().strip()
jobs = list(zip(sys.argv[1::2], sys.argv[2::2]))

async def main():
    b = PyTorchTTSBackend(model_size="1.7B")
    t = time.time()
    await b.load_model_async("1.7B")
    print("loaded", round(time.time() - t), "s", flush=True)
    prompt, _ = await b.create_voice_prompt(REF, REF_TEXT, use_cache=False)
    for out, text in jobs:
        t = time.time()
        audio, sr = await b.generate(text, prompt, language="de", seed=7)
        a = np.asarray(audio, dtype=np.float32).reshape(-1)
        sf.write(out, a, sr)
        print("done", out, round(len(a) / sr, 2), "s audio,", round(time.time() - t), "s compute", flush=True)

asyncio.run(main())
