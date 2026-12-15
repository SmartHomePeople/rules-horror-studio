"""Voice lab: the same test lines in several Chatterbox (MIT) voices, to replace Kokoro's flat, AI-sounding delivery.
Usage: .venv-cb/bin/python tools/voice_lab.py   (after .venv/bin/python tools/voice_refs.py)
Writes out-shared/voice_lab/<name>.mp3 for listening, plus .wav for measuring."""
import subprocess, sys
from pathlib import Path
import torch, torchaudio as ta

dev = "mps" if torch.backends.mps.is_available() else "cpu"
_load = torch.load
torch.load = lambda *a, **k: _load(*a, **{"map_location": torch.device(dev), **k})  # checkpoints were saved on CUDA
from chatterbox.tts import ChatterboxTTS

NARR = "Nobody in Pinewhistle builds the snowmen. This morning, there were three outside June's house. No footprints."
THEO = ["Relax, June. It's just snow.", "June, it's me, Theo. I'm freezing. Please let me in."]
R = "voices/refs/"
# name: (text(s), reference clip or None for the built-in voice, exaggeration, cfg_weight, pitch ratio after synthesis)
TESTS = {
    # narrator: a man, low and slightly menacing, calm (not theatrical); pitch ratio < 1 deepens after synthesis
    "narr_A_onyx":      ([NARR], R + "am_onyx.wav", 0.45, 0.4, 1.0),
    "narr_B_onyx_low":  ([NARR], R + "am_onyx.wav", 0.45, 0.4, 2 ** (-1.5 / 12)),
    "narr_C_george":    ([NARR], R + "bm_george.wav", 0.5, 0.4, 2 ** (-1 / 12)),
    "narr_D_lewis":     ([NARR], R + "bm_lewis.wav", 0.5, 0.4, 2 ** (-1 / 12)),
    "narr_E_fenrir":    ([NARR], R + "am_fenrir.wav", 0.45, 0.4, 2 ** (-1 / 12)),
    "narr_F_michael":   ([NARR], R + "am_michael.wav", 0.5, 0.4, 2 ** (-1.5 / 12)),
    "theo_A_puck_up3":  (THEO, R + "am_puck.wav", 0.6, 0.4, 2 ** (3 / 12)),
    "theo_B_sky":       (THEO, R + "af_sky.wav", 0.6, 0.4, 1.0),
    "theo_C_puck_up5":  (THEO, R + "am_puck.wav", 0.6, 0.4, 2 ** (5 / 12)),
}
# round 2: every round-1 Theo measured adult (139-155 Hz median). A kid is ~230-300 Hz: start from bright female
# references and shift up 4-5 semitones without formant preservation (shorter vocal tract = younger). Narrator: the
# deepest voice (Onyx -1.5 st) read slower and calmer (lower cfg = more deliberate pacing).
ROUND2 = {
    "narr_G_onyx_slow": ([NARR], R + "am_onyx.wav", 0.5, 0.3, 2 ** (-1.5 / 12)),
    "narr_H_lewis_low": ([NARR], R + "bm_lewis.wav", 0.5, 0.3, 2 ** (-2 / 12)),
    "theo_D_heart_up4": (THEO, R + "af_heart.wav", 0.6, 0.45, 2 ** (4 / 12)),
    "theo_E_bella_up4": (THEO, R + "af_bella.wav", 0.6, 0.45, 2 ** (4 / 12)),
    "theo_F_heart_up5": (THEO, R + "af_heart.wav", 0.6, 0.45, 2 ** (5 / 12)),
    "theo_G_sky_up5":   (THEO, R + "af_sky.wav", 0.6, 0.45, 2 ** (5 / 12)),
}
if "2" in sys.argv[1:]: TESTS = ROUND2
out = Path("out-shared/voice_lab"); out.mkdir(parents=True, exist_ok=True)
model = ChatterboxTTS.from_pretrained(device=dev)
for name, (texts, ref, ex, cfg, pitch) in TESTS.items():
    torch.manual_seed(1)
    parts = []
    for t in texts:
        w = model.generate(t, audio_prompt_path=ref, exaggeration=ex, cfg_weight=cfg) if ref else model.generate(t, exaggeration=ex, cfg_weight=cfg)
        parts += [w, torch.zeros(1, int(0.6 * model.sr))]
    wav = out / f"{name}.wav"
    ta.save(str(wav), torch.cat(parts, 1), model.sr)
    af = f"rubberband=pitch={pitch:.4f}," if pitch != 1.0 else ""
    r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", af + "loudnorm=I=-16", "-ar", "44100", "-b:a", "128k", str(out / f"{name}.mp3")])
    if r.returncode and af:  # ffmpeg without rubberband: fall back to a plain resample pitch shift (also shifts tempo slightly)
        sr2 = int(model.sr * pitch)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", f"asetrate={sr2},aresample=44100,atempo={1/pitch:.4f},loudnorm=I=-16", "-b:a", "128k", str(out / f"{name}.mp3")])
    print(name, "ok", file=sys.stderr)
print("DONE voice lab:", ", ".join(TESTS))
