# Audio QA for a rendered short: loudness, clipping, dead air, noise floor, and per-line voice-to-bed margin.
#
# The upstream tool checked loudness only. These are the defects that actually got reported on real episodes:
# a constant hiss under everything, holes of digital silence, and a music bed sitting on top of a narration line.
#
# Usage:
#   python qa_audio.py <video_or_audio> <outdir> [--timing timing.json] [--target -14] [--tp -1.5]
#
# timing.json (optional) is the project's resolved event table. Any JSON with an "events" list of
#   {"id":..., "s": start_seconds, "e": end_seconds, "text": "...", "voice": "..."}
# will do; events carrying "text" are treated as spoken lines.
import json, os, subprocess, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from measure import probe, audio, run, fmt_t

args = sys.argv[1:]
if len(args) < 2:
    raise SystemExit("usage: qa_audio.py <video_or_audio> <outdir> [--timing timing.json] [--target -14] [--tp -1.5]")
src, out = args[0], args[1]
timing = args[args.index("--timing") + 1] if "--timing" in args else None
TARGET = float(args[args.index("--target") + 1]) if "--target" in args else -14.0
TPMAX = float(args[args.index("--tp") + 1]) if "--tp" in args else -1.0
os.makedirs(out, exist_ok=True)

R = [f"AUDIO QA {os.path.basename(src)}"]
x, SR = audio(src)
if x is None:
    open(os.path.join(out, "audio_qa.txt"), "w").write("NO AUDIO STREAM\n")
    raise SystemExit("no audio stream")
N = len(x)
dur = N / SR
R.append(f"DECODED {dur:.2f} s mono @ {SR} Hz")

