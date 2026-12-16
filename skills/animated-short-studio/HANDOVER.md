# Handover

What was built, what was preserved, what was tested, and what it still cannot do.

## 1. The skill

`skills/animated-short-studio/` — self-contained and independently installable. Copy it to `~/.claude/skills/`
and invoke it in any fresh conversation. It needs no part of the conversation that produced it.

```
SKILL.md                      entry point, concise, with a load-when table
INSTALL.md                    install and invocation
HANDOVER.md                   this file
references/                   10 files: standards, workflow, look bible, ownership,
                              review protocol, and one per reviewer
scripts/                      7 executable tools
templates/                    report template, continuity example, QA checklist
tests/snowday_validation/     the real validation run and its five reports
vendor/upstream/              the upstream skill, unmodified
```

## 2. How the upstream skill was preserved and extended

**Preserved.** `vendor/upstream/` holds the original repository's code unmodified: the full three.js/Remotion
bridge source (13 `.ts`/`.tsx` files), the audio toolchain (8 files), the helper scripts (`short_qa.py`,
`sbs_sheet.py`, `bridge_merge.py`, `bridge_shots.py`, `bridge-stills.mjs`), the style bible, the seven
measurement reports, the MIT licence and the original `SKILL.md`.

Nothing was rewritten. No working rendering code was replaced, no proven helper script was reimplemented in a
simpler form. The original GitHub repository was cloned read-only and never written to.

**Deliberately excluded:** `references/frames/` and `references/sheets/` — 60 jpgs that are stills from another
creator's videos. They are private study material. Verified absent: the vendor tree contains zero image files.

**Licence.** MIT, Copyright (c) 2026 Mr omi, carried in `vendor/upstream/LICENSE` and attributed in `SKILL.md`.

**Extended, not replaced.** The upstream `short_qa.py` checks black/white/frozen/pop frames, loudness and
contact sheets. The new `qa_video.py` keeps all of that and adds sub-pixel camera tracking, zoom measurement,
motion classification, flicker, one-frame anomaly detection, shadow crush and highlight clipping, per-shot
colour drift, and cut-run collapsing. The upstream sandbox-and-merge workflow is documented and reused in
`references/AGENT_OWNERSHIP.md` rather than replaced with a competing system.

## 3. Tutorial techniques implemented

| Technique | Implementation | Status |
|---|---|---|
| Read every frame at native rate | `measure.frames()` decodes all frames; `qa_video.py` analyses all | working |
| Contact sheets, 60 frames each | `qa_video.py --sheets`, `reference_study.py --sheets`, frame + timestamp burned in | working, 31 sheets produced |
| Phase-correlation camera tracking | `measure.phase_shift()` on numpy FFT, parabolic sub-pixel refinement | working |
| Hard-cut detection | `measure.detect_cuts()`, MAD-robust, collapses runs | working |
| Brightness / contrast / saturation | `measure.image_stats()` | working |
| Reference analysis → a rulebook | `reference_study.py` writes per-video numbers + medians | working |
| Measure, do not opine | enforced in `SKILL.md` and every reviewer file | enforced in prose |
| Agent team with file ownership | `references/AGENT_OWNERSHIP.md`, upstream merge tool reused | documented |
| Script structure (paradox → escalation → pivot → payoff) | `PRODUCTION_WORKFLOW.md` phase 2, with "do not force it" | documented |

**The two lessons the tutorial learned the hard way are both built in.**

The first is the camera-motion blind spot. The tutorial's own tool reported the camera still in 80% of frames;
the camera was actually moving in 65%, because the tool only measured translation and a slow push-in is not a
translation. `camera_track()` therefore measures **zoom separately**, by correlating the left and right halves
of the frame independently: if the left half moves left while the right half moves right, the image is
expanding. On our own episode this changed the verdict from *still 64%* to *still 33%*, exposing **490 push-in
frames** the translation-only figure had called static. The report prints that count explicitly so no reviewer
can repeat the mistake.

The second is that a measurement can overturn the style bible — the reference heads turned out to be rounder
than the notes claimed. `LOOK_BIBLE.md` ends with a section saying so and instructing that the measurement wins.

## 4. New scripts

| Script | Purpose |
|---|---|
| `measure.py` | Shared primitives: probe, frame/audio decode, phase correlation, camera track with zoom, cut detection, image stats, flicker, one-frame anomalies, frozen runs. No OpenCV, no scipy. |
| `qa_video.py` | Every-frame video QA → `video_qa.txt` + `.json` + contact sheets. |
| `qa_audio.py` | Loudness, LRA, true peak, clipping, silence runs, hiss-band analysis, per-line voice-to-bed margin, speech coverage and dead-air gaps. |
| `qa_captions.py` | Caption spelling against the script, coverage, sync, readability, overlap, punctuation. |
| `continuity_map.py` | Chronological event map plus a knowledge check that proves nobody acts on information that has not reached them; setup/payoff audit; pacing gaps. |
| `reference_study.py` | Turns supplied reference videos into a measurable rulebook: shot lengths, cuts/min, motion mix, pan vs zoom, luma, contrast, saturation, palette, ink coverage. |
| `new_project.py` | Creates an isolated project folder. Refuses to overwrite an existing one. |

