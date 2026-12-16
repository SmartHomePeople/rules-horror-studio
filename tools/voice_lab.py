"""Compare TTS engines on this project's own lines, with numbers as well as ears.

Usage:
  python tools/voice_lab.py episodes/broadcast/ep01/lines.json [--engines kokoro,chatterbox,qwen3,ming]
  python tools/voice_lab.py --analyse-only out-shared/voice_lab

Synthesis needs the engines installed (Mac). Analysis needs only ffmpeg + numpy, so the
measuring half runs anywhere -- including a cloud session, on wavs you send over.

Writes out-shared/voice_lab/<engine>/<line_id>.wav plus report.txt and report.json.

What it measures, and why each one is here:
  pace       words/second. PRODUCTION_STANDARDS: momentum, not rate. The references run ~3.1.
  f0_std     semitone spread of pitch across the line. The single best monotony detector:
             a robotic read has a flat f0 track. Measured by autocorrelation, no scipy.
  f0_med     median pitch, for checking a voice stays the same character across scenes.
  rms_cv     coefficient of variation of short-term loudness. A read with no dynamics
             (every syllable the same level) sounds recited; a human read varies.
  tilt       spectral tilt in dB/octave. Very negative = muffled; near zero = thin/harsh.
  pause_pct  share of the line that is near-silence. Dead air inside a line reads as a stall.
None of these replace listening. They catch the failures that are boring to catch by ear.
"""
import json, os, subprocess, sys, wave
import numpy as np

SR = 24000

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def read_wav(path):
    """Decode anything ffmpeg can read to mono float32 at SR."""
    p = run(["ffmpeg", "-v", "quiet", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    if p.returncode != 0 or not p.stdout:
        d = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-f", "f32le", "-ac", "1",
                            "-ar", str(SR), "-"], capture_output=True)
        return np.frombuffer(d.stdout, dtype=np.float32)
    return np.frombuffer(p.stdout.encode("latin-1", "ignore"), dtype=np.float32)

def decode(path):
    d = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-f", "f32le", "-ac", "1",
                        "-ar", str(SR), "-"], capture_output=True)
    return np.frombuffer(d.stdout, dtype=np.float32).copy()

def f0_track(x, fmin=60.0, fmax=350.0, win=0.040, hop=0.010):
    """Per-frame f0 by autocorrelation. numpy only -- no scipy, no librosa."""
    n, h = int(win * SR), int(hop * SR)
    lo, hi = int(SR / fmax), int(SR / fmin)
    out = []
    for i in range(0, max(0, len(x) - n), h):
        f = x[i:i + n].astype(np.float64)
        if np.sqrt((f ** 2).mean()) < 0.01:      # silence: no pitch
            continue
        f = f - f.mean()
        ac = np.correlate(f, f, mode="full")[n - 1:]
        if ac[0] <= 0:
            continue
        ac = ac / ac[0]
        seg = ac[lo:hi]
        if len(seg) < 3:
            continue
        k = int(np.argmax(seg))
        if seg[k] < 0.3:                          # unvoiced / noise
            continue
        out.append(SR / (lo + k))
    return np.array(out)

