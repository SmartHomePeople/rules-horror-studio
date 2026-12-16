# Shared measurement primitives for the animated-short-studio QA scripts.
# Dependencies on purpose: ffmpeg/ffprobe on PATH, numpy, Pillow. No OpenCV, no scipy -- phase correlation is
# done on numpy's FFT so this runs in a bare container.
import json, subprocess, sys
import numpy as np

FFMPEG = "ffmpeg"
FFPROBE = "ffprobe"


def run(*a):
    return subprocess.run(a, capture_output=True, text=True)


def probe(path):
    """Container/stream facts: size, fps, frame count, duration, audio streams."""
    p = run(FFPROBE, "-v", "error", "-show_entries",
            "stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration",
            "-of", "json", path)
    if p.returncode != 0:
        raise SystemExit(f"ffprobe failed on {path}: {p.stderr.strip()[:400]}")
    d = json.loads(p.stdout)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    au = [s for s in d["streams"] if s["codec_type"] == "audio"]
    num, den = (v["r_frame_rate"].split("/") + ["1"])[:2] if v else ("0", "1")
    fps = float(num) / float(den or 1) if float(den or 1) else 0.0
    return {"w": v and int(v["width"]), "h": v and int(v["height"]), "fps": fps,
            "nb_frames": v and v.get("nb_frames"), "dur": float(d["format"]["duration"]),
            "audio": [{"codec": s["codec_name"], "sr": int(s["sample_rate"]), "ch": int(s["channels"])} for s in au]}


def frames(path, w, h, gray=False):
    """Decode EVERY frame at w x h. Returns uint8 (n,h,w,3) or (n,h,w).

    Every frame, not a sample: the whole point of the reference method is that micro-movement and one-frame
    defects only exist between the frames a sampler would skip.
    """
    pix = "gray" if gray else "rgb24"
    p = subprocess.run([FFMPEG, "-v", "error", "-i", path, "-vf", f"scale={w}:{h}:flags=area",
                        "-f", "rawvideo", "-pix_fmt", pix, "-"], capture_output=True)
    if p.returncode != 0:
        raise SystemExit(f"ffmpeg decode failed on {path}: {p.stderr.decode()[:400]}")
    buf = np.frombuffer(p.stdout, np.uint8)
    return buf.reshape(-1, h, w) if gray else buf.reshape(-1, h, w, 3)


def audio(path, sr=48000):
    """Decode the first audio stream to mono float32 at sr. Returns (samples, sr) or (None, sr)."""
    p = subprocess.run([FFMPEG, "-v", "error", "-i", path, "-map", "0:a:0", "-ac", "1", "-ar", str(sr),
                        "-f", "f32le", "-"], capture_output=True)
    if p.returncode != 0 or not p.stdout:
        return None, sr
    return np.frombuffer(p.stdout, np.float32).astype(np.float64), sr


# ---------------------------------------------------------------- camera motion

def _han(n):
    return np.hanning(n + 2)[1:-1]


def phase_shift(a, b):
    """Sub-pixel translation from frame a to frame b by phase correlation.

    Returns (dx, dy, peak). peak near 1 means a confident single translation; a low peak means the two frames
    are not related by a shift (a cut, or motion that is not a camera move).

    Why phase correlation and not mean-abs-diff: the tutorial's own tooling reported "the camera is still in
    80% of frames" and was wrong -- the camera was drifting in 65% of them. A difference threshold cannot see
    a slow push-in; a correlation peak locates it to a fraction of a pixel.
    """
    h, w = a.shape
    win = np.outer(_han(h), _han(w))
    A = np.fft.rfft2(a.astype(np.float64) * win)
    B = np.fft.rfft2(b.astype(np.float64) * win)
    R = A * np.conj(B)
    m = np.abs(R)
    R = np.where(m < 1e-12, 0, R / np.maximum(m, 1e-12))
    c = np.fft.irfft2(R, s=(h, w))
    idx = int(np.argmax(c))
    py, px = divmod(idx, w)
    peak = float(c[py, px] / (np.abs(c).max() + 1e-12))

    def sub(arr, i, n):  # parabolic refinement against the two neighbouring bins
        a0, b0, c0 = arr[(i - 1) % n], arr[i], arr[(i + 1) % n]
        d = a0 - 2 * b0 + c0
        return 0.0 if abs(d) < 1e-12 else np.clip(0.5 * (a0 - c0) / d, -1, 1)

    dy = py + sub(c[:, px], py, h)
    dx = px + sub(c[py, :], px, w)
    if dy > h / 2: dy -= h
    if dx > w / 2: dx -= w
    return float(dx), float(dy), peak


def camera_track(gray):
    """Per-frame camera translation AND zoom for a whole clip. Returns dict of arrays length n-1.

    Translation alone is not enough. A push-in or a field-of-view change moves every pixel radially outward
    while the image centre stays put, so phase correlation on the whole frame returns ~0 and the shot is
    scored 'still' when in fact the camera is alive. That is the precise failure the reference tutorial hit:
    its tool said the camera was still in 80% of frames; the camera was actually drifting in 65% of them.

    So zoom is measured separately: correlate the left and right halves independently. If the left half moves
    left while the right half moves right, the image is expanding. The difference between them, divided by the
    distance between the half-centres, is the per-frame scale change.
    """
    n = len(gray)
    h, w = gray[0].shape
    dx = np.zeros(n - 1); dy = np.zeros(n - 1); pk = np.zeros(n - 1); dz = np.zeros(n - 1)
    half = w // 2
    for i in range(n - 1):
        dx[i], dy[i], pk[i] = phase_shift(gray[i], gray[i + 1])
        lx, _, lp = phase_shift(gray[i][:, :half], gray[i + 1][:, :half])
        rx, _, rp = phase_shift(gray[i][:, half:], gray[i + 1][:, half:])
        if lp > 0.02 and rp > 0.02:
            dz[i] = (rx - lx) / max(half, 1)  # fractional scale change per frame
    # the radial speed a zoom imparts at the frame edge, in px, so it is comparable with translation
    zmag = np.abs(dz) * (w / 2)
    return {"dx": dx, "dy": dy, "pan": np.hypot(dx, dy), "zoom": dz, "zmag": zmag,
            "mag": np.hypot(dx, dy) + zmag, "peak": pk}


