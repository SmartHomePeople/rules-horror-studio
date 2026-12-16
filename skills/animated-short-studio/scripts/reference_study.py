# Turn a folder of reference videos into a measurable style guide.
#
# This is the reference-analysis method from the tutorial, made executable: read every frame at native rate,
# build contact sheets, track the camera by phase correlation, flag cuts, and measure brightness, contrast,
# saturation, palette and ink coverage. The output is numbers, because you cannot reproduce an opinion but you
# can reproduce a number.
#
# Two warnings that are part of the method, not footnotes:
#   1. A measurement can be wrong. The tutorial's own tool reported "still 80% of the time" when the camera was
#      drifting in 65% of frames, because it only looked at frame difference. Cross-check every headline number
#      against a second metric and against the actual frames.
#   2. A measurement can overturn the style bible. When the agents measured 38 heads they found the reference
#      heads were ROUNDER than the bible claimed. The numbers win; update the bible.
#
# Reference footage belongs to whoever made it. Measure it, write down numbers, and never publish, commit or
# redistribute the frames themselves.
#
# Usage:
#   python reference_study.py <out_dir> <video> [<video> ...] [--width 240] [--sheets] [--every 1]
import json, os, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from measure import probe, frames, image_stats, camera_track, classify_motion, detect_cuts, fmt_t

args = sys.argv[1:]
if len(args) < 2:
    raise SystemExit("usage: reference_study.py <out_dir> <video> [...] [--width 240] [--sheets]")
out = args[0]
vids = [a for a in args[1:] if not a.startswith("--") and os.path.exists(a)]
W = int(args[args.index("--width") + 1]) if "--width" in args else 240
want_sheets = "--sheets" in args
os.makedirs(out, exist_ok=True)

def ink_coverage(gray):
    """Fraction of pixels that sit on a dark, high-gradient edge -- a proxy for drawn ink line coverage."""
    g = gray.astype(np.float32) / 255
    gx = np.abs(np.diff(g, axis=2, prepend=g[:, :, :1]))
    gy = np.abs(np.diff(g, axis=1, prepend=g[:, :1, :]))
    grad = np.hypot(gx, gy)
    return ((grad > 0.18) & (g < 0.28)).mean(axis=(1, 2))

