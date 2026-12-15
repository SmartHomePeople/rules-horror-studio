"""Resolve an episode timeline (timeline.json) into absolute event times.
resolve(events, durs) -> {id: {"s", "e"}}; durs[id] = spoken length (s) for voice lines (missing -> estimate)."""
import json
from pathlib import Path

def est(text):  # natural narration pace ~2.9 words/s plus a little air
    return len(text.split()) / 2.9 + 0.25

def resolve(tl, durs=None):
    durs = durs or {}
    T = {}
    for ev in tl["events"]:
        if "at" in ev: s = float(ev["at"])
        else:
            r, edge, off = ev["ref"]; s = T[r]["s" if edge == "s" else "e"] + off
        d = durs.get(ev["id"]) if "voice" in ev else ev.get("dur", 0.0)
        if d is None: d = est(ev["text"])
        T[ev["id"]] = {"s": round(s, 3), "e": round(s + d, 3)}
    r, edge, off = tl["end"]; T["_end"] = {"s": round(T[r][edge] + off, 3), "e": round(T[r][edge] + off, 3)}
    return T

def load(ep): return json.loads((Path(ep) / "timeline.json").read_text())