def classify_motion(mag, cut, fast=None, still=0.08, drift=0.6, glide=3.0):
    """Label each inter-frame gap. mag is pan + zoom in px at the analysis width.

    still  : below the sub-pixel noise floor -- a true freeze
    drift  : the slow push-in that reads as 'alive' and that difference metrics miss
    glide  : a deliberate camera move
    snap   : a fast move; above this it is either a whip or an error
    fast   : decorrelated for several frames -- a transition or a whip pan
    cut    : a single-frame discontinuity
    """
    lab = np.empty(len(mag), dtype=object)
    fast = np.zeros(len(mag), bool) if fast is None else fast
    for i, m in enumerate(mag):
        if cut[i]: lab[i] = "cut"
        elif fast[i]: lab[i] = "fast"
        elif m < still: lab[i] = "still"
        elif m < drift: lab[i] = "drift"
        elif m < glide: lab[i] = "glide"
        else: lab[i] = "snap"
    return lab


def detect_cuts(gray, z=4.0, floor=12.0, maxrun=2):
    """Hard cuts: frames whose absolute difference spikes far above the local median.

    A cut is a single boundary. A run of consecutive spiking frames is NOT a run of cuts -- it is a crossfade,
    a flash, or motion fast enough to decorrelate. Runs longer than maxrun are reported separately so they are
    not counted as a dozen phantom cuts.
    """
    d = np.abs(np.diff(gray.astype(np.int16), axis=0)).mean(axis=(1, 2))
    if len(d) < 5:
        return np.zeros(len(d), bool), np.zeros(len(d), bool), d
    med = np.median(d)
    mad = np.median(np.abs(d - med)) + 1e-6
    hot = d > max(floor, med + z * 1.4826 * mad)
    cuts = np.zeros(len(d), bool)
    fast = np.zeros(len(d), bool)
    i = 0
    while i < len(hot):
        if not hot[i]:
            i += 1; continue
        j = i
        while j < len(hot) and hot[j]:
            j += 1
        if j - i <= maxrun:
            cuts[i + int(np.argmax(d[i:j]))] = True   # the single strongest frame of the run is the cut
        else:
            fast[i:j] = True                           # a transition or a whip, not a cut
        i = j
    return cuts, fast, d


# ---------------------------------------------------------------- image stats

def image_stats(rgb):
    """Per-frame brightness, contrast, saturation, shadow and highlight occupancy."""
    f = rgb.astype(np.float32) / 255
    luma = f @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    mx, mn = f.max(-1), f.min(-1)
    sat = np.where(mx > 0.06, (mx - mn) / np.maximum(mx, 1e-6), 0)
    n = len(f)
    L = luma.reshape(n, -1)
    return {"mean": L.mean(1), "std": L.std(1),
            "p2": np.percentile(L, 2, 1), "p98": np.percentile(L, 98, 1),
            "sat": sat.reshape(n, -1).mean(1),
            "crush": (L < 0.02).mean(1), "clip": (L > 0.98).mean(1)}


def flicker(series, win=5):
    """Alternating frame-to-frame oscillation: the signature of z-fighting and one-frame pops.

    A real lighting change ramps; a flicker reverses sign every frame. Score = how much of the local variation
    is sign-reversing.
    """
    d = np.diff(series)
    if len(d) < win + 1:
        return np.zeros(len(series))
    rev = np.zeros(len(series))
    for i in range(1, len(d)):
        if d[i - 1] * d[i] < 0:
            rev[i] = min(abs(d[i - 1]), abs(d[i]))
    return rev


def one_frame_anomalies(gray, thresh=6.0):
    """Frames that differ from BOTH neighbours while the neighbours match each other.

    This is what catches a floor that z-fights white for a single frame, a prop that vanishes for one frame, or
    a card that pops. A plain difference threshold cannot: the spike appears twice and looks like two cuts.
    """
    g = gray.astype(np.float32)
    out = []
    for i in range(1, len(g) - 1):
        a = np.abs(g[i] - g[i - 1]).mean()
        b = np.abs(g[i] - g[i + 1]).mean()
        c = np.abs(g[i + 1] - g[i - 1]).mean()
        if a > thresh and b > thresh and c < thresh * 0.5:
            out.append((i, float(a), float(b), float(c)))
    return out


def frozen_runs(gray, tol=0.35, minlen=12):
    """Runs of frames with essentially no change. Flat holds read as a freeze to a viewer and to QA."""
    d = np.abs(np.diff(gray.astype(np.int16), axis=0)).mean(axis=(1, 2))
    runs, start = [], None
    for i, v in enumerate(d):
        if v < tol:
            start = i if start is None else start
        elif start is not None:
            if i - start >= minlen: runs.append((start, i))
            start = None
    if start is not None and len(d) - start >= minlen:
        runs.append((start, len(d)))
    return runs


def fmt_t(frame, fps):
    s = frame / max(fps, 1e-6)
    return f"{int(s // 60):d}:{s % 60:05.2f}"
