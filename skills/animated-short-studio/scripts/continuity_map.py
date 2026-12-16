# Chronological event map + knowledge check for a short.
#
# Answers the question the story reviewer must not answer from memory: does every event happen in an order the
# audience and the characters can actually follow? Specifically it catches a character acting on information
# that has not reached them yet, and a payoff whose setup is missing.
#
# Usage:
#   python continuity_map.py <continuity.json> [--timing lines_timed.json] [--out map.txt]
#
# continuity.json:
# {
#   "facts":  {"rule_faces": "snowmen must never be given a face"},
#   "events": [
#     {"id":"mom1", "actor":"june",  "delivers":["rule_faces"], "to":["june"]},
#     {"id":"j1",   "actor":"june",  "requires":["rule_faces"]},
#     {"id":"face", "actor":"theo",  "requires":[],             "breaks":["rule_faces"]},
#     {"id":"vote", "audience":true, "requires":["rule_faces","theo_gone"]}
#   ]
# }
# Times come from --timing (the real render) when given, else from an optional "t" on each event.
# "to" lists who learns the fact; omit it and the fact is known to everyone present and to the audience.
import json, os, sys

args = sys.argv[1:]
if not args:
    raise SystemExit("usage: continuity_map.py <continuity.json> [--timing lines_timed.json] [--out map.txt]")
spec = json.load(open(args[0]))
timing = args[args.index("--timing") + 1] if "--timing" in args else None
outp = args[args.index("--out") + 1] if "--out" in args else None

times = {}
if timing and os.path.exists(timing):
    T = json.load(open(timing))
    raw = T["events"] if isinstance(T, dict) and "events" in T else (T if isinstance(T, list) else
          [dict(v, id=k) for k, v in T.items() if isinstance(v, dict)])
    for e in raw:
        if e.get("id") is not None and e.get("s") is not None:
            times[e["id"]] = (float(e["s"]), float(e.get("e", e["s"])))

facts = spec.get("facts", {})
events = list(spec.get("events", []))
for e in events:
    if e["id"] in times:
        e["t"], e["te"] = times[e["id"]]
    else:
        e.setdefault("t", None); e.setdefault("te", e.get("t"))
unplaced = [e["id"] for e in events if e["t"] is None]
events = [e for e in events if e["t"] is not None]
events.sort(key=lambda e: e["t"])

R = ["CONTINUITY MAP"]
if unplaced:
    R.append(f"UNPLACED (no time found, not checked): {', '.join(unplaced)}")
R.append(f"{len(events)} placed events, {len(facts)} declared facts")

R.append("\n== TIMELINE ==")
for e in events:
    bits = []
    if e.get("delivers"): bits.append("delivers " + ",".join(e["delivers"]) + (f" -> {','.join(e['to'])}" if e.get("to") else " -> all"))
    if e.get("requires"): bits.append("requires " + ",".join(e["requires"]))
    if e.get("breaks"): bits.append("BREAKS " + ",".join(e["breaks"]))
    R.append(f"  {e['t']:6.2f}s {e['id']:<10} {e.get('actor', '-'):<8} {'; '.join(bits)}")

# ---------------------------------------------------------------- knowledge check
known = {}            # fact -> (time, set_of_who_knows) ; "*" means the audience too
problems = []
for e in events:
    for f in e.get("requires", []):
        if f not in facts:
            problems.append(("HIGH", e, f, f"requires undeclared fact '{f}'"))
            continue
        if f not in known:
            problems.append(("CRITICAL", e, f,
                             f"acts on '{f}' ({facts[f]}) but nothing has established it yet"))
            continue
        t0, who = known[f]
        actor = e.get("actor")
        if e.get("audience"):
            if "*" not in who:
                problems.append(("HIGH", e, f, f"the audience is asked to use '{f}' but was never shown it"))
        elif actor and who != {"*"} and "*" not in who and actor not in who:
            problems.append(("CRITICAL", e, f,
                             f"{actor} acts on '{f}' but it was only given to {', '.join(sorted(who))}"))
    for f in e.get("delivers", []):
        if f not in facts:
            problems.append(("MEDIUM", e, f, f"delivers undeclared fact '{f}'"))
        to = set(e.get("to", ["*"]))
        if f in known:
            known[f] = (known[f][0], known[f][1] | to)
        else:
            known[f] = (e["t"], to)
    for f in e.get("breaks", []):
        if f not in known:
            problems.append(("HIGH", e, f, f"breaks rule '{f}' before the rule has been stated"))

delivered = set(known)
required = {f for e in events for f in e.get("requires", [])}
R.append("\n== SETUP AND PAYOFF ==")
for f in sorted(set(facts) - delivered):
    R.append(f"  [HIGH]   '{f}' is declared but never delivered on screen: {facts[f]}")
for f in sorted(delivered - required):
    R.append(f"  [LOW]    '{f}' is established at {known[f][0]:.2f}s but nothing later uses it")
for f in sorted(required & delivered):
    R.append(f"  [ok]     '{f}' set up at {known[f][0]:.2f}s, used later")

R.append("\n== ORDERING PROBLEMS ==")
if not problems:
    R.append("  none: every event acts only on information that has already reached it")
for sev, e, f, msg in problems:
    R.append(f"  [{sev}] {e['t']:.2f}s {e['id']}: {msg}")

# ---------------------------------------------------------------- pacing
R.append("\n== PACING ==")
if events:
    span = events[-1].get("te") or events[-1]["t"]
    R.append(f"  first event {events[0]['t']:.2f}s, last {span:.2f}s")
    gaps = []
    for a, b in zip(events, events[1:]):
        g = b["t"] - (a.get("te") or a["t"])
        if g > 1.2: gaps.append((a["id"], b["id"], (a.get("te") or a["t"]), g))
    for i, j, t0, g in gaps:
        R.append(f"  [MEDIUM] {g:.2f}s with no story event between {i} and {j} (from {t0:.2f}s)")
    if not gaps:
        R.append("  no story gap over 1.2 s")

counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0}
for sev, *_ in problems:
    counts[sev] = counts.get(sev, 0) + 1
R.append(f"\nSUMMARY critical {counts['CRITICAL']}, high {counts['HIGH']}, medium {counts['MEDIUM']}")

txt = "\n".join(R)
if outp:
    open(outp, "w").write(txt + "\n")
print(txt)
