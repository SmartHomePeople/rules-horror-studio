"""WHY ep1 (the man who built cars to break) sound bed: synthesized with numpy only (our own sounds, no samples).
Usage: python3 tools/make_bed_why.py studio/src/videos/why/timing.json studio/public/why/bed.wav
Rules: no digital silence (a low room floor runs under everything), the bed ducks across whole lines, effects are placed
on the cues in timing.json, and the score is mostly absence. The broadcast voice is dry; the alert tone is the only bright thing."""
import json, sys, wave
from pathlib import Path
import numpy as np
SR = 48000
T = json.loads(Path(sys.argv[1]).read_text()); out = Path(sys.argv[2]); out.parent.mkdir(parents=True, exist_ok=True)
E = {e["id"]: e for e in T["events"]}
s = lambda i: E[i]["s"]; e = lambda i: E[i]["e"]
END = T["end"]; N = int(END * SR); tt = np.arange(N) / SR
rng = np.random.default_rng(23)
db = lambda x: 10 ** (x / 20)
sfx = np.zeros((N, 2)); mus = np.zeros((N, 2))
def put(bus, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    sig = sig[: N - i]
    if sig.ndim == 1: sig = np.stack([sig * np.sqrt(0.5 - pan / 2), sig * np.sqrt(0.5 + pan / 2)], 1)
    bus[i:i + len(sig)] += sig * gain
def env(n, a=0.005, r=0.3):
    t = np.arange(n) / SR; return np.clip(t / max(a, 1e-4), 0, 1) * np.exp(-t / max(r, 1e-4))
def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / fc) ** 4); return np.fft.irfft(X, len(x))
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4)); return np.fft.irfft(X, len(x))
def reverb(x, rt=1.2, wet=0.3):
    n = int(rt * SR); ir = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); ir = lp(ir, 4500); ir /= np.abs(ir).sum() ** 0.5 * 8
    y = np.fft.irfft(np.fft.rfft(x, len(x) + n) * np.fft.rfft(ir, len(x) + n))[: len(x)]
    return x * (1 - wet) + y * wet * 3
def rms(x): return np.sqrt(np.mean(x ** 2)) + 1e-9
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
def tone(f, dur, harm=((1, 1),), a=0.004, r=0.5):
    n = int(dur * SR); t = np.arange(n) / SR; return sum(g * np.sin(2 * np.pi * f * k * t) for k, g in harm) * env(n, a, r)


W = T["words"]
def wt(line, word, nth=0):
    m = [x for x in W if x["line"] == line and "".join(c for c in x["w"].lower() if c.isalnum()) == word]; return m[nth]["s"]
# ---- room floor: 60-340 Hz, -52 dB, whole film (never digital zero); NO fade at the end: the film stops dead ----
room = lp(rng.standard_normal(N), 340); room -= lp(room, 60); room *= db(-52) / rms(room); room *= np.clip(tt / 0.4, 0, 1)
mus += np.stack([room, np.roll(room, 1700)], 1)
# ---- score: a low tense drone that rises slowly and never resolves, plus a sparse sub pulse ----
n = N; t_ = tt; u = t_ / END
drone = (np.sin(2 * np.pi * 55 * t_) + 0.5 * np.sin(2 * np.pi * 82.4 * t_ + 0.3 * np.sin(2 * np.pi * 0.17 * t_)) + 0.22 * lp(rng.standard_normal(n), 300)) * np.clip(t_ / 2.5, 0, 1) * (0.55 + 0.35 * u)
mus += (drone / rms(drone) * db(-34))[:, None]
def thud(f=70, dur=0.5, r=0.09):
    k = int(dur * SR); x = np.arange(k) / SR; return np.sin(2 * np.pi * f * x) * np.exp(-x / r) + 0.3 * lp(rng.standard_normal(k), 500) * np.exp(-x / 0.02)
def mixs(*xs):
    k = max(len(x) for x in xs); y = np.zeros(k)
    for x in xs: y[:len(x)] += x
    return y
def crunch(dur=0.9, lo=300, hi=5200, r=0.3):
    k = int(dur * SR); x = np.arange(k) / SR
    ns = bp(rng.standard_normal(k), lo, hi) * np.exp(-x / r) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 37 * x + 3 * np.sin(2 * np.pi * 11 * x))))
    return reverb(ns + 0.5 * thud(58, dur, 0.18), 0.7, 0.2)
