"""Reference clips for voice cloning, made with Kokoro (Apache-2.0, our own voices; no real person is cloned).
Usage: .venv/bin/python tools/voice_refs.py   -> voices/refs/<voice>.wav (24 kHz, ~10 s each)"""
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro import KPipeline

TEXT = ("It snowed all night, and by morning the whole street was quiet. "
        "Nobody went outside. Nobody even opened the curtains. "
        "But if you listened very closely, you could hear something moving out there.")
# kid voices: a bright, casual reference read (Chatterbox copies the reference's energy as well as its timbre)
KID = ("No way, that's so cool! Come on, hurry up, we're gonna miss it. "
       "Okay, okay, I'm coming. Wait for me! Seriously, it's freezing out here.")
out = Path("voices/refs"); out.mkdir(parents=True, exist_ok=True)
for v in ["am_onyx", "am_michael", "bm_george", "bm_lewis", "am_fenrir", "am_puck", "af_sky", "af_heart", "af_bella"]:
    if (out / f"{v}.wav").exists(): continue
    p = KPipeline(lang_code=v[0])
    txt = KID if v in ("af_heart", "af_bella") else TEXT
    a = np.concatenate([x.numpy() if hasattr(x, "numpy") else x for _, _, x in p(txt, voice=v, speed=1.0)])
    sf.write(out / f"{v}.wav", a, 24000)
    print(v, f"{len(a)/24000:.1f} s")
