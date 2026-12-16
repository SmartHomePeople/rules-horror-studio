# Frame-level video QA for a rendered short. Reads EVERY frame.
#
# Extends the upstream short_qa.py (black/white/frozen/pop + loudness + sheets) with the measurements the
# upstream tool did not have: sub-pixel camera tracking by phase correlation, motion classification, flicker,
# one-frame anomaly detection, shadow crush / highlight clipping, and per-shot colour drift.
#
# Usage:
#   python qa_video.py <video> <outdir> [--shots shots.json] [--sheets] [--width 180]
#
# shots.json (optional, same shape the upstream tool used, all keys optional):
#   {"shots":[{"id":"hook","a":0,"b":130}, ...], "xfade":[[a,b]], "planned":[[a,b]], "flash":[a,b]}
#   Frames inside xfade/planned/flash and the first frame of each shot are expected to change hard, so they are
#   excluded from cut and pop reporting.
#
# Exit code is 0 always: this tool reports, the reviewer judges.
import json, os, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from measure import (probe, frames, image_stats, camera_track, classify_motion, detect_cuts,
                     flicker, one_frame_anomalies, frozen_runs, fmt_t)

args = [a for a in sys.argv[1:]]
if len(args) < 2:
    raise SystemExit(__doc__ or "usage: qa_video.py <video> <outdir> [--shots s.json] [--sheets]")
vid, out = args[0], args[1]
shots_path = args[args.index("--shots") + 1] if "--shots" in args else None
want_sheets = "--sheets" in args
W = int(args[args.index("--width") + 1]) if "--width" in args else 180

os.makedirs(out, exist_ok=True)
meta = json.load(open(shots_path)) if shots_path and os.path.exists(shots_path) else {}
shots = meta.get("shots", [])

sp = probe(vid)
fps, H = sp["fps"], round(W * 16 / 9)
if sp["w"] and sp["h"]:
    H = round(W * sp["h"] / sp["w"])

R = [f"VIDEO {os.path.basename(vid)}",
     f"SPECS {sp['w']}x{sp['h']} @ {fps:.3f} fps, {sp['dur']:.2f} s, {sp['nb_frames']} frames declared",
     f"AUDIO " + (", ".join(f"{a['codec']} {a['sr']} Hz {a['ch']}ch" for a in sp["audio"]) or "NONE")]

rgb = frames(vid, W, H)
n = len(rgb)
gray = (rgb.astype(np.float32) @ np.array([0.299, 0.587, 0.114], np.float32)).astype(np.uint8)
R.append(f"DECODED {n} frames at {W}x{H} ({n / max(fps, 1e-9):.2f} s of frames)")

# frames the shot plan says are allowed to jump
planned = set()
for a, b in meta.get("xfade", []) + meta.get("planned", []) + ([meta["flash"]] if "flash" in meta else []):
    planned.update(range(a - 1, b + 2))
for s in shots:
    planned.update((s.get("a", 0) - 1, s.get("a", 0)))

# ---------------------------------------------------------------- structure
cuts, fast, dmean = detect_cuts(gray)
cut_idx = [i for i in np.flatnonzero(cuts) if i not in planned]
fast_runs, s0 = [], None
for i, v in enumerate(fast):
    if v: s0 = i if s0 is None else s0
    elif s0 is not None: fast_runs.append((s0, i)); s0 = None
if s0 is not None: fast_runs.append((s0, len(fast)))
R.append(f"\n== STRUCTURE ==")
R.append(f"HARD CUTS (unplanned) {len(cut_idx)}" + (": " + ", ".join(f"{fmt_t(i + 1, fps)}(f{i + 1})" for i in cut_idx[:40]) if cut_idx else ""))
R.append(f"FAST/TRANSITION RUNS (decorrelated >2 f -- crossfade, flash or whip, NOT cuts) {len(fast_runs)}" +
         ("".join(f"\n  {fmt_t(a, fps)}-{fmt_t(b, fps)} ({b - a} f)" for a, b in fast_runs[:20]) if fast_runs else ""))
