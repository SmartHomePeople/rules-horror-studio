"""Write the composition's timing.json from an episode timeline.
Usage: python3 tools/sync_timing.py episodes/snowday/ep01 snowday
With voice/lines_timed.json + words.json (from make_voice2.py) it uses the real takes; without them it estimates."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from timeline import load, resolve, est
ep, comp = Path(sys.argv[1]), sys.argv[2]
tl = load(ep)
lt, wp = ep / "voice/lines_timed.json", ep / "voice/words.json"
real = lt.exists() and wp.exists() and (ep / "voice/events.json").exists() and "--estimate" not in sys.argv
if real:
    T = {k: {"s": v["s"], "e": v["e"]} for k, v in json.loads((ep / "voice/events.json").read_text()).items()}
    missing = [ev["id"] for ev in tl["events"] if ev["id"] not in T]
    if missing:  # the timeline has moved on since the last voice run: estimate until the takes are remade
        print("stale voice takes, missing:", ", ".join(missing[:6]), file=sys.stderr); real = False
if real:
    words = [{"w": w["w"], "s": w["s"], "e": w["e"], "line": w.get("line")} for w in json.loads(wp.read_text())]
else:
    T = resolve(tl)
    words = []
    for ev in tl["events"]:
        if "voice" not in ev: continue
        ws = ev["text"].split(); s, e = T[ev["id"]]["s"], T[ev["id"]]["e"] - 0.2; d = (e - s) / len(ws)
        words += [{"w": w, "s": round(s + i * d, 3), "e": round(s + (i + 1) * d, 3), "line": ev["id"]} for i, w in enumerate(ws)]
lines = [{"id": ev["id"], "s": T[ev["id"]]["s"], "e": T[ev["id"]]["e"], "text": ev.get("text", ""), "voice": ev.get("voice")} for ev in tl["events"]]
out = {"estimated": not real, "end": T["_end"]["s"], "events": lines, "words": words}
Path(f"studio/src/videos/{comp}/timing.json").write_text(json.dumps(out, separators=(",", ":")))
print(f"{'real' if real else 'ESTIMATED'} timing: {len(lines)} events, {len(words)} words, ends {out['end']:.2f} s")
