# Realism standards: lived-in scenes, dressed characters, speaking mouths

The upstream renderer can produce a clean but EMPTY world: one wall, one car, nothing else. That is the failure this
file exists to prevent. A scene is not done until it passes the checklists below. Numbers are minimums for a 1080x1920
short; exceed them where the story allows.

## 1. Scene density (no plain empty worlds)

Build every location from layers: foreground occluder, mid-ground action, background detail, and light with a source.

**Interiors (per room visible in a shot)**
- At least 8 distinct props that say who lives here and what they were doing: sofa + throw, coffee mug, books, remote,
  lamp, rug, framed pictures (not blank), shelves with objects, plants, shoes by the door, coats on hooks, toys.
- Wall and floor are never one flat colour: wallpaper or panel lines, skirting board, baseboard shadow, plank or tile
  pattern, a rug or floor stain. (Wide-plank floors and flat wall texture are already supported in `world.ts`.)
- A practical light source in frame (lamp, TV glow, window light) that explains the shot's lighting, plus its spill.
- Something alive in the frame: a TV flicker, curtain, dust motes, a ticking clock, steam, a pet, a swaying lamp.
- Doors, windows and stairs show thickness and trim, not a hole in a plane.

**Exteriors**
- Street scenes need at least 5 kinds of object: houses with varied roofs and windows (some lit), fences, trees or hedges,
  lamp posts with glow, parked cars of different colours, bins, mailboxes, a pavement edge, road markings.
  One car and a wall is a FAIL.
- Vary house colour, height and door position. Repeat nothing identical twice in the same frame.
- Weather and air: fog, mist, rain, falling leaves or snow, with depth fading (fog near/far set per light preset).

**Depth**
- Every wide shot has 3 depth layers and a foreground element crossing or framing the frame edge.
- Backgrounds soften (depth of field) but are still *something*, never a gradient void. A sparse shot is allowed only when
  the emptiness is the point (mist, blackout, a vote card); mark it exempt in the report and say why.

`scripts/qa_density.py` measures this per frame. Run it, fix every EMPTY flag or exempt it with a reason.

## 2. Characters: clothing, silhouette, detail

Cards are flat cartoons, so detail has to be drawn, not modelled. Each named character gets a **costume sheet** in
`shots.json` or the project's cast notes before building:
- Distinct silhouette in solid black: hat, hair, collar, coat length, scarf, apron, ponytail. No two characters share one.
- At least 3 clothing details beyond a coloured blob: buttons or zip, collar or neckline, cuffs, belt, pockets, patches,
  stripes or a pattern, shoes with soles, a badge, glasses, a moustache, a hat band.
- A signature colour per character, used consistently across every shot and the cover.
- Small asymmetries (one sleeve rolled, a bag strap, a torn patch) make a drawing read as a person.
- Age and build are visible: height ratio, head size, posture. Children are visibly smaller and move differently.
- Costume continuity: the same clothes in every shot of the episode unless the story changes them.

## 3. Mouths and acting (every spoken line is seen spoken)

- **If a character has a line, their mouth moves on it.** Drive the mouth from the per-word timings (`words.json`), not a
  loop: closed between words, open levels by syllable weight, closed again in pauses. The `talk` option in `toon.ts`
  does this for front and side views.
- Plan the shot list so the speaker's face is visible for at least 60% of their line. Backs of heads are for beats
  with no dialogue. `scripts/qa_lipsync.py` checks this from `shots.json` (`faces` per shot).
- Narration voice-overs and broadcast voices need no mouth, but nothing on screen may move its mouth to them.
- Add idle life: blinks every 0.5-2.3 s, breathing bob, weight shift, head turns toward who is speaking, hands that do
  something, eyes that look at the thing they talk about.
- The villain or creature has its own look rule (see PRODUCTION_STANDARDS section 5) applied everywhere the face appears.
- Expressions follow the line: fear on fear, a different mouth shape on questions, a held stare on beats of silence.

## 4. Props and interaction

- If a character holds something, draw it on the card and animate it (see PRODUCTION_STANDARDS section 4).
- Hands touch things: a door handle turns, a curtain moves when touched, a phone screen lights a face.
- Feet meet the floor with a shadow and a footstep sound; nobody slides or sinks.

## 5. Definition of done for realism

Before the reviewers, produce a short realism note in the project: for each location the prop count and light source; for
each character the costume details; for each line the shot where the mouth is visible. Mark anything you could not
check `UNVERIFIED`. Reviewer 3 (visual) must read it and look at three full-size frames per location.

## 6. Honest limits

Flat cards, code-built props and no downloaded assets will not look like a studio film. The goal is *lived-in*, not
photoreal: a room that looks like someone just left it. If a shot still reads empty after the checklist, change the
framing (closer, lower, through a doorway) before adding clutter.
