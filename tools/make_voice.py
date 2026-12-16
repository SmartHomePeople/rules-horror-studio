"""Build an episode's narration from lines.json with Kokoro, plus word timings with mlx-whisper.
Usage: .venv/bin/python tools/make_voice.py episodes/snowday/ep01
Writes <ep>/voice/voice.wav (24 kHz mono), <ep>/voice/words.json [{w,s,e}], <ep>/voice/lines_timed.json [{id,s,e,text}].
Each line is synthesized and transcribed on its own, then offset, so timings never drift across the episode."""
import json, sys, re
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro import KPipeline
import mlx_whisper

SR = 24000
WHISPER = "mlx-community/whisper-small.en-mlx"
ep = Path(sys.argv[1]); cfg = json.loads((ep / "lines.json").read_text())
out = ep / "voice"; out.mkdir(parents=True, exist_ok=True)
# proper nouns whisper must not split: per-episode <ep>/whisper_prompt.txt, else the original Snow Day set
_wp = ep / "whisper_prompt.txt"
PROMPT = _wp.read_text().strip() if _wp.exists() else "Pinewhistle, Maple Street, June, Theo, Pip, Mo."
# optional <ep>/voice_opts.json: {"lead": seconds of room before the first line, "pauses": {line_id: seconds}} (storyboard pacing)
_vo = ep / "voice_opts.json"; OPTS = json.loads(_vo.read_text()) if _vo.exists() else {}
pipes = {}
def pipe(v):
    k = v[0]
    if k not in pipes: pipes[k] = KPipeline(lang_code=k)
    return pipes[k]

def trim(a, thr=0.004):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return a
    return a[max(0, idx[0] - int(0.02 * SR)): idx[-1] + int(0.06 * SR)]

audio, words, timed, t = [], [], [], 0.0
if OPTS.get("lead"): audio.append(np.zeros(int(OPTS["lead"] * SR), dtype=np.float32)); t += OPTS["lead"]
for ln in cfg["lines"]:
    v = ln.get("voice", cfg["default_voice"]); sp = ln.get("speed", cfg["speed"])
    a = np.concatenate([x.numpy() if hasattr(x, "numpy") else x for _, _, x in pipe(v)(ln["text"], voice=v, speed=sp)])
    a = trim(a) * ln.get("gain", 1.0)
    tmp = out / "_seg.wav"; sf.write(tmp, a, SR)
    r = mlx_whisper.transcribe(str(tmp), path_or_hf_repo=WHISPER, word_timestamps=True, initial_prompt=PROMPT)
    ws = [{"w": w["word"].strip(), "s": round(t + w["start"], 3), "e": round(t + w["end"], 3)} for s in r["segments"] for w in s["words"]]
    # merge whisper splits like "Pine" + "Whistle"
    i = 0
    while i < len(ws) - 1:
        if ws[i]["w"].lower() == "pine" and ws[i + 1]["w"].lower().startswith("whistle"):
            ws[i] = {"w": "Pinewhistle" + ws[i + 1]["w"][7:], "s": ws[i]["s"], "e": ws[i + 1]["e"]}; del ws[i + 1]
        i += 1
    for w in ws: w["line"] = ln["id"]
    words += ws
    dur = len(a) / SR
    timed.append({"id": ln["id"], "s": round(t, 3), "e": round(t + dur, 3), "voice": v, "text": ln["text"]})
    audio.append(a); t += dur
    gap = np.zeros(int(OPTS.get("pauses", {}).get(ln["id"], ln.get("pause", 0.2)) * SR), dtype=np.float32); audio.append(gap); t += len(gap) / SR
    print(f"{ln['id']:>6} {timed[-1]['s']:6.2f}-{timed[-1]['e']:6.2f}  {len(ws)} words")
(out / "_seg.wav").unlink(missing_ok=True)
full = np.concatenate(audio).astype(np.float32)
full = full / max(1e-6, np.abs(full).max()) * 0.89
sf.write(out / "voice.wav", full, SR)
(out / "words.json").write_text(json.dumps(words, indent=0))
(out / "lines_timed.json").write_text(json.dumps(timed, indent=1))
print(f"TOTAL {len(full)/SR:.2f} s, {len(words)} words, {len(words)/(len(full)/SR):.2f} w/s")