def palette(rgb, k=6):
    """Coarse hue histogram of the saturated pixels: the style's actual colour families."""
    f = rgb.reshape(-1, 3).astype(np.float32) / 255
    mx, mn = f.max(1), f.min(1)
    sat = np.where(mx > 0.08, (mx - mn) / np.maximum(mx, 1e-6), 0)
    sel = f[sat > 0.25]
    if len(sel) < 50: return []
    r, g, b = sel[:, 0], sel[:, 1], sel[:, 2]
    mxv, mnv = sel.max(1), sel.min(1)
    d = np.maximum(mxv - mnv, 1e-6)
    h = np.where(mxv == r, ((g - b) / d) % 6, np.where(mxv == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    hist, edges = np.histogram(h, bins=12, range=(0, 360))
    top = np.argsort(hist)[::-1][:k]
    return [(f"{edges[i]:.0f}-{edges[i+1]:.0f}deg", round(100 * hist[i] / hist.sum(), 1)) for i in sorted(top)]

ALL = {}
for vp in vids:
    name = os.path.splitext(os.path.basename(vp))[0]
    sp = probe(vp)
    H = round(W * sp["h"] / sp["w"]) if sp["w"] else round(W * 16 / 9)
    rgb = frames(vp, W, H)
    n = len(rgb)
    gray = (rgb.astype(np.float32) @ np.array([0.299, 0.587, 0.114], np.float32)).astype(np.uint8)
    st = image_stats(rgb)
    cuts, fast, _ = detect_cuts(gray)
    trk = camera_track(gray)
    lab = classify_motion(trk["mag"], cuts, fast)
    tot = max(len(lab), 1)
    mix = {k: round(100 * float((lab == k).sum()) / tot, 1) for k in ("still", "drift", "glide", "snap", "fast", "cut")}
    ci = np.flatnonzero(cuts)
    shot_len = np.diff(np.concatenate(([0], ci, [n]))) / max(sp["fps"], 1e-9)
    ink = ink_coverage(gray)

    rec = {
        "file": os.path.basename(vp),
        "duration_s": round(sp["dur"], 2), "fps": round(sp["fps"], 3), "frames": n,
        "resolution": f"{sp['w']}x{sp['h']}", "aspect": round(sp["w"] / sp["h"], 4) if sp["h"] else None,
        "cuts": int(cuts.sum()),
        "cuts_per_min": round(60 * int(cuts.sum()) / max(sp["dur"], 1e-9), 2),
        "shot_len_s": {"median": round(float(np.median(shot_len)), 2),
                       "min": round(float(shot_len.min()), 2), "max": round(float(shot_len.max()), 2)},
        "motion_pct": mix,
        "moving_pct": round(100 - mix["still"], 1),
        "cam_px_per_f": {"median": round(float(np.median(trk["mag"])), 3),
                         "p90": round(float(np.percentile(trk["mag"], 90)), 3),
                         "max": round(float(trk["mag"].max()), 2)},
        "pan_vs_zoom": {"pan_median": round(float(np.median(trk["pan"])), 3),
                        "zoom_median_px_edge": round(float(np.median(trk["zmag"])), 3),
                        "zoom_only_frames": int(((trk["pan"] < 0.08) & (trk["zmag"] >= 0.08)).sum())},
        "luma": {"mean": round(float(st["mean"].mean()), 3), "p2": round(float(st["p2"].mean()), 3),
                 "p98": round(float(st["p98"].mean()), 3), "contrast_std": round(float(st["std"].mean()), 3)},
        "saturation_mean": round(float(st["sat"].mean()), 3),
        "shadow_crush_pct": round(100 * float((st["crush"] > 0.25).mean()), 2),
        "highlight_clip_pct": round(100 * float((st["clip"] > 0.12).mean()), 2),
        "ink_coverage_mean": round(float(ink.mean()), 4),
        "palette_top": palette(rgb[::max(1, n // 40)]),
    }
    ALL[name] = rec
    print(f"{name}: {rec['duration_s']}s, {rec['cuts']} cuts (median shot {rec['shot_len_s']['median']}s), "
          f"moving {rec['moving_pct']}%, luma {rec['luma']['mean']}, sat {rec['saturation_mean']}, "
          f"ink {rec['ink_coverage_mean']}")

    if want_sheets:
        from PIL import Image, ImageDraw
        per, cols, th = 60, 10, 140
        tw = round(th * W / H)
        for k in range(0, n, per):
            grp = list(range(k, min(k + per, n)))
            rows = (len(grp) + cols - 1) // cols
            sh = Image.new("RGB", (cols * tw, rows * (th + 12)), "white")
            d = ImageDraw.Draw(sh)
            for j, f in enumerate(grp):
                sh.paste(Image.fromarray(rgb[f]).resize((tw, th), Image.LANCZOS),
                         ((j % cols) * tw, (j // cols) * (th + 12)))
                d.text(((j % cols) * tw + 2, (j // cols) * (th + 12) + th), f"{f} {fmt_t(f, sp['fps'])}", fill="black")
            sh.save(os.path.join(out, f"{name}_sheet{k // per:03d}.jpg"), quality=84)

# ---------------------------------------------------------------- the rulebook
if ALL:
    def med(path):
        vals = []
        for r in ALL.values():
            v = r
            for p in path: v = v[p]
            if v is not None: vals.append(v)
        return round(float(np.median(vals)), 3) if vals else None

    rule = {
        "n_references": len(ALL),
        "shot_len_s_median": med(["shot_len_s", "median"]),
        "cuts_per_min_median": med(["cuts_per_min"]),
        "moving_pct_median": med(["moving_pct"]),
        "cam_px_per_f_median": med(["cam_px_per_f", "median"]),
        "zoom_only_frames_median": med(["pan_vs_zoom", "zoom_only_frames"]),
        "luma_mean_median": med(["luma", "mean"]),
        "luma_p2_median": med(["luma", "p2"]),
        "contrast_std_median": med(["luma", "contrast_std"]),
        "saturation_median": med(["saturation_mean"]),
        "ink_coverage_median": med(["ink_coverage_mean"]),
        "_measured_at_width": W,
        "_caution": "Cross-check against the frames. A single metric that disagrees with your eyes is the metric's fault until proven otherwise.",
    }
    json.dump({"per_video": ALL, "rulebook": rule}, open(os.path.join(out, "reference_study.json"), "w"), indent=1)
    print("\n== RULEBOOK (medians across the set) ==")
    for k, v in rule.items():
        if not k.startswith("_"): print(f"  {k:<28} {v}")
    print(f"\n-> {out}/reference_study.json")
