"""Synthesize the music bed + sound effects for an episode (numpy only, our own sounds, no samples).
Usage: python3 tools/make_bed.py episodes/snowday/ep01 studio/public/snowday/bed.wav
Reads <ep>/voice/lines_timed.json and words.json (falls back to studio/src/videos/snowday/timing.json).
Sections follow the story: a fragile music-box tune at noon, a darker pad at dusk, wind + low drone at night,
plus knocks, a coal squish, the streetlight clunk, a reverse-snow riser and a vote sting."""
import json, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
ep = Path(sys.argv[1]); out = Path(sys.argv[2])
try:
    lines = json.loads((ep / "voice/lines_timed.json").read_text())
    words = json.loads((ep / "voice/words.json").read_text())
except FileNotFoundError:
    T = json.loads(Path("studio/src/videos/snowday/timing.json").read_text()); lines, words = T["lines"], T["words"]
L = {l["id"]: l for l in lines}
s = lambda i: L[i]["s"]; e = lambda i: L[i]["e"]
END = lines[-1]["e"] + 1.6
N = int(END * SR)
mix = np.zeros((N, 2))
rng = np.random.default_rng(7)

def word_end(line, w, fallback):
    for x in words:
        if x.get("line") == line and "".join(c for c in x["w"].lower() if c.isalpha()) == w: return x["e"]
    return fallback

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[: N - i]
    if sig.ndim == 1: sig = np.stack([sig * np.sqrt(0.5 - pan / 2), sig * np.sqrt(0.5 + pan / 2)], 1)
    mix[i:i + len(sig)] += sig * gain

def env(n, a=0.01, r=0.3):
    t = np.arange(n) / SR; ea = np.clip(t / max(a, 1e-4), 0, 1); er = np.exp(-t / max(r, 1e-4)); return ea * er

def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y

def lp_fast(x, fc):  # FFT brick-ish low-pass with a soft knee (fast for long buffers)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / fc) ** 4); return np.fft.irfft(X, len(x))

def bp_fast(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4)); return np.fft.irfft(X, len(x))

def reverb(x, rt=2.2, wet=0.35):
    n = int(rt * SR); ir = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); ir = lp_fast(ir, 5000); ir /= np.abs(ir).sum() ** 0.5 * 8
    y = np.fft.irfft(np.fft.rfft(x, len(x) + n) * np.fft.rfft(ir, len(x) + n))[: len(x)]
    return x * (1 - wet) + y * wet * 3

def tone(f, dur, harm=((1, 1),), a=0.005, r=0.6):
    n = int(dur * SR); t = np.arange(n) / SR
    return sum(g * np.sin(2 * np.pi * f * k * t) for k, g in harm) * env(n, a, r)

midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- noon: music box (E minor-ish, slow, a little detuned) ----------------
box = np.zeros(N)
tune = [76, 79, 83, 81, 79, 76, 74, 76, 71, 74, 76, 79, 78, 74, 71, None]
t0, t_end, step = 0.0, s("dusk1") - 0.3, 0.42
k = 0; t = t0
while t < t_end:
    m = tune[k % len(tune)]
    if m:
        n = tone(midi(m) * (1 + 0.002 * np.sin(k)), 1.6, ((1, 1), (2.01, 0.35), (3.98, 0.12), (6.1, 0.05)), 0.002, 0.45)
        i = int(t * SR); box[i:i + len(n)] += n[: max(0, N - i)]
    k += 1; t += step * (1.5 if k % 8 == 0 else 1)
box = reverb(box, 2.0, 0.4)
fade = np.clip((t_end + 1.2 - np.arange(N) / SR) / 1.2, 0, 1)
add(np.stack([box * fade, np.roll(box * fade, 240)], 1), 0, 0.16)

# ---------------- pads: dusk (minor, slow swell) and night (low drone + cluster) ----------------
def pad(freqs, dur, a=2.0, r=2.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t + 0.7 * np.sin(2 * np.pi * 0.13 * t + i)) * 0.5 + np.sin(2 * np.pi * f * 1.004 * t) * 0.5 for i, f in enumerate(freqs))
    x = lp_fast(x, 1400)
    e_ = np.minimum(np.clip(t / a, 0, 1), np.clip((dur - t) / r, 0, 1)); return x * e_ / len(freqs)
