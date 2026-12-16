"""Timing for a lines.json episode (Kokoro voice, tools/make_voice.py): spoken lines + cues + caption display times.
Usage: python3 tools/build_timing.py episodes/broadcast/ep01 broadcast
Reads   <ep>/voice/lines_timed.json, <ep>/voice/words.json, <ep>/cues.json
Writes  studio/src/videos/<comp>/timing.json   {end, events:[{id,s,e,text,voice}], words:[{w,s,e,line}]}
        <ep>/voice/captions.json               the caption words exactly as they will be rendered (what qa_captions.py checks)

Captions: one word at a time, spelled as in the script (whisper's spelling is only used for timing). A word is on screen from
just before it is spoken until the next word starts. A word that would be on screen for under MIN_ON seconds borrows time
from the word before it (it appears a touch early) so nothing flashes by too fast to read; whisper timestamps of zero
length (it happens on a word swallowed into the next) are repaired the same way."""
import json, re, sys
from pathlib import Path

ep, comp = Path(sys.argv[1]), sys.argv[2]
FPS, MIN_ON, LEAD, TAIL = 30, 0.145, 0.03, 0.12
lines = json.loads((ep / "voice/lines_timed.json").read_text())
whisper = json.loads((ep / "voice/words.json").read_text())
cues = json.loads((ep / "cues.json").read_text())

# ---- events: spoken lines, then cues resolved against them
E = {l["id"]: {"id": l["id"], "s": l["s"], "e": l["e"], "text": l["text"], "voice": l["voice"]} for l in lines}
for c in cues["cues"]:
    r, edge, off = c["ref"]
    s = E[r]["s" if edge == "s" else "e"] + off
    E[c["id"]] = {"id": c["id"], "s": round(s, 3), "e": round(s + c.get("dur", 0.0), 3), "text": "", "voice": None}
vote = E["vote"]["s"]
if "end_ref" in cues: _r, _edge, _off = cues["end_ref"]; end = round(E[_r]["s" if _edge == "s" else "e"] + _off, 3)
else: end = round(vote + cues["vote_hold"], 3)
E["end"] = {"id": "end", "s": end, "e": end, "text": "", "voice": None}

# ---- captions: script spelling, whisper timing
tok = lambda t: [x for x in re.split(r"[\s]+", t.replace("-", "- ")) if x]
def script_tokens(text):  # [(caption word, number of whisper words it spans)]: "mid-knock," is one caption, two spoken words
    return [(w, len([p for p in w.split("-") if p])) for w in text.split()]
words, notes = [], []
for l in lines:
    ws = [w for w in whisper if w.get("line") == l["id"]]
    for k, w in enumerate(ws):  # whisper sometimes gives a word no length at all (it is swallowed into the next one): back-fill it
        if w["e"] - w["s"] < 0.04 and k + 1 < len(ws):
            lo = ws[k - 1]["e"] if k else l["s"]
            w["s"] = round(max(lo, ws[k + 1]["s"] - 0.28), 3); w["e"] = round(ws[k + 1]["s"], 3)
            if w["e"] - w["s"] < 0.04: w["s"] = round(w["e"] - 0.1, 3)
    sc = script_tokens(l["text"])
    if sum(n for _, n in sc) != len(ws):
        notes.append(f"{l['id']}: whisper heard {len(ws)} words, script has {sum(n for _, n in sc)}; keeping whisper's spelling")
        sc = [(w["w"], 1) for w in ws]
    i = 0
    for t, n in sc:
        grp = ws[i:i + n]; i += n
        words.append({"w": re.sub(r"^[\"(]+|[\",.?!;:)]+$", "", t), "s": grp[0]["s"], "e": max(g["e"] for g in grp), "line": l["id"]})

# display intervals per line: a word is up from just before it is spoken until the next one starts; the last word holds TAIL.
# Boundaries are then relaxed so every word is up for at least MIN_ON (a run of short function words shares the time of the
# words around it: they appear a touch early instead of flashing by), without the line leaving its own span.
disp = []
for l in lines:
    ws = [w for w in words if w["line"] == l["id"]]
    if not ws: continue
    b = [w["s"] - LEAD for w in ws] + [ws[-1]["e"] + TAIL]
    lo = (disp[-1]["e"] + 0.02) if disp else -1e9          # a line's first word may creep into the silence before it
    for _ in range(6):
        for i in range(len(ws) - 1, -1, -1):               # right to left: pull a short word's start earlier
            if b[i + 1] - b[i] < MIN_ON: b[i] = b[i + 1] - MIN_ON
        b[0] = max(b[0], lo)
        for i in range(len(ws)):                           # left to right: push later boundaries out where the first pass ran out of room
            if b[i + 1] - b[i] < MIN_ON: b[i + 1] = b[i] + MIN_ON
    for i, w in enumerate(ws):
        disp.append({"w": w["w"], "s": b[i], "e": b[i + 1], "line": l["id"]})
caps = [{"w": d["w"], "s": round(d["s"], 3), "e": round(d["e"], 3), "line": d["line"]} for d in disp]
short = [(c["w"], round(c["e"] - c["s"], 3)) for c in caps if c["e"] - c["s"] < 0.13]

(ep / "voice/captions.json").write_text(json.dumps(caps, indent=0))
out = {"estimated": False, "end": end, "events": list(E.values()), "words": caps}
Path(f"studio/src/videos/{comp}").mkdir(parents=True, exist_ok=True)
Path(f"studio/src/videos/{comp}/timing.json").write_text(json.dumps(out, separators=(",", ":")))
print(f"timing: {len(E)} events, {len(caps)} caption words, vote at {vote:.2f} s, ends {end:.2f} s ({end * FPS:.0f} frames)")
for n in notes: print("NOTE", n)
print("caption words under 4 frames:", short or "none")
