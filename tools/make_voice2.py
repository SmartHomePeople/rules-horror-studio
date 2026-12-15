"""Voice v2, step 1 of 2 (Chatterbox, MIT): several takes of every spoken line in timeline.json.
Usage: .venv-cb/bin/python tools/make_voice2.py episodes/snowday/ep01 [takes=3]
Writes <ep>/voice/takes/<id>_<k>.wav (24 kHz mono, trimmed, pitch-shifted and door-filtered as the voice asks).
Each narrator beat is generated whole, so its sentences flow into each other with natural, unstitched pauses."""
import json, subprocess, sys
from pathlib import Path
import torch, torchaudio as ta

dev = "mps" if torch.backends.mps.is_available() else "cpu"
_load = torch.load
torch.load = lambda *a, **k: _load(*a, **{"map_location": torch.device(dev), **k})
from chatterbox.tts import ChatterboxTTS

ep = Path(sys.argv[1]); n_takes = int(sys.argv[2]) if len(sys.argv) > 2 else 3
tl = json.loads((ep / "timeline.json").read_text())
out = ep / "voice/takes"; out.mkdir(parents=True, exist_ok=True)
model = ChatterboxTTS.from_pretrained(device=dev)
SR = model.sr

def trim(w, thr=0.006):
    a = w[0].abs(); idx = (a > thr).nonzero()
    if len(idx) == 0: return w
    i0, i1 = int(idx[0]), int(idx[-1])
    return w[:, max(0, i0 - int(0.03 * SR)): i1 + int(0.08 * SR)]

for ev in tl["events"]:
    if "voice" not in ev: continue
    v = tl["voices"][ev["voice"]]
    ex, cfg = ev.get("exaggeration", v["exaggeration"]), ev.get("cfg", v["cfg"])
    for k in range(n_takes):
        dst = out / f"{ev['id']}_{k}.wav"
        if dst.exists(): continue
        torch.manual_seed(1000 + 17 * k)
        w = model.generate(ev["text"], audio_prompt_path=v.get("ref"), exaggeration=ex, cfg_weight=cfg, temperature=0.8)
        raw = out / f"_{ev['id']}_{k}.wav"; ta.save(str(raw), trim(w), SR)
        af = []
        if v.get("pitch"): af.append(f"rubberband=pitch={2 ** (v['pitch'] / 12):.5f}")
        if ev.get("door"): af.append("highpass=f=170,lowpass=f=3000,aecho=0.8:0.55:19|31:0.22|0.14,volume=0.92")
        if ev.get("tempo"): af.append(f"atempo={float(ev['tempo']):.4f}")   # a line that has to move faster than the reference read
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw)] + (["-af", ",".join(af)] if af else []) + ["-ar", str(SR), "-ac", "1", str(dst)]
        r = subprocess.run(cmd)
        if r.returncode and v.get("pitch"):  # no rubberband in this ffmpeg: resample-based shift keeping the tempo
            p = 2 ** (v["pitch"] / 12); af[0] = f"asetrate={int(SR * p)},aresample={SR},atempo={1 / p:.5f}"
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", ",".join(af), "-ar", str(SR), "-ac", "1", str(dst)], check=True)
        raw.unlink(missing_ok=True)
        print(ev["id"], k, "ok", flush=True)
print("DONE takes")
