# Look bible

The measured look values for the cartoon-3D mode, preserved from the upstream skill. These are **measurements**,
not preferences: they came from frame-level analysis of reference footage and four rounds of verification.

The full original text is in `vendor/upstream/SKILL.md.orig` and `vendor/upstream/references/`. The per-topic
measurement reports are in `vendor/upstream/references/reports/` (motion, depth, textures, characters, lighting,
outlines, grade).

**Reference frames are not included here.** The upstream repository ships stills from another creator's videos
for private study. They are not redistributed with this skill and must never be published or committed.

## Standing values (cartoon-3D mode)

- **Light presets** — `day`: az 75 / el 48, lit [1.58,1.5,1.33], shade [.30,.29,.36], lift [.05,.06,.11], sky
  #3e7fd2 → #b8d0ec, fog = horizon, uSat 1.08. `golden`: az 6 / el 7 backlit, key toward #FFB36B ×1.5,
  violet-blue shade, sky #ffc47c → #8a6f8a. Cool tint in shade only; never a lavender lit face.
- **Ink** — #030303, 5.1 px near (6 m) → 3.3 px far (90 m) at 1080×1920; creases ×0.8 from 35°; character cards
  on the `NOINK` layer carrying their own plum ink #241726.
- **Lens** — cInf at 1080: close-ups 12-16 px, mid 10-12, park 7, golden sway 5, wides 0. Focus on the eyes.
- **Post order** — ink → lens pre → lens main → bloom (thr 1.0, int .5) → NEUTRAL tone map → grade, MSAA 4.
  Ink must be its own pass **before** the blur, or the blur overwrites it. Film grain off.
- **Characters** — bean heads h/w .94, 3.5 head-heights, stick limbs ~0.055 of head width, eyes .26 W apart,
  no blush, walk bob 3-7%, lean 1-7°, blinks every 0.5-2.3 s.
- **Camera** — hard cuts on big jumps; everything else a smootherstep glide of 18-40 frames; every hold creeps
  0.15-0.35 %/frame; rolls 4-5°; impact shakes flip sign each frame and decay over 7.

## Horror extensions (this house)

Added on top of the upstream day/golden presets:

- **night** and **dusk** presets for the back half of an episode.
- A tense, quiet score rather than a march.
- Captions on, one word at a time, white bold with a thin black outline.
- The final shot is always the A/B vote card.

## Scaling

Every pixel-sized post parameter scales with output height / 1920. Stills render at 0.5, final at 1.333. R3F
clamps dpr to ≥1, so `--scale 0.5` stills still render a 1080×1920 buffer.

## When the bible is wrong

It has been wrong before. When the reference characters were actually measured, their heads were **rounder**
than these notes claimed — the notes had it backwards, and so did the people reading them.

If a measurement contradicts this file, the measurement wins. Re-measure, then update this file and say what
changed.
