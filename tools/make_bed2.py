"""SNOW DAY v2 sound: music + effects to the timeline cues (numpy only, our own synthesized sounds, no samples).
Usage: python3 tools/make_bed2.py studio/src/videos/snowday/timing.json studio/public/snowday/bed.wav
Levels are absolute (the voice track peaks at -1 dBFS, speech RMS about -20 dBFS): the music sits 16-22 dB under the
voice and ducks 6 dB more while anyone speaks; effects sit where the moment needs them. Silence is part of the score."""
import json, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
T = json.loads(Path(sys.argv[1]).read_text()); out = Path(sys.argv[2])
E = {e["id"]: e for e in T["events"]}
s = lambda i: E[i]["s"]; e = lambda i: E[i]["e"]
END = T["end"]; N = int(END * SR)
mix = np.zeros((N, 2)); rng = np.random.default_rng(11)
db = lambda x: 10 ** (x / 20)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    sig = sig[: N - i]
    if sig.ndim == 1: sig = np.stack([sig * np.sqrt(0.5 - pan / 2), sig * np.sqrt(0.5 + pan / 2)], 1)
    mix[i:i + len(sig)] += sig * gain
def env(n, a=0.01, r=0.3):
    t = np.arange(n) / SR; return np.clip(t / max(a, 1e-4), 0, 1) * np.exp(-t / max(r, 1e-4))
def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / fc) ** 4); return np.fft.irfft(X, len(x))
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4)); return np.fft.irfft(X, len(x))
def reverb(x, rt=2.2, wet=0.35):
    n = int(rt * SR); ir = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); ir = lp(ir, 5000); ir /= np.abs(ir).sum() ** 0.5 * 8
    y = np.fft.irfft(np.fft.rfft(x, len(x) + n) * np.fft.rfft(ir, len(x) + n))[: len(x)]
    return x * (1 - wet) + y * wet * 3
def tone(f, dur, harm=((1, 1),), a=0.005, r=0.6, bend=0.0):
    n = int(dur * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + bend * t / max(dur, 1e-3)) * np.ones(n)) / SR
    return sum(g * np.sin(k * ph) for k, g in harm) * env(n, a, r)
def ramp(t0, t1, n=None):  # 0..1 over [t0, t1] on the timeline (array over the whole mix)
    tt = np.arange(N) / SR; return np.clip((tt - t0) / max(1e-3, t1 - t0), 0, 1)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)

# ---------------- air: gusts only, never a constant bed (nothing broadband runs under the film) ----------------
# A steady noise floor is what makes a mix hiss. Instead every bit of air here is a shaped, low-passed gust with a
# beginning and an end, placed where the picture asks for one; between them the exterior is genuinely quiet.
amb = np.zeros((N, 2)); tt = np.arange(N) / SR
def gust(dur, hi=420, shape=1.6, rumble=True):
    n = int(dur * SR); u = np.linspace(0, 1, n)
    x = lp(rng.standard_normal(n), hi)
    if rumble: x += 0.6 * lp(rng.standard_normal(n), 120)
    x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
    return x * (np.sin(np.pi * u) ** shape)
def air(t0, dur, level_db, hi=420, ramp_to=None):
    g = gust(dur, hi)
    if ramp_to is not None: g = g * np.linspace(1.0, db(ramp_to - level_db), len(g))
    i = int(t0 * SR); g = g[: max(0, N - i)] * db(level_db)
    amb[i:i + len(g)] += np.stack([g, np.roll(g, 900)], 1)
air(0.6, 4.2, -42)                                   # the empty yard
air(s("j1") - 0.6, 3.6, -45)                         # under the two of them talking
air(s("run") - 0.2, s("gone") - s("run") + 0.2, -38, 520, ramp_to=-30)   # it gets up as they run
air(s("buzz1") - 0.4, 3.0, -48, 300)                 # after he is gone: almost nothing, and low
air(s("reveal") - 0.1, s("black") - s("reveal") + 1.0, -34, 460)
# A floor of room: 60-340 Hz only, -54 dB. There is no hiss in it (hiss lives above 2 kHz and there is none here),
# but it stops the quiet beats falling to digital zero, which reads as the sound having dropped out.
room = lp(rng.standard_normal(N), 340)
room -= lp(room, 60)
room *= db(-54) / (np.sqrt(np.mean(room ** 2)) + 1e-9)
room *= np.clip(np.minimum(tt / 0.5, (s("black") - tt) / 0.4), 0, 1)
amb += np.stack([room, np.roll(room, 1700)], 1)
mix += amb

