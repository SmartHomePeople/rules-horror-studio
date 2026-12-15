"""Copy an episode's voice timings into the Remotion project: python3 tools/sync_timing.py episodes/snowday/ep01 snowday"""
import json, sys
from pathlib import Path
ep, comp = Path(sys.argv[1]), sys.argv[2]
L = json.loads((ep / "voice/lines_timed.json").read_text()); W = json.loads((ep / "voice/words.json").read_text())
lines = [{"id": l["id"], "s": l["s"], "e": l["e"], "text": l["text"]} for l in L]
words = [{"w": w["w"], "s": w["s"], "e": w["e"], "line": w.get("line")} for w in W]
Path(f"studio/src/videos/{comp}/timing.json").write_text(json.dumps({"lines": lines, "words": words}, separators=(",", ":")))
print(f"{len(lines)} lines, {len(words)} words, voice ends {lines[-1]['e']:.2f} s")
