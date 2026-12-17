#!/usr/bin/env python3
"""Every character line must be seen being spoken, or be a deliberate off-screen voice.
Usage: qa_lipsync.py lines_timed.json shots.json --speakers nell=nell,dad=dad,easton=easton [--offscreen bc1,bc2,cta] [--min-cover 0.6]
lines_timed.json: [{id,s,e}]. The speaker is the id prefix up to the first '_' (map to a character name with --speakers;
unmapped prefixes are treated as narration and skipped). shots.json: {"shots":[{id,a,b,"faces":["nell",...]}]} where
`faces` lists characters whose FACE is visible and facing the camera (or side-on, mouth visible). A line is FLAGGED when the
speaker's mouth is on screen for less than --min-cover of the line. Fix by recutting the shot, or turning the character,
not by dropping the rule. The renderer must also drive the mouth from word timings (a `talk` option, not a loop)."""
import argparse, json, sys
ap = argparse.ArgumentParser(); ap.add_argument("lines"); ap.add_argument("shots"); ap.add_argument("--speakers", default="")
ap.add_argument("--offscreen", default=""); ap.add_argument("--min-cover", type=float, default=0.6)
a = ap.parse_args()
L = json.load(open(a.lines)); L = L["lines"] if isinstance(L, dict) else L
S = json.load(open(a.shots))["shots"]
sp = dict(p.split("=") for p in a.speakers.split(",") if "=" in p); off = set(filter(None, a.offscreen.split(",")))
bad = 0
for l in L:
    who = sp.get(l["id"].split("_")[0])
    if not who or l["id"] in off: continue
    dur = max(l["e"] - l["s"], 1e-3); cov = 0.0
    for s in S:
        if who in s.get("faces", []): cov += max(0.0, min(l["e"], s["b"]) - max(l["s"], s["a"]))
    r = cov / dur
    if r < a.min_cover: bad += 1; print(f"FLAG  {l['id']} ({who}) mouth visible {r*100:.0f}% of the line: show the speaker's face or mark the line off-screen")
print(f"{bad} flag(s)"); sys.exit(1 if bad else 0)
