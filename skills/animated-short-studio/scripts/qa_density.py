#!/usr/bin/env python3
"""Flag EMPTY-LOOKING shots: big flat areas, almost no detail. The upstream look can degrade into a plain world with
one wall and a car; this finds those frames by number.
Usage: qa_density.py render.mp4 [--shots shots.json] [--exempt id,id] [--fps 1] [--min-edge 0.035] [--min-busy 0.30]
Metrics per sampled frame (270x480 grey): edge = share of pixels with a strong gradient; busy = share of 16x16 blocks
with luminance spread above a threshold. A frame is EMPTY when both are low. Mist, black-out and 2D UI shots are
legitimately sparse: list those shot ids in --exempt and say why in the report. Needs ffmpeg + numpy only."""
import argparse, json, subprocess, sys
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--shots"); ap.add_argument("--exempt", default="")
ap.add_argument("--fps", type=float, default=1.0); ap.add_argument("--min-edge", type=float, default=0.035); ap.add_argument("--min-busy", type=float, default=0.30)
a = ap.parse_args(); W, H = 270, 480
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-vf", f"fps={a.fps},scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
shots = json.load(open(a.shots))["shots"] if a.shots else []
ex = set(filter(None, a.exempt.split(",")))
def shot_of(t):
    for s in shots:
        if s["a"] <= t < s["b"]: return s["id"]
    return "-"
rows = []
for i, f in enumerate(F):
    gx = np.abs(np.diff(f, axis=1))[:-1]; gy = np.abs(np.diff(f, axis=0))[:, :-1]
    edge = float((np.hypot(gx, gy) > 14).mean())
    b = f[: H // 16 * 16, : W // 16 * 16].reshape(H // 16, 16, W // 16, 16).std(axis=(1, 3))
    busy = float((b > 6).mean()); t = i / a.fps
    rows.append((t, shot_of(t), edge, busy))
bad = [r for r in rows if r[2] < a.min_edge and r[3] < a.min_busy and r[1] not in ex]
by = {}
for t, sid, e, b in bad: by.setdefault(sid, []).append(t)
print(f"frames sampled {len(rows)} @ {a.fps} fps; median edge {np.median([r[2] for r in rows]):.3f}, median busy {np.median([r[3] for r in rows]):.2f}")
for sid, ts in by.items(): print(f"EMPTY  shot {sid}: {len(ts)} sampled frame(s) low on detail, first at {ts[0]:.1f}s -> add set dressing, props, clothing/pattern, depth layers (see REALISM_STANDARDS.md)")
print(f"{len(by)} shot(s) flagged"); sys.exit(1 if by else 0)
