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
# name -> (kokoro voice, reference text, speed). A "_kid" reference is read fast and casual, because Chatterbox
# copies the reference's rhythm and energy as well as its timbre: a flat reference gives a flat, script-read clone.
REFS = {
    "am_onyx": ("am_onyx", TEXT, 1.0), "am_michael": ("am_michael", TEXT, 1.0),
    "bm_george": ("bm_george", TEXT, 1.0), "bm_lewis": ("bm_lewis", TEXT, 1.0),
    "am_fenrir": ("am_fenrir", TEXT, 1.0), "am_puck": ("am_puck", TEXT, 1.0),
    "af_sky": ("af_sky", TEXT, 1.0), "af_heart": ("af_heart", KID, 1.0), "af_bella": ("af_bella", KID, 1.0),
    "am_puck_kid": ("am_puck", KID, 1.12), "af_sky_kid": ("af_sky", KID, 1.12),
}
for name, (v, txt, sp) in REFS.items():
    if (out / f"{name}.wav").exists(): continue
    p = KPipeline(lang_code=v[0])
    a = np.concatenate([x.numpy() if hasattr(x, "numpy") else x for _, _, x in p(txt, voice=v, speed=sp)])
    sf.write(out / f"{name}.wav", a, 24000)
    print(name, f"{len(a)/24000:.1f} s")
