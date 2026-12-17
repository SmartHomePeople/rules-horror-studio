# Production workflow

Thirteen phases. Do not start an expensive phase before the cheap one that validates it.

## 1. Project understanding

Read the brief and any supplied references. Identify: genre, premise, characters, setting, rules, duration,
audience, visual direction, narration needs, interactive elements.

**Do not assume horror.** The pipeline makes history, science and mystery shorts equally well.

Run `python scripts/new_project.py <name>` for an isolated folder. Nothing from a previous project comes with
it except the standards and the QA machinery.

If reference footage is supplied, measure it now: `python scripts/reference_study.py study/ ref*.mp4 --sheets`.
The rulebook it writes — not your impression of the footage — is the style target for everything after.

## 2. Story development

Develop the story and check it against the standards: hook, escalation, suspense, motivation, event order,
rules, clues, consequences, vote, cliffhanger.

Write `continuity.json` now, not later. Declaring what each beat delivers and requires is the cheapest way to
find an ordering bug, and it is the input `continuity_map.py` needs.

A structure that works for this format, from the reference analysis: **paradox in the first sentence →
escalation → pivot where the real explanation arrives → payoff/twist.** Use it where it fits; do not force
every story into it. Interactive horror additionally needs rules, a decision, clues, consequences and a
cliffhanger.

## 3. Script approval

Prepare narration, dialogue, scene descriptions, sound cues and the important visual moments.

Run `continuity_map.py` against the planned timings. Fix ordering now, while it costs a text edit.

**Do not begin expensive production before the script is approved.** Once the owner approves, "just do it" means
run to completion without further check-ins.

## 4. Storyboard and shot planning

Per shot: id, duration, start/end frames, characters, environment, camera position, camera movement, lighting,
action, dialogue, narration, sound effects, transition.

Every story beat must be visually represented. If a beat has no shot, it is not in the film.

Check framing arithmetically before rendering anything: at vertical fov F and distance d, the half-width of
frame is `d·tan(F/2)·0.5625`. Two characters 6 m apart cannot both be in a 9:16 close-up. Working this out
costs seconds; discovering it in a render costs a re-render.

## 5. Voice and audio

Generate or record narration, make word-level timings, generate dialogue, music and effects.

Lock the picture's time constants before the sound is made. Any later timing change means re-running the sound.

## 6. Visual production

Build with the existing three.js + Remotion architecture. Construct environment, characters, animation, camera,
lighting, post.

**Render test stills at 0.5 scale before any full render.** Every time.

## 7. Preliminary QA

Test frames, contact sheets, camera movement, character and environment consistency, lighting, audio, story
continuity. Fix the obvious before spending a full render.

## 8. Full render

Render video and audio, mux them, normalise loudness with two-pass loudnorm. Keep 2K vertical export unless the
project says otherwise.

## 9. Five independent reviews

Run all five reviewers on the actual render. Each writes its report before reading the others'. See
`REVIEW_PROTOCOL.md`.

## 10. Consolidation

The creative director produces the scoreboard, the prioritised correction list, and the decision. Each issue
maps to: reviewer, production agent, file or shot, correction method, verification method.

## 11. Correction

Fix. Assign each issue to the agent that owns the file. **Do not assume a proposed correction was implemented**
— check the diff, then check the render.

## 12. Re-review

Re-render, then re-run the relevant reviewers. For any change to story order, timing or the mix, re-run all
five. Continue until the stopping criteria are met; escalate rather than loop more than twice on the same HIGH.

## 13. Delivery

Deliver: final video, audio mix, supporting files, the final QA report, known limitations, and any unresolved
issues or accepted exceptions. State plainly what was verified against the newest render and what was not.


## Realism gate (added)
Before stills: write the realism note (REALISM_STANDARDS.md section 5). After the full render run `qa_density.py`, `qa_lipsync.py` and `qa_pacing.py` alongside the other QA scripts.
