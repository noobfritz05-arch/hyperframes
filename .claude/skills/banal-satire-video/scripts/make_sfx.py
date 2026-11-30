"""Synthesize the comedy SFX kit (deterministic, no downloads, no binaries in git).

Usage: python3 -I make_sfx.py <out-dir>   (writes <name>.mp3 for every sound below; skips existing files)
new_video.sh runs it for every new project. Needs numpy + ffmpeg.

Sounds (name: what it is · where to use it):
  boing        rising-falling spring          · bounce, something lands on a head
  bonk         short hollow knock             · a hit on the head, a leek, a pan
  shatter      glass/ceramic burst + tinkles  · vase, window, plate breaking
  buzz         drone/insect hum (2 s)         · drone, fly, power tool idle
  drill        high whine with grit (1.5 s)   · drill, saw, blender
  rip          fabric/paper tear              · curtain, poster, clothes tearing
  rumble       deep long rumble (2.5 s)       · crane, earthquake, truck, explosion tail
  creak        wooden/metal creak             · roof lifting, door, ladder
  slide-up     slide whistle up               · something rises, a crane lift, „Level up“
  slide-down   slide whistle down             · something falls, fail moment
  scratch      record scratch                 · freeze frame, „Moment mal“, twist reveal
  swish        fast air swish                 · quick camera move, throw
  ding         bright bell                    · level badge, correct answer
  splash       water splash                   · water, flood, drink
"""
import os, subprocess, sys
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.005, r=0.2, curve=4.0):
    x = np.arange(n) / SR
    att = np.clip(x / max(a, 1e-4), 0, 1)
    dec = np.exp(-curve * x / max(r, 1e-4))
    return att * dec


def noise(d):
    return rng.standard_normal(int(SR * d))


def lowpass(x, k):
    # one-pole low pass; k in (0, 1], smaller = darker
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += k * (v - acc)
        y[i] = acc
    return y


def highpass(x, k):
    return x - lowpass(x, k)


def sweep(f0, f1, d, shape="exp"):
    n = int(SR * d)
    f = np.geomspace(f0, f1, n) if shape == "exp" else np.linspace(f0, f1, n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1.0
    return x / m * peak


def boing():
    d = 0.7
    x = t(d)
    f = 180 + 260 * np.exp(-x * 6) * np.abs(np.cos(x * 38))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.003, 0.5, 3)
    return y


def bonk():
    d = 0.35
    x = t(d)
    y = (np.sin(2 * np.pi * 310 * x) + 0.6 * np.sin(2 * np.pi * 620 * x + 1)) * env(len(x), 0.001, 0.12, 5)
    y += 0.5 * lowpass(noise(d), 0.2) * env(len(x), 0.0005, 0.02, 5)
    return y


def shatter():
    d = 1.4
    n = int(SR * d)
    y = highpass(noise(d), 0.3) * env(n, 0.001, 0.25, 5) * 0.8
    for i in range(28):
        st = int(SR * (0.02 + rng.random() * 0.9))
        f = 2500 + rng.random() * 5000
        dd = 0.06 + rng.random() * 0.1
        seg = np.sin(2 * np.pi * f * t(dd)) * env(int(SR * dd), 0.001, dd, 6) * (0.25 + rng.random() * 0.35)
        y[st:st + len(seg)] += seg[: n - st]
    return y


def buzz():
    d = 2.0
    x = t(d)
    f = 190 + 6 * np.sin(2 * np.pi * 5 * x)
    ph = 2 * np.pi * np.cumsum(f) / SR
    saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
    y = lowpass(saw, 0.25) * (0.8 + 0.2 * np.sin(2 * np.pi * 23 * x))
    fade = np.minimum(1, np.minimum(x / 0.08, (d - x) / 0.2))
    return y * fade