if shots:
    R.append(f"SHOTS declared {len(shots)}; mean length {np.mean([s['b'] - s['a'] for s in shots]) / fps:.2f} s; "
             f"shortest {min(s['b'] - s['a'] for s in shots) / fps:.2f} s, longest {max(s['b'] - s['a'] for s in shots) / fps:.2f} s")

fr = frozen_runs(gray)
R.append(f"FROZEN RUNS (>=12 f with no change) {len(fr)}" +
         ("".join(f"\n  {fmt_t(a, fps)} for {(b - a) / fps:.2f} s (f{a}-{b})" for a, b in fr) if fr else ""))

ofa = one_frame_anomalies(gray)
R.append(f"ONE-FRAME ANOMALIES {len(ofa)}" +
         ("".join(f"\n  {fmt_t(i, fps)} (f{i}) delta prev {a:.1f} next {b:.1f}, neighbours agree {c:.1f}" for i, a, b, c in ofa[:40]) if ofa else ""))

# ---------------------------------------------------------------- image quality
st = image_stats(rgb)
R.append(f"\n== IMAGE ==")
R.append(f"LUMA mean {st['mean'].mean():.3f} (min {st['mean'].min():.3f} @{fmt_t(int(st['mean'].argmin()), fps)}, "
         f"max {st['mean'].max():.3f} @{fmt_t(int(st['mean'].argmax()), fps)})")
R.append(f"CONTRAST (std) mean {st['std'].mean():.3f}; p2 {st['p2'].mean():.3f}; p98 {st['p98'].mean():.3f}")
R.append(f"SATURATION mean {st['sat'].mean():.3f} (min {st['sat'].min():.3f}, max {st['sat'].max():.3f})")
black = [i for i in np.flatnonzero(st["mean"] < 0.02) if i not in planned]
white = [i for i in np.flatnonzero(st["mean"] > 0.97) if i not in planned]
R.append(f"NEAR-BLACK frames {len(black)}" + (f" first {fmt_t(black[0], fps)}" if black else ""))
R.append(f"BLOWN frames {len(white)}" + (f" first {fmt_t(white[0], fps)}" if white else ""))
crush = np.flatnonzero(st["crush"] > 0.25)
clip = np.flatnonzero(st["clip"] > 0.12)
R.append(f"SHADOW CRUSH (>25% of frame under 2% luma) {len(crush)} frames" + (f", first {fmt_t(int(crush[0]), fps)}" if len(crush) else ""))
R.append(f"HIGHLIGHT CLIP (>12% of frame over 98% luma) {len(clip)} frames" + (f", first {fmt_t(int(clip[0]), fps)}" if len(clip) else ""))

fl = flicker(st["mean"])
hot = [i for i in np.flatnonzero(fl > 0.004) if i not in planned]
R.append(f"LUMA FLICKER (sign-reversing frame to frame) {len(hot)} frames" +
         ("".join(f"\n  {fmt_t(i, fps)} (f{i}) amplitude {fl[i]:.4f}" for i in hot[:25]) if hot else ""))

# ---------------------------------------------------------------- camera
R.append(f"\n== CAMERA ==")
trk = camera_track(gray)
lab = classify_motion(trk["mag"], cuts, fast)
tot = len(lab)
counts = {k: int((lab == k).sum()) for k in ("still", "drift", "glide", "snap", "fast", "cut")}
R.append("MOTION MIX " + ", ".join(f"{k} {v} ({100 * v / max(tot,1):.0f}%)" for k, v in counts.items()))
R.append(f"  measured at {W} px wide; 1 px here = {sp['w'] / W:.1f} px at output")
moving = counts["drift"] + counts["glide"] + counts["snap"] + counts["fast"]
R.append(f"  camera is moving in {100 * moving / max(tot,1):.0f}% of frame gaps")
R.append(f"  NOTE: a mean-difference metric reports most of 'drift' as still. Trust this split, not that one.")
mg = trk["mag"]
R.append(f"SPEED median {np.median(mg):.3f} px/f, p90 {np.percentile(mg, 90):.3f}, max {mg.max():.2f} "
         f"@{fmt_t(int(mg.argmax()) + 1, fps)}")
