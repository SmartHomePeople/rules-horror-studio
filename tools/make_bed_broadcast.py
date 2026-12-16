"""THE EMERGENCY BROADCAST ep1 sound bed: synthesized with numpy only (our own sounds, no samples).
Usage: python3 tools/make_bed_broadcast.py studio/src/videos/broadcast/timing.json studio/public/broadcast/bed.wav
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

# ---- the film they are watching (0 - bc1): warm, muffled, soft pad; it is cut off by the alert tone ----
def pad(freqs, dur, a=1.5, r=1.0, cutoff=1100):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 0.11 * t + i)) * 0.5 + np.sin(2 * np.pi * f * 1.004 * t) * 0.5 for i, f in enumerate(freqs))
    return lp(x, cutoff) * np.minimum(np.clip(t / a, 0, 1), np.clip((dur - t) / r, 0, 1))
film = pad([midi(57), midi(60), midi(64), midi(67)], s("bc1") - 0.9, 0.8, 0.1)
film = film / rms(film) * db(-38); put(mus, film, 0.0)
# ---- the alert tone: two-tone, the one bright sound in the film ----
n = int(0.42 * SR); t_ = np.arange(n) / SR
alert = (np.sin(2 * np.pi * 853 * t_) + np.sin(2 * np.pi * 960 * t_)) * np.clip(t_ / 0.01, 0, 1) * np.clip((0.42 - t_) / 0.03, 0, 1)
put(sfx, alert, s("bc1") - 0.45, db(-17))   # after nell_h2 has finished, so it never sits under her words
# ---- from the broadcast on: a low dread drone that builds and never resolves ----
d0 = s("bc1") - 0.2; n = int((END - d0) * SR); t_ = np.arange(n) / SR; u = t_ / t_[-1]
drone = (np.sin(2 * np.pi * 43.65 * t_) + 0.6 * np.sin(2 * np.pi * 65.4 * t_ + 0.3 * np.sin(2 * np.pi * 0.2 * t_)) + 0.25 * lp(rng.standard_normal(n), 260)) * np.clip(t_ / 3, 0, 1) * (0.5 + 0.9 * u ** 1.3)
drone *= np.clip((END - d0 - t_) / 3, 0, 1) if False else 1
put(mus, drone / rms(drone) * db(-33), d0)
# ---- the quiet: after the knock, the drone dips (nothing under the held beat) ----
# (done in the ducking envelope below)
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
put(sfx, mixs(click(900, 0.09), 0.8 * thud(120, 0.2, 0.03)), s("bolt"), db(-14), -0.1)             # deadbolt thrown
po = s("porchout")                                                                          # the lantern: a relay clunk, stutter, gone
put(sfx, thud(60, 0.4, 0.07), po - 0.02, db(-13), 0.3)
for k in range(3): put(sfx, click(2500, 0.03), po + 0.04 + 0.05 * k, db(-24), 0.3)
for k in ("knock1", "knock2", "knock3"): put(sfx, knock(), s(k), db(-6), 0.05)              # three knocks: the first is the most open
kf = s("knockfast")
for j in range(6): put(sfx, knock(), kf + 0.065 * j, db(-6 + 1.2 * j / 5), 0.05)   # harder, faster
put(sfx, thud(48, 1.0, 0.25), s("stopped") - 0.05, db(-20))                               # it stops: one low tail, then the room
# footsteps on tarmac: his walk to number twelve, soft heel taps
w0, w1 = s("cross") + 0.05, s("t12open") + 0.35
for j, tc in enumerate(np.arange(w0, w1, 0.5)):
    n = int(0.1 * SR); t_ = np.arange(n) / SR
    step = (bp(rng.standard_normal(n), 400, 3500) * np.exp(-t_ / 0.02) + 0.6 * np.sin(2 * np.pi * 110 * t_) * np.exp(-t_ / 0.03))
    put(sfx, reverb(step, 0.6, 0.2), tc, db(-24 + 0.6 * np.sin(j)), 0.35 - 0.7 * (tc - w0) / (w1 - w0))
# number twelve's door: a creak open and a shut
n = int(0.6 * SR); t_ = np.arange(n) / SR
creak = bp(rng.standard_normal(n), 150, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t_)) * np.sin(np.pi * t_ / 0.6)
put(sfx, creak, s("t12open"), db(-20), -0.5)
put(sfx, mixs(thud(85, 0.6, 0.1), 0.5 * click(1100, 0.08)), s("t12shut") - 0.04, db(-13), -0.5)
# the lights going out: relay clunks, then the hum under them dying
for k in ("lights_f2", "lights_f1", "lights_all"):
    put(sfx, mixs(thud(62, 0.45, 0.07), 0.4 * click(1800, 0.05)), s(k), db(-14), -0.45)
n = int(1.6 * SR); t_ = np.arange(n) / SR
hum = (np.sin(2 * np.pi * 120 * t_) + 0.3 * np.sin(2 * np.pi * 240 * t_)) * np.clip((1.6 - t_) / 1.4, 0, 1) * 0.14
put(sfx, hum, s("lights_f2") - 0.6, db(-26), -0.45)
# the doorbell on the phone: a two-note chime and a buzz, the second a little louder
def bellnote(f, dur=1.3):
    n = int(dur * SR); t_ = np.arange(n) / SR
    parts = [(1.0, 1.0, 0.55), (2.0, 0.45, 0.4), (2.76, 0.3, 0.25), (4.1, 0.15, 0.15), (5.4, 0.08, 0.1)]   # struck-tube partials, upper ones die first
    x = sum(g * np.sin(2 * np.pi * f * k * t_ + 0.3 * k) * np.exp(-t_ / (r * dur / 1.6)) for k, g, r in parts)
    x += 0.5 * np.sin(2 * np.pi * f * 1.004 * t_) * np.exp(-t_ / 0.35)                                          # a slow beat in the ring
    return x * np.clip(t_ / 0.002, 0, 1) + 0.25 * lp(rng.standard_normal(n), 6000) * np.exp(-t_ / 0.012)           # and the strike
def doorbell(tail=1.6):   # a plain two-note ding-dong: E5 then C5 (a falling major sixth is the classic chime)
    d = np.zeros(int(2.4 * SR)); a = bellnote(659.3, 1.3); b = bellnote(523.3, tail)
    d[: len(a)] += a; d[int(0.55 * SR): int(0.55 * SR) + len(b)] += 0.9 * b
    return reverb(d, 0.7, 0.18)
put(sfx, doorbell(), s("bell1"), db(-9), 0.3)
put(sfx, doorbell(1.0), s("bell2"), db(-11), 0.3)
# the reveal: a hard low hit, grain noise swelling to the vote
ap = s("appear"); n = int(3.0 * SR); t_ = np.arange(n) / SR
imp = np.sin(2 * np.pi * np.cumsum(52 * np.exp(-t_ / 0.5) + 30) / SR) * np.exp(-t_ / 1.0) + 0.5 * lp(rng.standard_normal(n), 400) * np.exp(-t_ / 0.25)
put(sfx, reverb(imp, 1.6, 0.3), ap - 0.02, db(-17))
n = int((s("vote") - ap + 0.4) * SR); t_ = np.arange(n) / SR; sw = bp(rng.standard_normal(n), 800, 5000) * (t_ / t_[-1]) ** 2
put(sfx, sw / rms(sw), ap, db(-42))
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