def whoosh(dur=0.32):
    k = int(dur * SR); x = np.arange(k) / SR; env_ = np.sin(np.pi * x / dur) ** 2; return bp(rng.standard_normal(k), 400, 3500) * env_
for p in range(2, 40, 2):                                         # sparse pulse under the score
    put(mus, thud(41, 0.5, 0.12), 1.2 + p * 1.5, db(-33))
# ---- effects, all on the picture's events ----
tc = wt("n1", "crush")
put(sfx, crunch(0.9, 400, 4800, 0.25), tc - 0.02, db(-9), 0.15)                          # the wing folds
put(sfx, mixs(crunch(0.3, 1500, 6000, 0.05), thud(300, 0.2, 0.03)), tc + 0.25, db(-14), -0.15)   # the can
seams = [ev["s"] - 0.02 for ev in T["events"] if ev["id"] in ("n2", "n3", "n4", "n5", "n6", "n7", "n9", "n11", "n13")]
seams += [T["cut1"]] if "cut1" in T else [0.8]
for sm in seams: put(sfx, whoosh(0.34), sm - 0.17, db(-21), 0.0)
th = wt("n6", "stops")
put(sfx, mixs(thud(48, 1.4, 0.3), crunch(0.5, 500, 5000, 0.08)), th - 0.02, db(-13))               # the rigid stop: sudden, short, hard
tk = E["n7"]["s"] + 0.5
put(sfx, crunch(1.9, 200, 3000, 0.8), tk, db(-12))                                         # the long stop: a slower, softer crumple
put(sfx, thud(40, 1.8, 0.5), tk, db(-18))
for tr in (E["n8"]["s"] + 0.75, E["n10"]["s"] + 0.85):                                      # the two side-by-side runs: hard stop + soft crumple
    put(sfx, mixs(thud(48, 1.0, 0.25), crunch(0.4, 500, 5000, 0.08)), tr - 0.02, db(-17))
    put(sfx, crunch(1.4, 200, 3000, 0.7), tr + 0.02, db(-19))
for k in range(int((11.0 - 3.58) / 0.9)): put(sfx, mixs(crunch(0.25, 1800, 7000, 0.05), thud(180, 0.25, 0.04)), 3.576 + 0.9 * k, db(-23), -0.2)   # the hammer on steel
te = wt("n9", "three")
for k in range(3): put(sfx, thud(64 - 6 * k, 0.5, 0.1), te + k * 0.12, db(-17 - k))         # three elephants landing
t0 = E["n13"]["s"] + 0.2
put(sfx, crunch(1.2, 200, 2500, 0.5), t0, db(-14))                                          # the wreck settling
fw = wt("n13", "made") - 0.2
for j, tcx in enumerate(np.arange(E["n13"]["s"] + 0.3, fw, 0.5)):                          # the crew's steps, then they run
    kk = int(0.1 * SR); x = np.arange(kk) / SR
    put(sfx, reverb(bp(rng.standard_normal(kk), 400, 3500) * np.exp(-x / 0.02) + 0.6 * np.sin(2 * np.pi * 110 * x) * np.exp(-x / 0.03), 0.6, 0.2), tcx, db(-25), 0.2)
for j, tcx in enumerate(np.arange(fw, END - 0.3, 0.24)):
    kk = int(0.1 * SR); x = np.arange(kk) / SR
    put(sfx, reverb(bp(rng.standard_normal(kk), 400, 3500) * np.exp(-x / 0.02) + 0.6 * np.sin(2 * np.pi * 110 * x) * np.exp(-x / 0.03), 0.6, 0.2), tcx, db(-22), 0.2)
# ---- duck the music across whole lines; duck the effects only lightly; keep every line >= 9 dB over the bed ----
voice = np.ones(N)
for ev in T["events"]:
    if "voice" in ev:
        a, b = int((ev["s"] - 0.12) * SR), int((ev["e"] + 0.25) * SR); voice[max(0, a):b] = 0.0
k = int(0.12 * SR); voice = np.convolve(voice, np.ones(k) / k, "same")
mus_g = db(-20) + (1 - db(-16)) * voice; sfx_g = db(-30) + (1 - db(-30)) * voice
mix = mus * mus_g[:, None] + sfx * sfx_g[:, None]
pk = np.abs(mix).max(); mix = mix * min(1.0, db(-3) / pk)
pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")
with wave.open(str(out), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"bed {END:.2f}s peak {20*np.log10(np.abs(mix).max()+1e-9):.1f} dBFS rms {20*np.log10(rms(mix)):.1f} dBFS -> {out}")