d0, d1 = s("dusk1") - 0.5, s("lights") + 0.5
add(pad([midi(52), midi(55), midi(59), midi(62)], d1 - d0, 2.5, 2.0), d0, 0.22)
n0 = s("lights") + 0.8
add(pad([midi(40), midi(47), midi(52.0), midi(53.0)], END - n0, 3.0, 1.0), n0, 0.26)
# night wind: band-passed noise with slow gusts
nw = int((END - s("lights")) * SR); w = bp_fast(rng.standard_normal(nw), 250, 1400)
g = np.interp(np.arange(nw), np.linspace(0, nw, 12), rng.uniform(0.3, 1.0, 12)); w *= g * np.clip(np.arange(nw) / (2 * SR), 0, 1)
add(np.stack([w, np.roll(w, 900)], 1), s("lights"), 0.06)

# ---------------- sound effects ----------------
def knock():
    n = int(0.35 * SR); t = np.arange(n) / SR
    body = (np.sin(2 * np.pi * 95 * t) * 0.9 + np.sin(2 * np.pi * 210 * t) * 0.4) * np.exp(-t / 0.05)
    click = lp_fast(rng.standard_normal(n), 2500) * np.exp(-t / 0.008) * 0.6
    return reverb(body + click, 0.8, 0.25)
kt = word_end("knock", "door", s("knock") + 2.2) + 0.15
for j in range(3): add(knock(), kt + j * 0.75, 0.9, 0.15)
# coal pushed into snow: two soft crunches
def crunch():
    n = int(0.22 * SR); t = np.arange(n) / SR; return bp_fast(rng.standard_normal(n), 900, 5000) * np.exp(-t / 0.05)
ct = word_end("theo1", "pushes", s("theo1") + 3.5) + 0.1
add(crunch(), ct, 0.35, -0.2); add(crunch(), ct + 0.35, 0.35, 0.2)
# streetlights: a heavy relay clunk + hum
lt = word_end("lights", "on", s("lights") + 1.6)
n = int(3.0 * SR); t = np.arange(n) / SR
clunk = (np.sin(2 * np.pi * 60 * t) * np.exp(-t / 0.08) + lp_fast(rng.standard_normal(n), 800) * np.exp(-t / 0.02))
hum = (np.sin(2 * np.pi * 120 * t) + 0.3 * np.sin(2 * np.pi * 240 * t)) * np.clip(t / 0.3, 0, 1) * np.clip((3 - t) / 1.5, 0, 1) * 0.15
add(clunk + hum, lt, 0.5)
# heartbeat under the porch reveal
hb0, hb1 = s("porch"), s("pip2")
t = hb0
while t < hb1:
    n = int(0.3 * SR); tt_ = np.arange(n) / SR; beat = np.sin(2 * np.pi * 52 * tt_) * np.exp(-tt_ / 0.07)
    add(beat, t, 0.45); add(beat, t + 0.28, 0.3); t += 0.95
# reverse-snow riser: rising filtered noise + glide, then cut to silence
rs0, rs1 = s("pip2") - 0.4, e("pip2") + 0.3
n = int((rs1 - rs0) * SR); tt_ = np.arange(n) / SR; u = tt_ / tt_[-1]
riser = bp_fast(rng.standard_normal(n), 400, 6000) * u ** 2 + np.sin(2 * np.pi * np.cumsum(200 + 900 * u ** 2) / SR) * 0.3 * u ** 2
add(riser, rs0, 0.25)
# vote sting: low hit + bell
vt = s("vote1") - 0.05
n = int(3.5 * SR); tt_ = np.arange(n) / SR
sting = np.sin(2 * np.pi * 41 * tt_) * np.exp(-tt_ / 0.6) + tone(midi(71), 3.5, ((1, 1), (2.76, 0.4), (5.4, 0.2)), 0.002, 1.2) * 0.5
add(reverb(sting, 2.5, 0.35), vt, 0.5)

# ---------------- duck under the voice a little, master, write ----------------
venv = np.zeros(N)
for x in words or [{"s": l["s"], "e": l["e"]} for l in lines]:
    a, b = int(x["s"] * SR), int(x["e"] * SR); venv[a:b] = 1
venv = np.convolve(venv, np.ones(int(0.25 * SR)) / int(0.25 * SR), "same")
mix *= (1 - 0.35 * np.clip(venv, 0, 1))[:, None]
mix[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
mix[-int(1.0 * SR):] *= np.linspace(1, 0, int(1.0 * SR))[:, None]
peak = np.abs(mix).max(); mix = mix / max(peak, 1e-6) * 0.5
out.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out), "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix * 32767).astype("<i2").tobytes())
print(f"bed: {END:.2f} s -> {out}")
