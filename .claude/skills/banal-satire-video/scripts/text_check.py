"""Check a video text before the voice is generated (references/writing.md).

Usage: python3 -I text_check.py "<text>" [--target 20]
Prints the estimated spoken length, then ✓/✗ lines for the writing rules, and a score.
Exit code 1 when a hard rule fails (swearing, a sentence that is far too long).
"""
import re, sys

WPS = 2.28  # narrator pace measured on Fernbedienung (44 words = 19.3 s)
FILLER = {"eigentlich", "irgendwie", "halt", "mal", "sehr", "wirklich", "quasi", "sozusagen", "eben", "ja", "doch", "total"}
SWEAR = re.compile(r"schei(ß|ss)|fick|fotze|hurensohn|wichser|arsch(loch)?\b", re.I)
SLANG = {"digga", "bro", "brudi", "alter", "junge", "kollege", "sheesh", "wallah", "krass", "oha", "lost", "ehrenlos",
         "ehrenmann", "ehrenfrau", "wild", "cringe", "lauch", "pfeife", "vollpfosten", "lappen", "kek", "keks",
         "potzblitz", "herrgottsakra", "sapperlot", "bimbam", "papperlapapp"}
STRONG = {"niemals", "nie", "dümmste", "kein", "keine", "hunger", "stopp", "pov", "achtung", "warum", "wusstest", "digga", "bro"}


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    target = None
    if "--target" in sys.argv:
        target = float(sys.argv[sys.argv.index("--target") + 1])
        args = [a for a in args if a != sys.argv[sys.argv.index("--target") + 1]]
    text = " ".join(args).strip()
    words = text.split()
    low = [re.sub(r"[^a-zäöüß]", "", w.lower()) for w in words]
    sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]
    est = len(words) / WPS
    hard = False
    score = 0
    print(f"{len(words)} Wörter · {len(sents)} Sätze · ≈ {est:.1f} s gesprochen (+0.8 s Video)")
    if target:
        need = round(target * WPS)
        ok = abs(est - target) < 2.5
        print(("✓" if ok else "✗"), f"Ziel {target:.0f} s ≈ {need} Wörter" + ("" if ok else f" (gerade {len(words)})"))
        score += ok
    m = SWEAR.search(text)
    if m:
        print("✗ Schimpfwort:", m.group(0), "→ durch Slang/lustiges Wort ersetzen (writing.md, Lexikon)")
        hard = True
    else:
        print("✓ keine Schimpfwörter")
        score += 1
    long_s = [s for s in sents if len(s.split()) > 9]
    if long_s:
        for s in long_s:
            print(f"✗ zu lang ({len(s.split())} Wörter, max 9): „{s}“")
        hard = hard or any(len(s.split()) > 14 for s in long_s)
    else:
        print("✓ jeder Satz ≤ 9 Wörter")
        score += 1
    fill = sorted({w for w in low if w in FILLER})
    if fill:
        print("✗ Füllwörter:", ", ".join(fill))
    else:
        print("✓ keine Füllwörter")
        score += 1
    first = low[: min(len(low), 8)]
    hook = [w for w in first if w in STRONG]
    if hook:
        print("✓ starkes Hook-Wort vorne:", ", ".join(hook))
        score += 1
    else:
        print("✗ kein starkes Wort in den ersten 8 Wörtern (niemals, dümmste, kein, Digga, POV, Hunger …)")
    sl = [i for i, w in enumerate(low) if w in SLANG]
    if sl:
        pairs = [(a, b) for a, b in zip(sl, sl[1:]) if b == a + 1 and low[a] not in ("komplett",)]
        dens = len(sl) / max(1, len(sents))
        print(("✓" if not pairs else "✗"), f"Slang: {len(sl)}× ({', '.join(words[i].strip('.,?!') for i in sl)})" + (" – zwei direkt hintereinander" if pairs else ""))
        if dens > 1.2:
            print("✗ zu viel Slang: höchstens eins pro Beat")
        else:
            score += 1
    else:
        print("· kein Slang (ok fürs Kurzformat)")
    last = low[-1] if low else ""
    weak_end = last in {"nicht", "es", "das", "so", "auch", "ist", "hat", "wird"}
    print(("✗" if weak_end else "✓"), f"letztes Wort: „{words[-1] if words else ''}“" + (" – schwach, die Pointe gehört ans Ende" if weak_end else ""))
    score += not weak_end
    q = sum(1 for s in sents if s.endswith("?"))
    print(("✓" if 1 <= q <= 5 else "·"), f"{q} Frage(n) als Beats")
    nums = re.findall(r"\b(\d+|zwei|drei|vier|fünf|zehn|hundert|tausend|million\w*|milliard\w*)\b", text, re.I)
    print(("✓" if nums else "·"), "konkrete Zahl(en): " + (", ".join(nums) if nums else "keine (eine exakte Zahl macht es oft lustiger)"))
    score += bool(nums)
    # open loop (SKILL.md "The open loop"): the start raises a question, the end answers it with a callback
    META = ("warte aufs ende", "warte bis zum ende", "bis zum ende", "bleib dran", "pass auf, was", "schau bis zum ende")
    meta = [k for k in META if k in text.lower()]
    if meta:
        print("✗ angekündigter Loop („" + meta[0] + "“): verboten – die Spannung muss aus der Geschichte kommen")
    head = " ".join(sents[:2])
    opened = "?" in head
    print(("✓" if opened else "✗"), "Loop geöffnet: " + ("Frage/Versprechen am Anfang" if opened else "der Anfang wirft keine Frage auf (Frage-Hook oder ein Ding, dessen Schicksal offen bleibt)"))
    score += opened and not meta
    nouns = lambda ss: {re.sub(r"[^A-Za-zÄÖÜäöüß]", "", w) for t in ss for w in t.split()[1:] if w[:1].isupper() and len(re.sub(r"[^A-Za-zÄÖÜäöüß]", "", w)) > 3}
    back = sorted(nouns(sents[:2]) & {re.sub(r"[^A-Za-zÄÖÜäöüß]", "", w) for t in sents[-2:] for w in t.split()})
    print(("✓" if back else "✗"), "Loop schließt am Ende: " + (", ".join(back) if back else "das Ende greift nichts vom Anfang auf (Callback: dasselbe Ding/Wort in den letzten Sätzen)"))
    score += bool(back)
    print(f"Punkte: {score}")
    sys.exit(1 if hard else 0)


if __name__ == "__main__":
    main()