# ---------------- noon: music box, quiet, detunes and stops at the face ----------------
box = np.zeros(N); tune = [76, 79, 83, 81, 79, 76, 74, 76, 71, 74, 76, 79, 78, 74, 71, None]
t, k, stop = 0.4, 0, s("hush") + 0.25
while t < stop:
    m = tune[k % len(tune)]
    if m:
        warp = -0.06 * np.clip((t - (s("hush") - 1.2)) / 1.4, 0, 1)   # sags flat in the last bars
        n = tone(midi(m) * (1 + warp), 1.6, ((1, 1), (2.01, 0.35), (3.98, 0.12), (6.1, 0.05)), 0.002, 0.45, bend=warp)
        add(n, t, 1.0)
    k += 1; t += 0.42 * (1.5 if k % 8 == 0 else 1)
mus = np.zeros((N, 2))
def music(sig, t0, level_db):  # music goes to its own bus (ducked under the voice later)
    i = int(t0 * SR); sig = sig[: max(0, N - i)]
    if sig.ndim == 1: sig = np.stack([sig, np.roll(sig, 240)], 1)
    x = sig / (np.sqrt(np.mean(sig ** 2)) + 1e-9) * db(level_db); mus[i:i + len(x)] += x
# rebuild the music box into the music bus (the add() calls above wrote into mix: move them)
mb = mix.copy(); mix[:] = 0; mix += amb; mb -= mix
mbl = reverb(mb[:, 0], 2.0, 0.4); mbl *= np.clip((s("hush") + 0.3 - tt) / 0.3, 0, 1) * (0.6 + 0.4 * ramp(0, 6))  # starts softer; cut at the face
music(mbl, 0, -40)

# ---------------- dusk pad, the fourth snowman's drone, the run pulse ----------------
def pad(freqs, dur, a=2.0, r=2.0, cutoff=1400):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t + 0.7 * np.sin(2 * np.pi * 0.13 * t + i)) * 0.5 + np.sin(2 * np.pi * f * 1.004 * t) * 0.5 for i, f in enumerate(freqs))
    x = lp(x, cutoff); return x * np.minimum(np.clip(t / a, 0, 1), np.clip((dur - t) / r, 0, 1))
d0, d1 = s("run") - 0.3, s("gone")
dp = pad([midi(52), midi(55), midi(59), midi(62)], d1 - d0, 2.5, 0.05)
dp *= np.linspace(0.5, 1.6, len(dp)) ** 1.5  # builds hard across the run
music(dp, d0, -34)
dr0 = s("four") - 0.25
n = int((s("k1") - dr0) * SR); t_ = np.arange(n) / SR
drone = (np.sin(2 * np.pi * 41.2 * t_) + 0.6 * np.sin(2 * np.pi * 61.7 * t_ + 0.4 * np.sin(2 * np.pi * 0.3 * t_)) + 0.25 * lp(rng.standard_normal(n), 300)) * np.clip(t_ / 0.6, 0, 1)
music(drone, dr0, -33)
# run: low pulse that speeds up as the lights march toward him
t = s("run") + 0.1; per = 0.5
while t < s("gone") - 0.05:
    n = int(0.25 * SR); x = np.sin(2 * np.pi * 50 * np.arange(n) / SR) * np.exp(-np.arange(n) / SR / 0.06)
    add(x, t, db(-14)); t += per; per = max(0.26, per * 0.9)