R.append(f"  of which PAN median {np.median(trk['pan']):.3f} px/f, ZOOM median {np.median(trk['zmag']):.3f} px/f at the frame edge")
R.append(f"  zoom-only frames (pan < 0.08 but zoom >= 0.08): {int(((trk['pan'] < 0.08) & (trk['zmag'] >= 0.08)).sum())}"
         f" -- these are push-ins a translation-only metric would call 'still'")
# static holds: runs of 'still' long enough to read as a freeze
runs, s0 = [], None
for i, l in enumerate(lab):
    if l == "still":
        s0 = i if s0 is None else s0
    elif s0 is not None:
        if i - s0 >= 8: runs.append((s0, i))
        s0 = None
if s0 is not None and len(lab) - s0 >= 8: runs.append((s0, len(lab)))
R.append(f"STATIC HOLDS (>=8 f with a dead camera) {len(runs)}" +
         ("".join(f"\n  {fmt_t(a, fps)} for {(b - a) / fps:.2f} s" for a, b in runs[:25]) if runs else ""))
jumps = [i for i in np.flatnonzero(mg > 12) if i not in planned and not cuts[i]]
R.append(f"CAMERA JUMPS (>12 px/f, no cut) {len(jumps)}" +
         ("".join(f"\n  {fmt_t(i + 1, fps)} {mg[i]:.1f} px/f" for i in jumps[:20]) if jumps else ""))

# ---------------------------------------------------------------- per shot
if shots:
    R.append(f"\n== PER SHOT ==")
    for s in shots:
        a, b = max(0, s.get("a", 0)), min(n - 1, s.get("b", n - 1))
        if b <= a: continue
        seg = slice(a, b)
        mseg = trk["mag"][a:max(a + 1, b - 1)]
        held = (mseg < 0.08).mean() if len(mseg) else 1.0
        R.append(f"  {str(s.get('id', '?')):<10} {fmt_t(a, fps)}-{fmt_t(b, fps)} {(b - a) / fps:5.2f}s "
                 f"luma {st['mean'][seg].mean():.3f} sat {st['sat'][seg].mean():.3f} "
                 f"cam {np.median(mseg) if len(mseg) else 0:.2f} px/f  still {100 * held:.0f}%"
                 + ("  <-- DEAD CAMERA" if held > 0.6 and (b - a) / fps > 1.2 else ""))

# ---------------------------------------------------------------- contact sheets
if want_sheets:
    from PIL import Image, ImageDraw
    per, cols, th = 60, 10, 150
    sheets = 0
    every = max(1, round(fps * 2 / per * per / per))  # one sheet per 2 s of video => every frame at 30 fps
    idx = list(range(0, n, 1))
    for k in range(0, len(idx), per):
        grp = idx[k:k + per]
        tw = round(th * W / H)
        rows = (len(grp) + cols - 1) // cols
        sh = Image.new("RGB", (cols * tw, rows * (th + 12)), "white")
        d = ImageDraw.Draw(sh)
        for j, f in enumerate(grp):
            im = Image.fromarray(rgb[f]).resize((tw, th), Image.LANCZOS)
            x, y = (j % cols) * tw, (j // cols) * (th + 12)
            sh.paste(im, (x, y))
            d.text((x + 2, y + th), f"{f} {fmt_t(f, fps)}", fill="black")
        p = os.path.join(out, f"sheet_{sheets:03d}.jpg")
        sh.save(p, quality=84)
        sheets += 1
    R.append(f"\nCONTACT SHEETS {sheets} written to {out}/sheet_*.jpg ({per} frames each, frame + timestamp burned in)")

txt = "\n".join(R)
open(os.path.join(out, "video_qa.txt"), "w").write(txt + "\n")
json.dump({"specs": sp, "motion_mix": counts, "one_frame_anomalies": [i for i, *_ in ofa],
           "frozen_runs": fr, "unplanned_cuts": [int(i) for i in cut_idx],
           "luma_mean": float(st["mean"].mean()), "sat_mean": float(st["sat"].mean()),
           "cam_median_px_per_f": float(np.median(mg)), "moving_pct": 100 * moving / max(tot, 1)},
          open(os.path.join(out, "video_qa.json"), "w"), indent=1)
print(txt)
print(f"\n-> {out}/video_qa.txt and video_qa.json")
