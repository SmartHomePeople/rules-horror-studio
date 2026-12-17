---
name: animated-short-studio
description: Produce a short-form animated video end to end -- 2D cartoon characters in a 3D three.js world rendered through Remotion -- and put the finished render through a five-reviewer quality-control department with veto powers. Use when asked to make, continue or review an animated short, a vertical Reel/TikTok/YouTube Short, an interactive rules-horror or choose-your-own episode, or to QA a rendered video frame by frame. Also use for "make episode 2", "review this render", "measure this reference footage", or "run the reviewers".
---

# Animated short studio

A production system, not a prompt pack. It builds the video with real geometry and real code, then measures the
result and argues with it before anything ships.

Three layers, each with its own file:
- **Engineering** -- the three.js + Remotion renderer, vendored from the upstream MIT skill. `vendor/upstream/`.
- **Measurement** -- scripts that read every frame and every sample. `scripts/`.
- **Judgement** -- five independent reviewers who must sign off. `references/REVIEWER_*.md`.

## Start here

1. Read `references/PRODUCTION_STANDARDS.md`. These are the owner's standing preferences and they apply to every
   project unless the brief overrides them. Read it before writing a single line of script.
2. Read `references/PRODUCTION_WORKFLOW.md` and follow the phases in order.
3. For a new project run `python scripts/new_project.py <name>` to get an isolated project folder.

Load the other reference files only when you reach the phase that needs them:

| File | Load when |
|---|---|
| `references/PRODUCTION_STANDARDS.md` | always, first |
| `references/PRODUCTION_WORKFLOW.md` | always, phase 1 |
| `references/LOOK_BIBLE.md` | building or restyling the 3D look |
| `references/REALISM_STANDARDS.md` | building any location or character: set dressing, costumes, mouths. Read before building the world |
| `references/AGENT_OWNERSHIP.md` | before putting more than one agent on a project |
| `references/REVIEW_PROTOCOL.md` | phase 9, before the reviewers start |
| `references/REVIEWER_*.md` | one per reviewer, at phase 9 |
| `vendor/upstream/SKILL.md.orig` | the original pipeline's own notes and gotchas |

## Hard rules

- **Never fabricate an inspection.** Do not say a frame was examined unless it was decoded and looked at. Do not
  say five agents reviewed something if one pass did. Mark anything you could not check `UNVERIFIED`.
- **Measure before judging.** You cannot reproduce an opinion; you can reproduce a number. Every claim about
  pacing, colour, motion or loudness cites a figure from `scripts/`.
- **A measurement can be wrong.** The reference tutorial's own tool reported the camera still in 80% of frames
  when it was moving in 65% -- it only measured translation, and a push-in is not a translation. Cross-check
  every headline number, and when a number and your eyes disagree, go and look at the frames.
- **A measurement can overturn the bible.** When the reference heads were actually measured they were rounder
  than the style notes claimed. Numbers win; update the notes.
- **Never carry story material between projects.** Characters, places, props and plot stay in their project
  folder. Only the standards and the QA machinery travel.
- **Reference footage is study material.** Measure it, write down numbers, never publish, commit or redistribute
  the frames.
- **Realistic, lived-in scenes.** No plain empty worlds. Follow `references/REALISM_STANDARDS.md`: dense set dressing, costume
  detail per character, and every spoken character line seen with a moving mouth. `qa_density.py` and `qa_lipsync.py` must pass.
- **Originality.** World, rules, characters, villain, script and voices are always our own.

## The measurement scripts

All take a rendered file and write both a human report and JSON. No OpenCV, no scipy: ffmpeg + numpy + Pillow.

```bash
# every frame: structure, cuts, freezes, one-frame pops, flicker, colour, camera pan AND zoom
python scripts/qa_video.py render.mp4 qa/ --shots shots.json --sheets

# empty-looking shots (flat walls, nothing in the world)
python scripts/qa_density.py render.mp4 --shots shots.json [--exempt mist_shot_id]

# every character line is seen being spoken (shots.json lists which faces are visible per shot)
python scripts/qa_lipsync.py voice/lines_timed.json shots.json --speakers nell=nell,dad=dad [--offscreen bc1]

# voice gaps: flags any silence over the limit, longer if people are walking
python scripts/qa_pacing.py voice/lines_timed.json --max-gap 1.2

# loudness, true peak, clipping, dead air, hiss, and per-line voice-to-bed margin
python scripts/qa_audio.py render.mp4 qa/ --timing voice/lines_timed.json \
       [--voice voice.wav --bed bed.wav]      # stems give the only honest margin figure

# captions, only for projects that have them
python scripts/qa_captions.py voice/words.json voice/lines_timed.json --suppress id,id

# does every event act on information that has reached it?
python scripts/continuity_map.py continuity.json --timing voice/lines_timed.json

# turn supplied reference videos into a measurable rulebook
python scripts/reference_study.py study/ ref1.mp4 ref2.mp4 --sheets
```

`qa_video.py` measures **pan and zoom separately**. A push-in produces almost no translation, so a
translation-only metric calls it "still". Read the `zoom-only frames` line before concluding a shot is dead.

## The review department

Five reviewers examine the finished render, each against its own criteria, each writing its report before
reading the others'. Full rules in `references/REVIEW_PROTOCOL.md`.

| # | Reviewer | Owns | Veto |
|---|---|---|---|
| 1 | Retention & engagement | the first 3 s, pacing, why anyone stops watching | flag only |
| 2 | Storyline & continuity | event order, knowledge, setup and payoff | blocks on contradiction |
| 3 | Visual consistency & animation QA | the actual rendered frames | blocks on continuity defect |
| 4 | Audio, narration & captions | the actual rendered audio | blocks on serious audio defect |
| 5 | Creative director | the whole experience, the vote, the cliffhanger | final decision, no override of 2/3/4 |

A high average never cancels an unresolved CRITICAL. The creative director cannot wave through a defect
reviewers 2, 3 or 4 have blocked on; they can only record it as an accepted exception, in writing, with a reason.

Run them with real subagents where the harness has them, one per reviewer, in parallel, each given only its own
`REVIEWER_*.md` plus the QA output. Where it does not, run five separate passes with separate instructions and
**say in the report that they were sequential passes, not independent agents**.

## Stopping

Ship when: no unresolved CRITICAL, no unresolved HIGH unless explicitly accepted, continuity sound, visuals
consistent, audio clean, retention requirements met, creative director approves, and every correction has been
re-verified **against the newest render**. Never mark an issue fixed from the diff alone.

## Attribution

The renderer in `vendor/upstream/` is from https://github.com/mromidev/claude-animated-shorts, MIT,
Copyright (c) 2026 Mr omi -- see `vendor/upstream/LICENSE`. It is vendored unmodified as a base. The upstream
repository's `references/frames/` and `references/sheets/` are deliberately **not** included: they are stills
from another creator's videos and are study material only.
