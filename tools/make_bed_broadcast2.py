"""THE EMERGENCY BROADCAST ep2 (Part 2) sound bed: synthesized with numpy only (our own sounds, no samples).
Usage: python3 tools/make_bed_broadcast2.py studio/src/videos/broadcast2/timing.json studio/public/broadcast2/bed.wav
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

# ---- room floor: 60-340 Hz, -52 dB, whole film, so quiet beats never fall to digital zero ----
room = lp(rng.standard_normal(N), 340); room -= lp(room, 60)
room *= db(-52) / rms(room); room *= np.clip(np.minimum(tt / 0.4, (END - tt) / 1.5), 0, 1)
mus += np.stack([room, np.roll(room, 1700)], 1)

# ---- the score: a low dread drone from the first frame that builds and never resolves ----
d0 = 0.0; n = int(END * SR); t_ = np.arange(n) / SR; u = t_ / t_[-1]
drone = (np.sin(2 * np.pi * 43.65 * t_) + 0.6 * np.sin(2 * np.pi * 65.4 * t_ + 0.3 * np.sin(2 * np.pi * 0.2 * t_)) + 0.25 * lp(rng.standard_normal(n), 260)) * (0.5 + 0.9 * u)
drone *= np.clip(t_ / 1.5, 0, 1) * np.clip((END - t_) / 1.2, 0, 1)
put(mus, drone / rms(drone) * db(-34), 0.0)
# ---- the alert tone: two-tone, the one bright sound; just before the first bulletin ----
n = int(0.42 * SR); t_ = np.arange(n) / SR
alert = (np.sin(2 * np.pi * 853 * t_) + np.sin(2 * np.pi * 960 * t_)) * np.clip(t_ / 0.01, 0, 1) * np.clip((0.42 - t_) / 0.03, 0, 1)
put(sfx, alert, s("alert"), db(-17))
# ---- effects ----
def mixs(*xs):
    n = max(len(x) for x in xs); y = np.zeros(n)
    for x in xs: y[:len(x)] += x
    return y
def click(f0=1500, dur=0.05, lvl=1.0):
    n = int(dur * SR); t_ = np.arange(n) / SR; return (bp(rng.standard_normal(n), f0, f0 * 4) * np.exp(-t_ / 0.006) + 0.5 * np.sin(2 * np.pi * 280 * t_) * np.exp(-t_ / 0.012)) * lvl
def thud(f=70, dur=0.5, r=0.09):
    n = int(dur * SR); t_ = np.arange(n) / SR; return np.sin(2 * np.pi * f * t_) * np.exp(-t_ / r) + 0.3 * lp(rng.standard_normal(n), 500) * np.exp(-t_ / 0.02)
def knock():
    n = int(0.5 * SR); t_ = np.arange(n) / SR
    body = (np.sin(2 * np.pi * 88 * t_) + 0.45 * np.sin(2 * np.pi * 176 * t_) + 0.2 * np.sin(2 * np.pi * 263 * t_)) * np.exp(-t_ / 0.07)
    return reverb(body + lp(rng.standard_normal(n), 2200) * np.exp(-t_ / 0.006) * 0.7, 0.8, 0.25)
# ---- Part 2 effects ----
def foot(lvl, pan, wood=False):
    n = int(0.12 * SR); t_ = np.arange(n) / SR
    f = (bp(rng.standard_normal(n), 300 if wood else 400, 2600 if wood else 3500) * np.exp(-t_ / 0.02) + 0.7 * np.sin(2 * np.pi * (90 if wood else 110) * t_) * np.exp(-t_ / 0.035))
    return reverb(f, 0.5 if wood else 0.7, 0.2)
# Easton walking away down the road: soft heel taps, going quieter and off to the side, gone before the bulletin
w0, w1 = s("turn") + 0.35, s("alert") - 0.2
for j, tc in enumerate(np.arange(w0, w1, 0.56)):
    k = (tc - w0) / (w1 - w0); put(sfx, foot(1, 0), tc, db(-22 - 14 * k + 0.6 * np.sin(j)), 0.2 + 0.5 * k)
# the family leave the sofa: cloth, then footsteps across the boards, the cellar door's creak, and steps going down
n = int(0.5 * SR); t_ = np.arange(n) / SR
cloth = bp(rng.standard_normal(n), 400, 4000) * np.sin(np.pi * t_ / 0.5) ** 2
put(sfx, cloth, s("grab") - 0.05, db(-30), -0.1)
for j, tc in enumerate(np.arange(s("grab") + 0.3, s("gostairs") + 0.7, 0.5)): put(sfx, foot(1, 0, wood=True), tc, db(-23 + 0.8 * np.sin(j)), -0.2 + 0.3 * np.sin(j))
n = int(0.9 * SR); t_ = np.arange(n) / SR
creak = bp(rng.standard_normal(n), 140, 1300) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t_)) * np.sin(np.pi * t_ / 0.9)
put(sfx, creak, s("dooropen"), db(-20), 0.3)
for j in range(7): put(sfx, foot(1, 0, wood=True), s("dooropen") + 0.9 + 0.42 * j, db(-24 - 1.5 * j), 0.1)
# the basement: a cold wind that builds from nell_6 to the reveal, with the curtain's flutter in it
b0, b1 = s("breeze"), s("reveal") + 0.3; n = int((b1 - b0) * SR); t_ = np.arange(n) / SR
wind = bp(rng.standard_normal(n), 120, 900) * (0.4 + 0.6 * (t_ / t_[-1])) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.35 * t_))
flut = bp(rng.standard_normal(n), 1200, 4500) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.1 * t_)) ** 3 * (t_ / t_[-1])
put(sfx, wind / rms(wind) * db(-30) + flut / rms(flut) * db(-40), b0, 1.0, 0.0)
# three fingernail scratches on the glass from the other side: stick-slip grains (irregular, dry), a thin glass ring, a slow drag
def scratch(dur, f0=3400, grain=95):
    n = int(dur * SR); t_ = np.arange(n) / SR; u = t_ / dur
    drag = np.sin(np.pi * u) ** 0.7 * (0.55 + 0.45 * lp(rng.standard_normal(n), 14) / (rms(lp(rng.standard_normal(n), 14)) * 3 + 1e-9))
    pulses = np.zeros(n); k = 0
    while k < n:
        pulses[k:k + int(0.0012 * SR)] += rng.uniform(0.15, 1.0); k += int(SR / (grain * rng.uniform(0.5, 1.6)))
    grains = lp(pulses, 900)
    nz = bp(rng.standard_normal(n), 2200, 9500)
    ring = np.sin(2 * np.pi * np.cumsum(f0 * (1.0 - 0.18 * u) + 60 * np.sin(2 * np.pi * 7 * t_)) / SR) * (0.3 + 0.7 * pulses / (pulses.max() + 1e-9))
    y = (nz * (0.25 + grains / (grains.max() + 1e-9)) + 0.18 * ring * rms(nz)) * np.clip(drag, 0, None)
    y += 0.3 * rms(y) * lp(rng.standard_normal(n), 700) * (grains / (grains.max() + 1e-9))   # a little body from the glass
    return y / rms(y) * np.minimum(np.minimum(t_ / 0.03, (dur - t_) / 0.08), 1)
for k, (d, f0) in zip(("scr1", "scr2", "scr3"), ((0.55, 3300), (0.42, 3700), (0.7, 3100))):
    sc = scratch(d, f0)
    put(sfx, reverb(sc, 0.7, 0.18), s(k), db(-23), 0.3)
# the palm on the glass: one soft thump
put(sfx, mixs(thud(150, 0.25, 0.04), 0.4 * click(900, 0.06)), s("handon"), db(-20), 0.3)
# the reveal: the window swings in, a hard low hit, and the swell under the held smile
n = int(1.0 * SR); t_ = np.arange(n) / SR
swing = bp(rng.standard_normal(n), 160, 1500) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t_)) * np.sin(np.pi * t_ / 1.0)
put(sfx, swing, s("reveal") - 0.05, db(-22), 0.3)
rv = s("reveal"); n = int(3.2 * SR); t_ = np.arange(n) / SR
imp = np.sin(2 * np.pi * np.cumsum(52 * np.exp(-t_ / 0.5) + 30) / SR) * np.exp(-t_ / 1.0) + 0.5 * lp(rng.standard_normal(n), 400) * np.exp(-t_ / 0.25)
put(sfx, reverb(imp, 1.6, 0.3), rv, db(-17))
# the television upstairs comes on by itself: a thump, a burst of static, the hum
n = int(0.9 * SR); t_ = np.arange(n) / SR
st = lp(rng.standard_normal(n), 6000) * np.exp(-t_ / 0.12) + 0.5 * np.sin(2 * np.pi * 120 * t_) * np.exp(-t_ / 0.5)
put(sfx, reverb(thud(40, 1.2, 0.2), 1.8, 0.3), s("grin"), db(-21))
# the vote: a slow heartbeat, then nothing
t = s("vote")
while t < END - 0.8:
    put(sfx, thud(46, 0.3, 0.08), t, db(-19)); put(sfx, thud(46, 0.3, 0.08), t + 0.3, db(-23)); t += 1.1

# ---- duck the music across whole lines; duck the effects only lightly; keep every line >= 9 dB over the bed ----
voice = np.ones(N)
for ev in T["events"]:
    if "voice" in ev:
        a, b = int((ev["s"] - 0.12) * SR), int((ev["e"] + 0.25) * SR); voice[max(0, a):b] = 0.0
k = int(0.12 * SR); voice = np.convolve(voice, np.ones(k) / k, "same")
mus_g = db(-4) + (1 - db(-4)) * voice; sfx_g = db(-8) + (1 - db(-8)) * voice
mix = mus * mus_g[:, None] + sfx * sfx_g[:, None]
pk = np.abs(mix).max(); mix = mix * min(1.0, db(-3) / pk)
pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")
with wave.open(str(out), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"bed {END:.2f}s peak {20*np.log10(np.abs(mix).max()+1e-9):.1f} dBFS rms {20*np.log10(rms(mix)):.1f} dBFS -> {out}")
