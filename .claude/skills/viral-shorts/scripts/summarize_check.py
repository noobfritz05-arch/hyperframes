#!/usr/bin/env python3
"""Print only what matters from the newest `hyperframes check` report: errors, and YouTube-Shorts safe-area warnings.
usage: summarize_check.py <project>   exit 1 on errors"""
import json, glob, os, sys
r = max(glob.glob(os.path.join(sys.argv[1], ".hyperframes/artifacts/checks/*.json")), key=os.path.getmtime)
out, errs = set(), 0
def walk(o):
    global errs
    if isinstance(o, dict):
        sev, msg = o.get("severity"), o.get("message", "")
        if sev == "error" or (sev == "warning" and "YouTube Shorts" in msg) or (sev == "warning" and "outside_safe_zone" != o.get("code") and "safe area" not in msg):
            if (o.get("selector"), msg[:60]) not in out:
                out.add((o.get("selector"), msg[:60])); errs += sev == "error"
                print(f"{sev}: {o.get('selector')} {msg[:110]} | {(o.get('fixHint') or '')[:120]}")
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(json.load(open(r)))
print(f"check: {errs} errors")
sys.exit(1 if errs else 0)