# ---------------- night / inside / reveal / vote ----------------
music(pad([midi(40), midi(47), midi(52), midi(53)], s("count") - s("inside") + 1.2, 1.2, 0.4, 900), s("inside"), -40)
cr0 = s("walk") - 0.2   # dread creeps in as June walks to the door
n = int((s("reveal") - cr0) * SR); t_ = np.arange(n) / SR
creep = (np.sin(2 * np.pi * 36.7 * t_) + 0.5 * np.sin(2 * np.pi * 55.0 * t_ * (1 + 0.01 * t_)) + 0.3 * bp(rng.standard_normal(n), 60, 400)) * (t_ / t_[-1]) ** 1.5
music(creep, cr0, -31)
v0 = s("vote") + 0.3
t = v0
while t < s("black") - 0.1:
    n = int(0.3 * SR); x = np.sin(2 * np.pi * 46 * np.arange(n) / SR) * np.exp(-np.arange(n) / SR / 0.08)
    add(x, t, db(-17)); add(x, t + 0.3, db(-21)); t += 1.0
music(pad([midi(38), midi(45), midi(50), midi(51)], s("black") - s("reveal") + 0.1, 0.8, 0.05, 700), s("reveal") + 0.4, -36)

# ---------------- effects ----------------
def crunch(dur=0.16, lo=700, hi=5200):
    n = int(dur * SR); t_ = np.arange(n) / SR; g = bp(rng.standard_normal(n), lo, hi) * np.exp(-t_ / (dur / 3.5))
    grains = (rng.random(n) < 0.012) * rng.standard_normal(n) * 2.5; return (g + bp(grains, 1500, 7000)) / 2
def buzz(dur=0.5):
    n = int(dur * SR); t_ = np.arange(n) / SR; on = ((t_ % 0.25) < 0.17).astype(float)
    x = (np.sin(2 * np.pi * 172 * t_) + 0.5 * np.sign(np.sin(2 * np.pi * 86 * t_)) * 0.3) * on; return lp(x, 2200) * 0.7
def ding():
    return tone(midi(88), 0.9, ((1, 1), (2.4, 0.25)), 0.002, 0.25) + np.concatenate([np.zeros(int(0.11 * SR)), tone(midi(93), 0.8, ((1, 1), (2.4, 0.2)), 0.002, 0.3)])[: int(0.9 * SR)]
for cue, lvl in [("mom1", -15), ("mom2", -13), ("theotext", -12)]:
    add(buzz(), s(cue) - 0.02, db(lvl)); add(ding(), s(cue) + 0.05, db(lvl - 4), 0.1)
# her hand on the glass: a soft tap as she lifts the phone, and a tiny click as it locks again
for cue in ("mom1", "mom2"):
    n_ = int(0.05 * SR); t_ = np.arange(n_) / SR
    tap = bp(rng.standard_normal(n_), 1200, 6000) * np.exp(-t_ / 0.008) + 0.4 * np.sin(2 * np.pi * 320 * t_) * np.exp(-t_ / 0.01)
    add(tap, s(cue) + 0.22, db(-30), 0.2); add(tap, e(cue) + 0.1, db(-34), 0.2)
# footsteps: the same paths and speeds as story.ts, so every step lands on a real footfall
def path_len(p): return sum(np.hypot(p[i + 1][0] - p[i][0], p[i + 1][2] - p[i][2]) for i in range(len(p) - 1))
TO_SNOWMAN = [[-3.0, 0, 8.5], [-4.6, 0, 7.6]]
RUN = [[-3.6, 0, 6.8], [-1.4, 0, 2.0], [0.4, 0, -4.5], [1.6, 0, -10.2]]
JUNE_HOME = [[2.6, 0, 7.4], [4.4, 0, 4.4], [6.3, 0, 1.4], [6.95, 0.3, -1.0]]
w0 = s("n3") - 0.15                                   # he walks over to the snowman
for j, tt0 in enumerate(np.arange(w0 + 0.3 / 1.5, w0 + path_len(TO_SNOWMAN) / 1.5, 0.6 / 1.5)):
    add(crunch(), tt0, db(-22), 0.15 * (-1) ** j)
