#!/usr/bin/env python3
"""Free pictures for each item: lead image of its German Wikipedia article (item "wiki"), freely licensed only.

usage: images.py <project>   -> assets/img/<k>.jpg + assets/credits.json; prints one line per item.
Item "file" (a Commons file name) overrides the article picture. Uses the REST summary and the file page's
wikitext (the action APIs are often rate-limited for shared IPs). Accepts public domain, CC0, CC BY and
CC BY-SA (credited in the description); skips an item (no picture) rather than use anything else. Cached in ~/.cache/viral-shorts/img.
"""
import hashlib, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

P = Path(sys.argv[1]); T = json.loads((P / "topic.json").read_text())
OUT = P / "assets/img"; OUT.mkdir(parents=True, exist_ok=True)
CACHE = Path.home() / ".cache/viral-shorts/img"; CACHE.mkdir(parents=True, exist_ok=True)
META = CACHE.parent / "img_meta.json"; MC = json.loads(META.read_text()) if META.exists() else {}
UA = {"User-Agent": "viral-shorts-builder/1.0 (generic client)"}


def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                return r.read()
        except Exception as e:
            if "404" in str(e) or "400" in str(e):
                return None
            print(f"  retry {i + 1}: {str(e)[:50]}", file=sys.stderr); time.sleep(10 * (i + 1))
    return None


def lead_file(title):
    if "lead:" + title in MC:
        return MC["lead:" + title]
    for lang in ("de", "en"):
        b = get(f"https://{lang}.wikipedia.org/api/rest_v1/page/summary/" + urllib.parse.quote(title.replace(" ", "_")))
        src = b and json.loads(b).get("originalimage", {}).get("source", "")
        if src:
            MC["lead:" + title] = re.sub(r"^\d+px-", "", urllib.parse.unquote(src.split("?")[0].rsplit("/", 1)[-1]))
            return MC["lead:" + title]
    return None


def licence(f):
    """(label, author) from the Commons file page wikitext; label None if not PD/CC0/CC BY/CC BY-SA."""
    w = (get("https://commons.wikimedia.org/w/index.php?" + urllib.parse.urlencode({"title": "File:" + f, "action": "raw"})) or b"").decode()
    t = w.lower(); lab = None
    if re.search(r"\{\{\s*(pd-|cc-zero|cc0|public domain)", t):
        lab = "Public Domain"
    elif m := re.search(r"cc-by(-sa)?-(\d\.\d)", t):
        lab = ("CC BY-SA " if m.group(1) else "CC BY ") + m.group(2)
    a = re.search(r"\|\s*author\s*=\s*([^\n]+)", w, re.I)
    a = a.group(1) if a else "unbekannt"
    a = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]+)\]\]", r"\1", a)
    a = re.sub(r"\[\S+\s+([^\]]+)\]", r"\1", a)
    a = re.sub(r"\{\{[^}]*\}\}|<[^>]+>|'{2,}", "", a).strip(" |") or "unbekannt"
    return lab, a[:60]


def download(f):
    n = f.replace(" ", "_"); h = hashlib.md5(n.encode()).hexdigest(); q = urllib.parse.quote(n)
    base = f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}"
    thumb = f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/960px-{q}"
    return get(thumb) or get(base)


credits = []
for k, it in enumerate(T["items"]):
    f = it.get("file") or (it.get("wiki") and lead_file(it["wiki"]))
    if not f:
        print(f"img {k} {it['name']}: none"); (OUT / f"{k}.jpg").unlink(missing_ok=True); continue
    lab, author = MC.get("lic:" + f) or licence(f)
    if lab:
        MC["lic:" + f] = [lab, author]
    if not lab:
        print(f"img {k} {it['name']}: skipped (not PD/CC0/CC BY(-SA): {f})"); continue
    c = CACHE / re.sub(r"[^\w.-]", "_", f)
    if not c.exists():
        b = download(f)
        if not b:
            print(f"img {k} {it['name']}: download failed"); continue
        c.write_bytes(b)
    (OUT / f"{k}.jpg").write_bytes(c.read_bytes())
    credits.append(f"{it['name']}: {author}, {lab}, Wikimedia Commons ({f})")
    print(f"img {k} {it['name']}: ok ({lab})"); time.sleep(1)
META.write_text(json.dumps(MC, ensure_ascii=False))
(P / "assets/credits.json").write_text(json.dumps(credits, ensure_ascii=False, indent=1))