def drill():
    d = 1.5
    x = t(d)
    f = 900 + 120 * np.sin(2 * np.pi * 3 * x)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sign(np.sin(ph)) * 0.35 + 0.25 * highpass(noise(d), 0.4)
    y = lowpass(y, 0.35) * (0.85 + 0.15 * np.sin(2 * np.pi * 40 * x))
    fade = np.minimum(1, np.minimum(x / 0.05, (d - x) / 0.15))
    return y * fade


def rip():
    d = 0.55
    n = int(SR * d)
    x = t(d)
    grain = (rng.random(n) < 0.08 + 0.1 * np.sin(np.pi * x / d)).astype(float) * rng.standard_normal(n)
    y = highpass(grain + 0.3 * noise(d), 0.25) * np.sin(np.pi * x / d) ** 0.5
    return y


def rumble():
    d = 2.5
    x = t(d)
    y = lowpass(noise(d), 0.006) * 6 + 0.4 * np.sin(2 * np.pi * 42 * x) * np.exp(-x)
    return y * env(len(x), 0.05, 2.2, 1.5)


def creak():
    d = 0.9
    x = t(d)
    f = 95 + 40 * np.sin(np.pi * x / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    pulses = (np.sin(ph) > 0.92).astype(float)
    y = lowpass(pulses, 0.4) + 0.15 * np.sin(ph * 3)
    return y * np.sin(np.pi * x / d)


def slide(up):
    d = 0.6
    y = sweep(400, 1400, d) if up else sweep(1400, 350, d)
    x = t(d)
    vib = 1 + 0.02 * np.sin(2 * np.pi * 7 * x)
    return y * vib * np.minimum(1, np.minimum(x / 0.02, (d - x) / 0.08))


def scratch():
    d = 0.45
    x = t(d)
    rate = np.sin(2 * np.pi * 4.5 * x) * 1.0
    ph = np.cumsum(300 * np.abs(rate) + 60) / SR
    y = highpass(noise(d), 0.5) * 0.4 * np.abs(rate) + 0.5 * np.sin(2 * np.pi * ph * 4)
    return y * np.minimum(1, (d - x) / 0.05)


def swish():
    d = 0.35
    x = t(d)
    y = highpass(noise(d), 0.2)
    k = np.sin(np.pi * x / d) ** 2
    return lowpass(y, 0.3) * k


def ding():
    d = 1.2
    x = t(d)
    y = sum(a * np.sin(2 * np.pi * f * x) for f, a in [(1320, 1), (2640, 0.4), (3960, 0.2), (1980, 0.25)])
    return y * env(len(x), 0.002, 0.9, 3)


def splash():
    d = 0.9
    n = int(SR * d)
    y = lowpass(noise(d), 0.25) * env(n, 0.005, 0.45, 3)
    for i in range(14):
        st = int(SR * (0.05 + rng.random() * 0.5))
        dd = 0.04
        f0 = 600 + rng.random() * 900
        seg = sweep(f0, f0 * 2.2, dd) * env(int(SR * dd), 0.002, dd, 4) * 0.4
        y[st:st + len(seg)] += seg[: n - st]
    return y


SOUNDS = {
    "boing": boing, "bonk": bonk, "shatter": shatter, "buzz": buzz, "drill": drill, "rip": rip,
    "rumble": rumble, "creak": creak, "slide-up": lambda: slide(True), "slide-down": lambda: slide(False),
    "scratch": scratch, "swish": swish, "ding": ding, "splash": splash,
}


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(out, exist_ok=True)
    for name, fn in SOUNDS.items():
        dst = os.path.join(out, f"{name}.mp3")
        if os.path.exists(dst) and os.path.getsize(dst) > 1000:
            continue
        y = norm(fn().astype(np.float32), 0.85)
        pcm = (np.clip(y, -1, 1) * 32767).astype("<i2").tobytes()
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-c:a", "libmp3lame", "-b:a", "160k", dst], input=pcm, check=True)
        print("sfx", name)


if __name__ == "__main__":
    main()
