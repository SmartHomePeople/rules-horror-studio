"""Voice v2, step 2 of 2: pick the best take of each line, place every line on the timeline, write the voice track.
Usage: .venv/bin/python tools/align_voice.py episodes/snowday/ep01
Best take = the one whisper transcribes closest to the script, then the one without long dead air inside it, then the
one closest to a natural pace for its voice (not simply the shortest, which reads rushed). Writes <ep>/voice/voice.wav, words.json, lines_timed.json, events.json (+ picks.json with the scores)."""
import json, re, sys
from pathlib import Path
import numpy as np, soundfile as sf
import mlx_whisper
sys.path.insert(0, str(Path(__file__).parent))
from timeline import resolve

WHISPER = "mlx-community/whisper-small.en-mlx"
ep = Path(sys.argv[1]); tl = json.loads((ep / "timeline.json").read_text())
vd = ep / "voice"; takes = vd / "takes"
NUM = {"1": "one", "2": "two", "3": "three", "4": "four"}
norm = lambda s: re.findall(r"[a-z']+", re.sub(r"\b[1-4]\b", lambda m: NUM[m.group()], s.lower().replace("pine whistle", "pinewhistle")))
WPS = {"narrator": 2.7, "theo": 2.9}  # natural pace per voice (words/s); each "..." adds a held beat

def score(text, path):
    a, sr = sf.read(path, dtype="float32")
    r = mlx_whisper.transcribe(str(path), path_or_hf_repo=WHISPER, word_timestamps=True, initial_prompt="Pinewhistle, June, Theo.")
    got = norm(" ".join(w["word"] for s in r["segments"] for w in s["words"])); want = norm(text)
    # word-level edit distance
    D = np.zeros((len(want) + 1, len(got) + 1), int); D[:, 0] = range(len(want) + 1); D[0, :] = range(len(got) + 1)
    for i in range(1, len(want) + 1):
        for j in range(1, len(got) + 1): D[i, j] = min(D[i - 1, j] + 1, D[i, j - 1] + 1, D[i - 1, j - 1] + (want[i - 1] != got[j - 1]))
    err = D[-1, -1] / max(1, len(want))
    words = [{"w": w["word"].strip(), "s": w["start"], "e": w["end"]} for s in r["segments"] for w in s["words"]]
    # captions show the script's spelling when whisper heard the same number of words ("1." -> "One...")
    script = text.split()
    if len(script) == len(words): words = [{**w, "w": sw} for w, sw in zip(words, script)]
    gaps = [b["s"] - a_["e"] for a_, b in zip(words, words[1:])]
    dead = max([0.0] + gaps)
    return {"err": round(err, 3), "dead": round(dead, 2), "dur": round(len(a) / sr, 2), "words": words, "audio": a, "sr": sr}

picks, durs, chosen = {}, {}, {}
for ev in tl["events"]:
    if "voice" not in ev: continue
    cands = sorted(takes.glob(f"{ev['id']}_*.wav"))
    res = [(p, score(ev["text"], p)) for p in cands]
    # dead air allowed where the script asks for it ("...", the count)
    allow = 0.9 if "..." in ev["text"] else 0.55
    target = (len(ev["text"].split()) / WPS.get(ev["voice"], 2.8) + 0.45 * ev["text"].count("...")) / float(ev.get("tempo", 1.0))
    best = min(res, key=lambda x: (round(x[1]["err"], 1), x[1]["dead"] > allow, abs(x[1]["dur"] - target)))
    chosen[ev["id"]] = best[1]; durs[ev["id"]] = best[1]["dur"]
    picks[ev["id"]] = {"take": best[0].name, "all": {p.name: {k: r[k] for k in ("err", "dead", "dur")} for p, r in res}}
    print(f"{ev['id']:>6}: {best[0].name}  err {best[1]['err']}  dead {best[1]['dead']}s  {best[1]['dur']}s")
T = resolve(tl, durs)
sr = next(iter(chosen.values()))["sr"]; END = T["_end"]["s"]
track = np.zeros(int((END + 0.5) * sr), np.float32); words, timed = [], []
for ev in tl["events"]:
    if "voice" not in ev: continue
    c = chosen[ev["id"]]; s = T[ev["id"]]["s"]; i = int(s * sr)
    g = tl["voices"][ev["voice"]].get("gain", 1.0) * ev.get("gain", 1.0)
    a = c["audio"] * g; track[i:i + len(a)] += a[: len(track) - i]
    words += [{"w": w["w"], "s": round(s + w["s"], 3), "e": round(s + w["e"], 3), "line": ev["id"]} for w in c["words"]]
    timed.append({"id": ev["id"], "s": T[ev["id"]]["s"], "e": T[ev["id"]]["e"], "voice": ev["voice"], "text": ev["text"]})
track = track / max(1e-6, np.abs(track).max()) * 0.89
sf.write(vd / "voice.wav", track, sr)
(vd / "words.json").write_text(json.dumps(words, indent=0))
(vd / "lines_timed.json").write_text(json.dumps(timed, indent=1))
(vd / "events.json").write_text(json.dumps(T, indent=0))
(vd / "picks.json").write_text(json.dumps(picks, indent=1))
print(f"TOTAL {END:.2f} s, {len(words)} words")