# ---------------------------------------------------------------- loudness, peak, clipping
e = run("ffmpeg", "-i", src, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-").stderr
tail = e[e.rfind("Summary:"):]
vals = {}
for line in tail.splitlines():
    t = line.strip()
    for k in ("I:", "LRA:", "Peak:", "Threshold:"):
        if t.startswith(k):
            vals[k.rstrip(":")] = t[len(k):].strip()
R.append("\n== LEVEL ==")
R.append(f"INTEGRATED {vals.get('I', '?')}   (target {TARGET:+.1f} LUFS)")
R.append(f"RANGE      {vals.get('LRA', '?')}")
R.append(f"TRUE PEAK  {vals.get('Peak', '?')}   (ceiling {TPMAX:+.1f} dBTP)")
try:
    I = float(vals["I"].split()[0])
    off = I - TARGET
    R.append(f"VERDICT loudness is {abs(off):.1f} LU {'over' if off > 0 else 'under'} target"
             + ("  <-- FIX" if abs(off) > 1.0 else "  (ok)"))
except Exception:
    R.append("VERDICT could not parse integrated loudness")

peak = float(np.max(np.abs(x))) if N else 0.0
R.append(f"SAMPLE PEAK {20 * np.log10(peak + 1e-12):+.2f} dBFS")
clipped = int(np.sum(np.abs(x) >= 0.999))
R.append(f"CLIPPED SAMPLES {clipped}" + ("  <-- FIX" if clipped > 0 else ""))
if clipped > 0:
    R.append("  NOTE a low-bitrate preview copy can overshoot on decode even when the master is clean.")
    R.append("  Check the deliverable itself before treating this as a mix defect.")

# ---------------------------------------------------------------- dead air and silence
win = int(0.02 * SR)
nw = N // win
env = np.abs(x[:nw * win]).reshape(nw, win).max(1)
envdb = 20 * np.log10(env + 1e-12)
R.append("\n== SILENCE ==")
for thr, name in ((-60.0, "digital-silence"), (-45.0, "near-silence")):
    q = envdb < thr
    runs, s0 = [], None
    for i, v in enumerate(q):
        if v: s0 = i if s0 is None else s0
        elif s0 is not None:
            if (i - s0) * 0.02 >= 0.2: runs.append((s0 * 0.02, i * 0.02))
            s0 = None
    if s0 is not None and (nw - s0) * 0.02 >= 0.2: runs.append((s0 * 0.02, nw * 0.02))
    R.append(f"{name.upper()} runs >=0.2 s below {thr:.0f} dB: {len(runs)}" +
             ("".join(f"\n  {a:6.2f}-{b:6.2f} s ({b - a:.2f} s)" for a, b in runs[:20]) if runs else ""))
    if name == "digital-silence" and runs:
        R.append("  NOTE a hole of true digital silence reads to a viewer as the sound having dropped out.")

# ---------------------------------------------------------------- noise floor / hiss
# Hiss lives above ~2 kHz. Measure the quietest 10% of the file and ask how much of its energy is up there.
def band_energy(sig, lo, hi):
    S = np.fft.rfft(sig * np.hanning(len(sig)))
    f = np.fft.rfftfreq(len(sig), 1 / SR)
    m = (f >= lo) & (f < hi)
    return float(np.sqrt(np.mean(np.abs(S[m]) ** 2)) + 1e-12) if m.any() else 1e-12

R.append("\n== NOISE FLOOR ==")
blk = int(0.25 * SR)
nb = max(1, N // blk)
rms = np.array([np.sqrt(np.mean(x[i * blk:(i + 1) * blk] ** 2)) for i in range(nb)])
quiet = np.argsort(rms)[:max(1, nb // 10)]
lows, highs = [], []
for qi in quiet:
    seg = x[qi * blk:(qi + 1) * blk]
    if len(seg) < 512: continue
    lows.append(band_energy(seg, 60, 340))
    highs.append(band_energy(seg, 2000, 20000))
if lows and highs:
    lo_db = 20 * np.log10(np.mean(lows)); hi_db = 20 * np.log10(np.mean(highs))
    R.append(f"quietest 10% of the file: 60-340 Hz {lo_db:+.1f} dB, 2-20 kHz {hi_db:+.1f} dB")
    R.append(f"HISS MARGIN low band is {lo_db - hi_db:+.1f} dB above the high band")
    if lo_db - hi_db < 12:
        R.append("  <-- FIX the high band is close to the low band in the quiet passages: that is broadband hiss.")
    else:
        R.append("  (ok) the quiet passages are low-frequency room, not hiss.")

# ---------------------------------------------------------------- per-line voice vs bed
if timing and os.path.exists(timing):
    T = json.load(open(timing))
    # accept any of the shapes a project might keep: a bare list, {"events": [...]}, or a dict keyed by id
    if isinstance(T, dict) and "events" in T: raw = T["events"]
    elif isinstance(T, list): raw = T
    elif isinstance(T, dict): raw = [dict(v, id=k) for k, v in T.items() if isinstance(v, dict)]
    else: raw = []
    evs = [e for e in raw if e.get("text") and e.get("s") is not None and e.get("e") is not None]
    R.append("\n== VOICE AGAINST THE BED ==")
    if not evs:
        R.append("timing file has no spoken events")
    else:
        vpath = args[args.index("--voice") + 1] if "--voice" in args else None
        bpath = args[args.index("--bed") + 1] if "--bed" in args else None

        def rms_db(sig, a, b):
            i, j = int(a * SR), int(min(b, len(sig) / SR) * SR)
            if j - i < 256: return None
            return 20 * np.log10(np.sqrt(np.mean(sig[i:j] ** 2)) + 1e-12)

        if vpath and bpath and os.path.exists(vpath) and os.path.exists(bpath):
            # The only honest way to get this number: the two stems, measured over the same window.
            v, _ = audio(vpath, SR); b_, _ = audio(bpath, SR)
            R.append(f"measured from stems: {os.path.basename(vpath)} against {os.path.basename(bpath)}")
            rows = []
            for e in evs:
                a_ = rms_db(v, e["s"], e["e"]); c_ = rms_db(b_, e["s"], e["e"])
                if a_ is None or c_ is None: continue
                rows.append((a_ - c_, e))
            rows.sort(key=lambda t: t[0])
            for m, e in rows:
                flag = "  <-- FIX" if m < 6 else ("  <-- thin" if m < 9 else "")
                R.append(f"  {e['id']:<10} {e['s']:6.2f}s margin {m:+5.1f} dB{flag}")
            if rows:
                R.append(f"WORST LINE {rows[0][1]['id']} at {rows[0][0]:+.1f} dB over the bed; "
                         f"median {np.median([m for m, _ in rows]):+.1f} dB")
                R.append("  guide: under +6 dB the bed competes with the words; +9 dB and up is comfortable.")
        else:
            # No stems. From the mix alone the voice cannot be separated from the bed underneath it, so the
            # only thing measurable is the line against the bed in the GAPS -- and the bed in the gaps is not
            # ducked. That understates the true margin by the whole duck depth (commonly 10-14 dB).
            # Reported as indicative, with no FIX flags, rather than inventing twenty defects.
            gaps = []
            evs.sort(key=lambda e: e["s"])
            prev = 0.0
            for e in evs:
                if e["s"] - prev > 0.35: gaps.append((prev, e["s"]))
                prev = max(prev, e["e"])
            if dur - prev > 0.35: gaps.append((prev, dur))
            bed = [v for v in (rms_db(x, a_, b_) for a_, b_ in gaps) if v is not None]
            bedlvl = float(np.median(bed)) if bed else None
            R.append("INDICATIVE ONLY -- no stems given (--voice / --bed).")
            R.append("  Against the UN-DUCKED bed in the gaps. If the mix ducks the bed under speech, the true")
            R.append("  margin is this figure PLUS the duck depth. Do not raise a defect from this number alone;")
            R.append("  re-run with stems, or judge the line by ear.")
            if bedlvl is None:
                R.append("  no inter-line gaps to measure a bed level from")
            else:
                R.append(f"  un-ducked bed (median of {len(bed)} gaps) {bedlvl:+.1f} dB")
                rows = []
                for e in evs:
                    v = rms_db(x, e["s"], e["e"])
                    if v is None: continue
                    rows.append((v - bedlvl, e))
                rows.sort(key=lambda t: t[0])
                for m, e in rows[:5]:
                    R.append(f"  {e['id']:<10} {e['s']:6.2f}s line is {m:+5.1f} dB over the un-ducked bed")
                R.append(f"  quietest line {rows[0][1]['id']}; median {np.median([m for m, _ in rows]):+.1f} dB")

        # dead air: fraction of the running time with nobody speaking
        if "gaps" not in dir():
            gaps = []; _prev = 0.0
            for _e in sorted(evs, key=lambda e: e["s"]):
                if _e["s"] - _prev > 0.35: gaps.append((_prev, _e["s"]))
                _prev = max(_prev, _e["e"])
            if dur - _prev > 0.35: gaps.append((_prev, dur))
        spoken = np.zeros(int(dur * 100), bool)
        for e in evs:
            spoken[int(e["s"] * 100):int(min(e["e"], dur) * 100)] = True
        R.append(f"\nSPEECH COVERAGE {100 * spoken.mean():.0f}% of the running time")
        R.append(f"DEAD AIR {100 * (1 - spoken.mean()):.0f}%" +
                 ("  <-- FIX more than a third of the short has no voice" if spoken.mean() < 0.66 else ""))
        for a, b in gaps:
            if b - a >= 1.2:
                R.append(f"  gap {a:6.2f}-{b:6.2f} s ({b - a:.2f} s) <-- long enough to lose a viewer")

txt = "\n".join(R)
open(os.path.join(out, "audio_qa.txt"), "w").write(txt + "\n")
print(txt)
print(f"\n-> {out}/audio_qa.txt")