r0 = s("gone") - path_len(RUN) / 4.0                  # Theo, running, left of frame
for j, tt0 in enumerate(np.arange(max(s("run"), r0 + 0.3 / 4.0), s("gone") - 0.02, 0.85 / 4.0)):
    add(crunch(0.2, 500, 4500), tt0, db(-21), -0.25 + 0.12 * (-1) ** j)
jt0 = s("run") + 0.1; jsp = path_len(JUNE_HOME) / max(0.5, s("n5") + 0.45 - jt0)   # June, nearer the lens
for j, tt0 in enumerate(np.arange(jt0 + 0.3 / jsp, jt0 + path_len(JUNE_HOME) / jsp, 0.8 / jsp)):
    add(crunch(0.22, 450, 4800), tt0, db(-17), 0.2 + 0.12 * (-1) ** j)
# the coal: two gritty pushes
for c in ("coal1", "coal2"):
    a_, b_ = crunch(0.28, 300, 3000), crunch(0.12, 2000, 8000); a_[: len(b_)] += 0.5 * b_
    add(reverb(a_, 0.3, 0.1), s(c) - 0.03, db(-12))
# the snowman's head turning: a slow, low creak of packed snow
n = int(1.8 * SR); t_ = np.arange(n) / SR
creak = bp(rng.standard_normal(n), 120, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t_)) * np.sin(np.pi * t_ / 1.8)
add(creak, s("four") - 0.1, db(-22))
add(creak, s("headturn") + 0.1, db(-18))
# streetlights: a relay clunk + hum each, far ones quieter, the last one over Theo loudest
LAMPZ = sorted([z for z in [0, 22, 44, 66, 88]] + [z for z in [-11, 11, 33, 55, 77, 99]], reverse=True)
l0, l1 = s("run") + 0.25, s("gone") - 0.45
for k, z in enumerate(LAMPZ):
    tl_ = l0 + (l1 - l0) * k / (len(LAMPZ) - 1); n = int(1.2 * SR); t_ = np.arange(n) / SR
    cl = np.sin(2 * np.pi * 70 * t_) * np.exp(-t_ / 0.06) + lp(rng.standard_normal(n), 900) * np.exp(-t_ / 0.015)
    hum = (np.sin(2 * np.pi * 120 * t_) + 0.3 * np.sin(2 * np.pi * 240 * t_)) * np.clip(t_ / 0.2, 0, 1) * np.clip((1.2 - t_) / 0.6, 0, 1) * 0.12
    near = 1 - (z + 11) / 120
    add(cl + hum, tl_, db(-30 + 18 * near ** 2))
# his phone buzzing in the snow: muffled by the snow, but close, and it will not stop
for j in range(5): add(lp(buzz(0.5), 1100), s("buzz1") + 0.78 * j, db(-21 + 1.0 * j), 0.15)
# inside: clock + fridge hum (room tone), knocks, the handle, June's steps on wood
tick = lambda f0: bp(rng.standard_normal(int(0.03 * SR)), f0, f0 * 3) * env(int(0.03 * SR), 0.0005, 0.006)
for j, tc in enumerate(np.arange(s("inside") + 0.2, s("reveal"), 1.0)): add(tick(2200 if j % 2 else 1600), tc, db(-26), 0.4)
n = int((s("reveal") - s("inside")) * SR); t_ = np.arange(n) / SR
add((np.sin(2 * np.pi * 60 * t_) + 0.4 * np.sin(2 * np.pi * 120 * t_) + 0.2 * bp(rng.standard_normal(n), 80, 300)) * np.clip(t_ / 0.2, 0, 1), s("inside"), db(-44))
def knock():
    n = int(0.5 * SR); t_ = np.arange(n) / SR
    body = (np.sin(2 * np.pi * 88 * t_) * 1.0 + np.sin(2 * np.pi * 176 * t_) * 0.45 + np.sin(2 * np.pi * 263 * t_) * 0.2) * np.exp(-t_ / 0.07)
    click = lp(rng.standard_normal(n), 2200) * np.exp(-t_ / 0.006) * 0.7
    return reverb(body + click, 0.9, 0.3)