## 5. The five reviewers

Each has its own file with role, inputs, method, report format, scoring rubric and powers.

| # | Reviewer | Central question | Power |
|---|---|---|---|
| 1 | Retention & engagement | "Why would someone stop watching here?" | flag only |
| 2 | Storyline & continuity | "Does every event happen in the right order, and does the audience understand why?" | **blocks** on contradiction |
| 3 | Visual consistency & animation QA | owns the rendered frames; never claims an uninspected frame | **blocks** on continuity defect |
| 4 | Audio, narration & captions | owns the rendered audio | **blocks** on serious audio defect |
| 5 | Creative director | "Would I stop scrolling, watch, comment and come back?" | final decision; **cannot override 2, 3 or 4** |

Severity is CRITICAL / HIGH / MEDIUM / LOW. A high average never cancels an unresolved CRITICAL. A reviewer
that blocks cannot score above 5 in its own domain. A CRITICAL can never be an accepted exception. Every
finding needs evidence; anything unprovable is marked UNVERIFIED and does not score.

## 6. Snow Day validation — results

Full write-up in `tests/snowday_validation/VALIDATION.md`; the five reports are in
`tests/snowday_validation/reviews/`.

Ran against the real published episode as five **genuinely independent parallel subagents**. Scores: retention
6, storyline 7, visual 7.5, audio 7, creative director 6.5. **0 CRITICAL**, 6 raw HIGH merging to 5 issues.
Decision: FIX AND RE-REVIEW (do not repost; patch the caption now, fold the rest into the next render).

Three things make this a real test rather than a demonstration:

1. **Independent convergence.** Three reviewers who could not see each other's work all found that the A/B vote
   has an obvious answer, which kills the comment section. Two separately noticed the B button glows more than
   A. Four converged on the text-read-aloud beat at 0:46-0:52.
2. **It found defects nobody had found** — the fourth snowman has no countable setup ("counted again" points at
   a count that never happens on screen); the phone-in-the-road clue never returns so the reveal has no carrier;
   the phone is missing from the 46-52 s reading beat though it was fixed for earlier scenes; seven caption
   words run under 4 frames, two at literally zero.
3. **It policed itself.** Reviewer 3 dismissed 5 of 6 flicker flags as false positives and stated that 24 of 31
   sheets rested on metrics alone. Reviewer 4 capped its own score because it could not hear the audio and
   correctly called the 711 clipped samples low-bitrate decode overshoot, not a mix defect. Reviewer 2 found
   errors in the continuity spec itself and worked out why the map had missed the snowman gap.

Known complaints from production were re-found without being prompted (narration gaps, the static rule card,
narrating the picture, weak vote clues, static holds), previously-fixed ones were correctly reported as fixed
(event ordering, floor flicker, white noise), and the one that needs ears was marked UNVERIFIED rather than
guessed at.

Two false-positive classes were found and fixed during the build: phantom cuts (76 → 29) and twenty fake audio
defects from comparing lines against an un-ducked bed.

## 7. Known limitations

Stated plainly, because the skill's first rule is not to overclaim.

1. **No reviewer can play video or hear audio.** They read measurements and look at extracted frames. Every
   judgement about voice delivery, music, sound effects or motion-in-time is therefore UNVERIFIED unless
   grounded in a number. This is the single biggest gap, and it is why reviewer 4 capped its own score.
2. **The voice-to-bed margin needs stems.** From a final mix alone the voice cannot be separated from the bed
   beneath it. Without `--voice`/`--bed` the tool reports an indicative figure and explicitly refuses to raise
   defects from it.
3. **Ink coverage is a proxy**, not a true line-detection measure. Repeatable for comparing our own renders;
   not directly comparable to the upstream bible's "3 of 4 edges" figure.
4. **Zoom estimation assumes a centred zoom.** An off-centre or rotating move will be partly misread.
5. **`continuity_map.py` only knows what the project declares.** If a required fact is not declared, the
   checker cannot flag it — exactly what happened in validation, where reviewer 2 found a setup gap the map had
   missed because the spec never declared the fact. The tool is a net, not an oracle; this is documented.
6. **Contact-sheet review is partial.** Reviewers were budget-capped and each stated its own coverage. Full
   exhaustive visual review of every frame by a reviewer remains manual.
7. **Rendering was not re-run during this work.** The skill's QA half was validated end to end; its rendering
   half is the upstream code, preserved and unmodified, and was not re-exercised here.

## 8. Not implemented

- **Automatic re-render and re-review loop.** The workflow specifies it; nothing automates it. Rendering is on
  the owner's Mac, so the loop stays manual by design.
- **Character proportion measurement** (head-heights, limb thickness) from rendered frames. The tutorial's
  agents did this by hand against reference stills. The numbers live in `LOOK_BIBLE.md`; no script measures
  them automatically.
- **Optical flow.** Phase correlation covers global camera motion; per-object motion is not tracked.
- **Audio pitch analysis** for the "narrator too deep" check. Reviewer 4 flagged this as a gap it could not
  close. A `qa_voice.py` measuring f0 per speaker would close it.