def measure(path, text):
    x = decode(path)
    if len(x) == 0:
        return None
    dur = len(x) / SR
    f0 = f0_track(x)
    semi = 12 * np.log2(f0 / np.median(f0)) if len(f0) > 4 else np.array([0.0])
    n = int(0.030 * SR)
    frames = x[:len(x) // n * n].reshape(-1, n) if len(x) >= n else x.reshape(1, -1)
    rms = np.sqrt((frames ** 2).mean(axis=1))
    voiced = rms[rms > rms.max() * 0.05] if rms.max() > 0 else rms
    spec = np.abs(np.fft.rfft(x * np.hanning(len(x)))) + 1e-9
    freq = np.fft.rfftfreq(len(x), 1 / SR)
    band = (freq > 100) & (freq < 8000)
    tilt = np.polyfit(np.log2(freq[band]), 20 * np.log10(spec[band]), 1)[0]
    return {
        "dur_s": round(float(dur), 2),
        "words": len(text.split()),
        "pace_wps": round(len(text.split()) / dur, 2) if dur > 0 else 0.0,
        "f0_med_hz": round(float(np.median(f0)), 1) if len(f0) else None,
        "f0_std_semitones": round(float(semi.std()), 2),
        "rms_cv": round(float(voiced.std() / voiced.mean()), 3) if len(voiced) and voiced.mean() > 0 else None,
        "tilt_db_per_oct": round(float(tilt), 2),
        "pause_pct": round(float((rms < rms.max() * 0.02).mean() * 100), 1),
    }

# ---- engines. Each returns True if it synthesised, False if not installed. ----

def eng_kokoro(text, voice, out):
    try:
        from kokoro import KPipeline
        import soundfile as sf
    except ImportError:
        return False
    v = voice or "bf_emma"
    pipe = KPipeline(lang_code=v[0])
    a = np.concatenate([c.numpy() if hasattr(c, "numpy") else c for _, _, c in pipe(text, voice=v, speed=1.0)])
    sf.write(out, a, SR)
    return True

def eng_chatterbox(text, voice, out):
    """Chatterbox (MIT). voice = path to a reference wav, or None for the default voice."""
    try:
        import torchaudio
        try:
            from chatterbox_mlx import ChatterboxTTS
            m = ChatterboxTTS.from_pretrained(device="hybrid-mlx")
        except ImportError:
            from chatterbox.tts import ChatterboxTTS
            m = ChatterboxTTS.from_pretrained(device="mps")
    except Exception:
        return False
    kw = {"exaggeration": 0.45, "cfg_weight": 0.35}
    if voice and os.path.exists(voice):
        kw["audio_prompt_path"] = voice
    wav = m.generate(text, **kw)
    torchaudio.save(out, wav, m.sr)
    return True

def eng_qwen3(text, voice, out):
    """Qwen3-TTS via mlx-audio. voice may be a natural-language voice DESCRIPTION."""
    cmd = ["python", "-m", "mlx_audio.tts.generate",
           "--model", "mlx-community/Qwen3-TTS-12Hz-1.7B-4bit",
           "--text", text, "--file_prefix", out[:-4]]
    if voice:
        cmd += ["--voice", voice]
    p = run(cmd)
    return p.returncode == 0 and os.path.exists(out)

def eng_ming(text, voice, out):
    """Ming-3.0-tts 0.5B (MIT). Expects the repo's own CLI on PATH."""
    cmd = ["ming-tts", "--text", text, "--out", out]
    if voice:
        cmd += ["--voice", voice]
    p = run(cmd)
    return p.returncode == 0 and os.path.exists(out)

ENGINES = {"kokoro": eng_kokoro, "chatterbox": eng_chatterbox, "qwen3": eng_qwen3, "ming": eng_ming}

def loudnorm(path):
    """Two-pass loudnorm to -14 LUFS, as PRODUCTION_STANDARDS requires. One pass misses."""
    p = run(["ffmpeg", "-v", "info", "-i", path, "-af",
             "loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json", "-f", "null", "-"])
    try:
        blob = p.stderr[p.stderr.rindex("{"):p.stderr.rindex("}") + 1]
        m = json.loads(blob)
    except Exception:
        return False
    tmp = path + ".n.wav"
    f = (f"loudnorm=I=-14:TP=-1.0:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}"
         f":measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:linear=true")
    q = run(["ffmpeg", "-y", "-v", "quiet", "-i", path, "-af", f, "-ar", str(SR), "-ac", "1", tmp])
    if q.returncode == 0 and os.path.exists(tmp):
        os.replace(tmp, path)
        return True
    return False

def main():
    args = sys.argv[1:]
    out_root = "out-shared/voice_lab"
    if "--analyse-only" in args:
        root = args[args.index("--analyse-only") + 1]
        rows = []
        for eng in sorted(os.listdir(root)):
            d = os.path.join(root, eng)
            if not os.path.isdir(d):
                continue
            for f in sorted(os.listdir(d)):
                if f.endswith(".wav"):
                    meta = os.path.join(d, f[:-4] + ".txt")
                    text = open(meta).read().strip() if os.path.exists(meta) else ""
                    m = measure(os.path.join(d, f), text or "x")
                    if m:
                        rows.append({"engine": eng, "line": f[:-4], **m})
        report(rows, root)
        return

    if not args:
        raise SystemExit(__doc__)
    cfg = json.load(open(args[0]))
    want = (args[args.index("--engines") + 1].split(",") if "--engines" in args
            else list(ENGINES))
    lines = cfg["lines"]
    if "--limit" in args:
        lines = lines[:int(args[args.index("--limit") + 1])]

    rows, missing = [], []
    for eng in want:
        fn = ENGINES.get(eng)
        if fn is None:
            print(f"  ?? unknown engine {eng}"); continue
        d = os.path.join(out_root, eng)
        os.makedirs(d, exist_ok=True)
        ok_any = False
        for ln in lines:
            out = os.path.join(d, ln["id"] + ".wav")
            try:
                ok = fn(ln["text"], ln.get("voice"), out)
            except Exception as e:
                print(f"  !! {eng}/{ln['id']}: {e}"); ok = False
            if not ok:
                break
            ok_any = True
            open(out[:-4] + ".txt", "w").write(ln["text"])
            loudnorm(out)
            m = measure(out, ln["text"])
            if m:
                rows.append({"engine": eng, "line": ln["id"], **m})
            print(f"  {eng:>11} {ln['id']:<9} {m['dur_s']:>5.2f}s  "
                  f"{m['pace_wps']:>4.2f} w/s  f0sd {m['f0_std_semitones']:>4.2f}")
        if not ok_any:
            missing.append(eng)
    if missing:
        print(f"\nNOT INSTALLED, skipped: {', '.join(missing)}")
    report(rows, out_root)

def report(rows, root):
    if not rows:
        print("nothing measured"); return
    os.makedirs(root, exist_ok=True)
    engines = sorted({r["engine"] for r in rows})
    L = ["VOICE LAB", "",
         f"{'engine':<12}{'lines':>6}{'pace w/s':>10}{'f0 spread st':>14}"
         f"{'rms cv':>9}{'tilt dB/oct':>13}{'pause %':>9}", "-" * 73]
    for e in engines:
        g = [r for r in rows if r["engine"] == e]
        def mean(k):
            v = [r[k] for r in g if r.get(k) is not None]
            return sum(v) / len(v) if v else float("nan")
        L.append(f"{e:<12}{len(g):>6}{mean('pace_wps'):>10.2f}{mean('f0_std_semitones'):>14.2f}"
                 f"{mean('rms_cv'):>9.3f}{mean('tilt_db_per_oct'):>13.2f}{mean('pause_pct'):>9.1f}")
    L += ["", "HOW TO READ IT", "",
          "  f0 spread  under ~1.5 semitones is a flat, recited read. Human narration of this",
          "             kind usually lands 2-4. Higher is not automatically better: over ~6 on",
          "             a calm narrator is someone performing rather than telling.",
          "  rms cv     under ~0.35 means every syllable is the same loudness. Reads as a robot",
          "             even when the timbre is good.",
          "  tilt       around -6 to -9 dB/oct is normal speech. Below -12 is muffled; above -4",
          "             is thin and will get harsh once you add the bed.",
          "  pause %    over ~20 on a short line means the engine is inserting dead air.",
          "  pace       the reference shorts run about 3.1 w/s. Our horror scripts sit near 2.3.",
          "",
          "These catch monotony, mud and stalls. They cannot hear character. Listen to the wavs."]
    txt = "\n".join(L)
    open(os.path.join(root, "report.txt"), "w").write(txt + "\n")
    json.dump(rows, open(os.path.join(root, "report.json"), "w"), indent=1)
    print("\n" + txt)
    print(f"\n-> {root}/report.txt and report.json")

if __name__ == "__main__":
    main()
