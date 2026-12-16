# Caption QA: spelling against the script, sync against the voice, readability and overlap.
#
# Captions are off by default in this pipeline. Run this only on projects that have them -- and never invent
# caption defects for a project that has none.
#
# Usage:
#   python qa_captions.py <words.json> <lines_timed.json> [--fps 30] [--min-on 0.12] [--suppress id,id]
#
# words.json : [{"w":"Nobody","s":0.20,"e":0.54,"line":"n1"}, ...]   (word-level timings actually rendered)
# lines_timed: [{"id":"n1","s":..,"e":..,"voice":"narrator","text":"Nobody in Pinewhistle ..."}, ...]
# --suppress  : line ids whose captions are deliberately hidden (a banner or card is on screen instead)
import json, re, sys

args = sys.argv[1:]
if len(args) < 2:
    raise SystemExit("usage: qa_captions.py <words.json> <lines_timed.json> [--fps 30] [--min-on 0.12] [--suppress a,b]")
words = json.load(open(args[0]))
lines = json.load(open(args[1]))
if isinstance(lines, dict) and "events" in lines: lines = lines["events"]
FPS = float(args[args.index("--fps") + 1]) if "--fps" in args else 30.0
MIN_ON = float(args[args.index("--min-on") + 1]) if "--min-on" in args else 0.12
SUP = set(args[args.index("--suppress") + 1].split(",")) if "--suppress" in args else set()

L = {l["id"]: l for l in lines if l.get("id")}
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())

R = ["CAPTION QA", f"{len(words)} caption words across {len(L)} lines"]
if SUP:
    R.append(f"suppressed on purpose (not checked for coverage): {', '.join(sorted(SUP))}")

issues = []
# ---------------------------------------------------------------- spelling against the script
for w in words:
    lid = w.get("line")
    if lid not in L:
        issues.append(("HIGH", w["s"], f"caption word '{w['w']}' belongs to unknown line '{lid}'")); continue
    script = {norm(t) for t in L[lid]["text"].split()}
    if norm(w["w"]) and norm(w["w"]) not in script:
        issues.append(("HIGH", w["s"], f"'{w['w']}' is on screen but is not in the script line {lid}: \"{L[lid]['text']}\""))

# ---------------------------------------------------------------- coverage: every scripted word captioned
for lid, l in L.items():
    if lid in SUP: continue
    got = [norm(w["w"]) for w in words if w.get("line") == lid]
    want = [norm(t) for t in l["text"].split() if norm(t)]
    missing = [t for t in want if t not in got]
    if missing:
        issues.append(("MEDIUM", l["s"], f"line {lid} has {len(missing)} scripted word(s) with no caption: {' '.join(missing[:8])}"))

# ---------------------------------------------------------------- sync against the spoken line
for w in words:
    l = L.get(w.get("line"))
    if not l: continue
    if w["s"] < l["s"] - 0.25:
        issues.append(("HIGH", w["s"], f"'{w['w']}' appears {l['s'] - w['s']:.2f}s before line {l['id']} starts"))
    if w["e"] > l["e"] + 0.45:
        issues.append(("MEDIUM", w["s"], f"'{w['w']}' is still up {w['e'] - l['e']:.2f}s after line {l['id']} ends"))

# ---------------------------------------------------------------- readability and overlap
sw = sorted(words, key=lambda w: w["s"])
for w in sw:
    on = w["e"] - w["s"]
    if on < MIN_ON:
        issues.append(("MEDIUM", w["s"], f"'{w['w']}' is on screen {on * 1000:.0f} ms ({on * FPS:.1f} frames) -- too brief to read"))
    if on > 2.5:
        issues.append(("LOW", w["s"], f"'{w['w']}' holds for {on:.2f}s"))
for a, b in zip(sw, sw[1:]):
    if b["s"] < a["e"] - 0.02:
        issues.append(("HIGH", b["s"], f"'{a['w']}' and '{b['w']}' are on screen at the same time ({a['e'] - b['s']:.2f}s overlap)"))

# ---------------------------------------------------------------- punctuation / casing drift
for lid, l in L.items():
    if lid in SUP: continue
    txt = l["text"].strip()
    if txt and txt[-1] not in ".?!\"'":
        issues.append(("LOW", l["s"], f"line {lid} ends without punctuation: \"{txt[-28:]}\""))

R.append("")
order = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3}
issues.sort(key=lambda t: (order.get(t[0], 9), t[1]))
if not issues:
    R.append("no caption defects found")
for sev, t, msg in issues:
    R.append(f"  [{sev:<8}] {t:6.2f}s  {msg}")
counts = {}
for sev, *_ in issues: counts[sev] = counts.get(sev, 0) + 1
R.append("\nSUMMARY " + (", ".join(f"{k.lower()} {v}" for k, v in sorted(counts.items(), key=lambda kv: order.get(kv[0], 9))) or "clean"))
print("\n".join(R))