for kk in ("k1", "k2", "k3"): add(knock(), s(kk), db(-6), 0.05)
n = int((e("rattle") - s("rattle")) * SR); t_ = np.arange(n) / SR
rat = bp(rng.standard_normal(n), 1800, 7000) * (np.abs(np.sin(2 * np.pi * 9 * t_)) ** 6) + 0.6 * np.sin(2 * np.pi * 410 * t_) * (np.abs(np.sin(2 * np.pi * 9 * t_)) ** 8)
add(rat, s("rattle"), db(-15))
JW = [[-0.75, 0, 3.15], [-0.2, 0, 1.6], [0.05, 0, 0.75]]
for j, tc in enumerate(np.arange(s("walk") + 0.15 + 0.2, s("walk") + 0.15 + path_len(JW) / 1.35, 0.5 / 1.35)):
    n = int(0.12 * SR); t_ = np.arange(n) / SR
    add(reverb((np.sin(2 * np.pi * 95 * t_) + 0.3 * lp(rng.standard_normal(n), 600)) * np.exp(-t_ / 0.03), 0.5, 0.2), tc, db(-24), 0.1 * (-1) ** j)
# THE REVEAL: a deep low impact, then the wind
n = int(4.0 * SR); t_ = np.arange(n) / SR
imp = np.sin(2 * np.pi * np.cumsum(55 * np.exp(-t_ / 0.5) + 28) / SR) * np.exp(-t_ / 1.1) + 0.5 * lp(rng.standard_normal(n), 400) * np.exp(-t_ / 0.25)
add(reverb(imp, 1.8, 0.3), s("reveal") - 0.02, db(-12))   # the reveal hit, under the line that follows it
# cut to black: a sharp sting, then nothing
n = int(2.5 * SR); t_ = np.arange(n) / SR
sting = np.sin(2 * np.pi * 38 * t_) * np.exp(-t_ / 0.5) + 0.5 * tone(midi(70), 2.5, ((1, 1), (2.76, 0.4), (5.4, 0.2)), 0.001, 0.9) + 0.4 * bp(rng.standard_normal(n), 2000, 9000) * np.exp(-t_ / 0.05)
add(reverb(sting, 2.2, 0.3), s("black"), db(-9))
mix[int(s("black") * SR) - 50: int(s("black") * SR)] *= np.linspace(1, 0, 50)[:, None]  # everything before the sting stops on the cut
pre = mix[: int(s("black") * SR)].copy(); mix[: int(s("black") * SR)] = pre

# ---------------- duck the music under the voice, master, write ----------------
venv = np.zeros(N)
for x in T["events"]:                                   # whole spoken lines, not single words
    if not x.get("text"): continue
    a, b = int(x["s"] * SR), int(x["e"] * SR); venv[max(0, a):min(N, b)] = 1
venv = np.convolve(venv, np.ones(int(0.22 * SR)) / int(0.22 * SR), "same")   # 0.22 s in and out
venv = np.clip(venv * 1.25, 0, 1)                       # full depth across the line, soft at the edges
mus *= (1 - (1 - db(-13)) * venv)[:, None]              # music well under every word
mix *= (1 - (1 - db(-11)) * venv)[:, None]               # effects duck too: nothing sits on a line
mus[int(s("black") * SR):] = 0
mix += mus
mix[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
pk = np.abs(mix).max()
if pk > 0.95: mix *= 0.95 / pk
out.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out), "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype("<i2").tobytes())
for name, a, b in [("hook", 0, s("mom1")), ("talk", s("mom1"), s("coal1")), ("coal", s("coal1"), s("hush")), ("hush", s("hush"), s("mom2")),
                   ("warn", s("mom2"), s("run")), ("run", s("run"), s("gone")), ("gone", s("gone"), s("inside")),
                   ("inside", s("inside"), s("k1")), ("knock", s("k1"), s("walk")), ("reveal", s("reveal"), s("vote")), ("vote", s("vote"), s("black"))]:
    print(f"{name:>7}: {rms_db(mix[int(a * SR):int(b * SR)]):6.1f} dBFS RMS")
print(f"bed: {END:.2f} s, peak {20 * np.log10(np.abs(mix).max() + 1e-9):.1f} dBFS -> {out}")
