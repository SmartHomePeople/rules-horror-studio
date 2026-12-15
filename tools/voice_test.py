"""Render one test line with several Kokoro voices, then word timings for each with mlx-whisper.
Usage: .venv/bin/python tools/voice_test.py <outdir> [voice,voice,...]"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro import KPipeline
import mlx_whisper

LINE = ("In Pinewhistle, you can build a snowman on a snow day, "
        "but you are never allowed to give it a face.")
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
voices = (sys.argv[2] if len(sys.argv) > 2 else "af_heart,am_michael,bf_emma").split(",")
pipe = KPipeline(lang_code="a")
for v in voices:
    p = pipe if v[0] == "a" else KPipeline(lang_code=v[0])
    audio = np.concatenate([a.numpy() if hasattr(a, "numpy") else a for _, _, a in p(LINE, voice=v, speed=1.0)])
    wav = out / f"{v}.wav"
    sf.write(wav, audio, 24000)
    r = mlx_whisper.transcribe(str(wav), path_or_hf_repo="mlx-community/whisper-small.en-mlx", word_timestamps=True)
    words = [{"w": w["word"].strip(), "s": round(w["start"], 3), "e": round(w["end"], 3)} for s in r["segments"] for w in s["words"]]
    (out / f"{v}.words.json").write_text(json.dumps(words, indent=1))
    print(f"{v}: {len(audio)/24000:.2f} s, {len(words)} words, {len(words)/(len(audio)/24000):.2f} w/s")
