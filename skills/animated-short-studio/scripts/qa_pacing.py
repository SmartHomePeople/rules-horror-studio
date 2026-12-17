#!/usr/bin/env python3
"""Flag stretches with no spoken line. Usage: qa_pacing.py lines_timed.json [--max-gap 1.2] [--scare-gap 3.0] [--allow id,id]
lines_timed.json: list of {id, s, e}. A gap before a line over --max-gap is a flag; one gap up to --scare-gap is tolerated
(a single deliberate scare hold) and reported as NOTE. Anything over --scare-gap, or a second tolerated gap, is a FLAG."""
import json, sys, argparse
ap = argparse.ArgumentParser(); ap.add_argument("lines"); ap.add_argument("--max-gap", type=float, default=1.2)
ap.add_argument("--scare-gap", type=float, default=3.0); ap.add_argument("--allow", default="")
a = ap.parse_args(); allow = set(filter(None, a.allow.split(",")))
L = json.load(open(a.lines)); L = L["lines"] if isinstance(L, dict) else L
prev, used, bad = 0.0, False, 0
for l in L:
    g = l["s"] - prev; prev = l["e"]
    if g <= a.max_gap or l["id"] in allow: continue
    if g <= a.scare_gap and not used: used = True; print(f"NOTE  {g:.2f}s of silence before {l['id']} ({l['s']:.1f}s): ok once, if it is a scare hold"); continue
    bad += 1; print(f"FLAG  {g:.2f}s of silence before {l['id']} ({l['s']:.1f}s): shorten the pause, speed the walk, or cut away")
print(f"{bad} flag(s)"); sys.exit(1 if bad else 0)
