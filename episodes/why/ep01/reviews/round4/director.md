# Creative Director report, why/ep01 v4 (round 4)

Evidence: ffmpeg frames every 1.5 s over the whole clip plus 0.5 s strips at 0-9, 9-21, 21-33, 44-62 s, all looked at. 33-44 s covered at 1.5 s only (UNVERIFIED at finer grain). Other reviewers' reports not read. Sources for scores: own viewing; QA text files.

## First-pass impression (cold)
Reads as one coherent, readable story now: street, factory line, workshop crash, boss, test track, forecourt W111, black on "should". The mouth-per-word boss is the best beat. It feels like a diorama rather than a place: big areas of blank wall and a lilac, ghostly W111 undercut the "real car" payoff. I drifted at 36-44 s (elephants/people-stack in empty sky, then a fully blank frame).

## Owner brief checklist
- Factory 1952 with cars being assembled by workers on a line: YES (4.5-9 s; line, wheels, workers, a car in build). Good.
- Bela builds prototype in workshop then crash into barricade, nose and tail crush: PARTIAL. Build at 9-10 s is only a worker, hammer, two navy slabs (reads as slabs, not a car being built). Crash 17-18.5 s: nose crushes into smoke at a low brown block that looks like a wooden step, not a concrete barricade; tail crush not clearly seen.
- Boss with bowler, mouth once per word, angrier after "The boss says": YES (19.5-21.5 s). Strong.
- Crash-test facility rigid vs crumple: YES (22-45 s), but environment is empty (see below).
- Real W111 rolls into forecourt, body sinks away to show cage and crush zones: PARTIAL. Car arrives (47-52 s) but is a washed lilac-grey, semi-transparent-looking shell; at 56-61 s it goes to blue cage with a pink rear crush zone, tiny and low-contrast; "sinking away" not readable at 2 fps.
- Connected city: mostly. Street (0-5 s) and facility (3.5 s factory shed) link; test-track wall at 40 s shows the street block behind it. Good.
- Windows see-through with rooms: street windows (0-5 s) and boss window show interiors; FAIL elsewhere, see findings.
- No maths on boards, only 1952 calendar and 1959 banner: YES. 1952 calendar 6-8 s, 1959 banner 47-61 s. Captions themselves spell out numbers; fine.
- Single narrator, no vote/CTA, ends mid-sentence "should" then black at 61.57 s: YES.

## Unnatural / unfinished hunt (timestamp, issue, fix)
1. HIGH 44.5-45.0 s: near-fully blank pale grey frame, apparently the wall slab filling the camera for the whip (also ~44.6, 45.5 in the 0.5 s strip: grey slab covers lower third as camera slides). Fix: whip transitions must pass through motion blur of scene, or cut earlier; remove the grey occluder from camera path.
2. HIGH 22-45 s crash-test facility: back wall is a huge flat lavender surface with a few navy rectangles (reads as windows painted on, no interiors), sky is an empty gradient above it, ground is a bare grey plane with two road strips. Around the wall (24-30 s) nothing is behind or beside. Fix: add gantry, lights, camera tripods, crew, hazard stripes, cable trench, sky/buildings behind; give the navy rectangles glass with rooms or turn them into real doors/vents.
3. HIGH 47-61 s final forecourt: brick wall with flat cream rectangular windows (no frames, no interiors), bland washed pavement, a grey plinth/bollard with nothing on it (47-54 s, looks like a floating pillar), the W111 colour almost the same as the road (lilac on lilac) so it looks unfinished/ghostly. Fix: dark-glass windows with rooms/curtains, sill and lintel, give the plinth a purpose (fountain/statue) or remove, saturate the W111 body (e.g. two-tone cream/teal) with chrome and a shadow, add a couple of parked period cars and trees.
4. MEDIUM 36-38 s: three grey elephants float in empty sky above the wall with no ground or shadow; 41-43 s stack of yellow people sits on the car roof, floating pile. Fix: ground them on a scale/platform with a shadow, or place them on the test floor beside the car.
5. MEDIUM 9-10 s workshop: two big navy slabs and a giant hammer at frame edge; no visible prototype being built, no bench, tools, sparks. Fix: show the prototype frame on trestles with welding sparks and Bela in frame, wide enough to read.
6. MEDIUM 17-18.5 s barricade: barrier is a low brown wooden-looking block, crush smoke covers the impact, tail never shown. Fix: grey concrete block with hazard stripe and tyre marks; add a side-on shot showing both nose and tail folded.
7. MEDIUM 22.5-24.5 s and 9-17 s: the workshop/crash arena wall is a flat saturated orange-red brick plane with long diagonal shadow; lighting shifts between warm orange (9-17 s), cold lavender (22-44 s) and rose/purple (48-61 s). The lilac cast dominates the whole second half and flattens everything. Fix: one consistent light rig; keep warm key, reduce lilac fill.
8. MEDIUM 52-56 s: 1959 banner is cropped to "195" / sits on a dark garage door at frame edge for ~5 s; reads partly cut. Fix: frame the banner fully for at least 1.5 s on "In 1959".
9. MEDIUM 53.5-55 s: a woman in a red dress is foreground-blurred at frame edge with unclear purpose and enormous vs. background figures (scale mismatch: Bela head about 1/3 of frame at 50-53 s vs. tiny background people). Fix: standardise face-card scale in this plaza or use deliberately in depth-of-field.
10. LOW 0-3 s: first car in street shows through-windows (can see through the cab: reads as a wireframe truck); 3.2 s hard cut with 100 px/f jump. Fix: fill cab, soften jump.
11. LOW 24-27 s pink rigid car: cabin walls see-through glass plain grey; driver smiley half hidden. Fix: add seat/dash, tint glass.
12. LOW Captions: QA lists 24 caption-timing HIGH flags that are number-to-words spelling ("nineteen fifty two" for 1952, "fifty", "tenth") and "Mercedes" respelling; these are false positives of the checker, not defects. 'Mercedes' vs script is the TTS pronunciation tag in the script line. No action.

## Rubric scores (my own, out of 10)
- Creative director (whole experience): 6.5. Competent, clear, owner-brief mostly met; unfinished environments in the second half and a weak W111 reveal.
- Source scores for other four reviewers: not read; scoreboard cannot be completed by me.

Counts by severity from this report: CRITICAL 0, HIGH 3, MEDIUM 6, LOW 3.

Would I stop scrolling, watch to the end and come back? Watch to the end: yes (boss beat, clean pace, ends hard). Come back for ep 2: not yet; the payoff image (the real W111 revealing its cage) is the weakest-looking image in the film.

## Opportunity
- Make the W111 reveal the money shot: saturated hero paint, slow side-on dolly, body sinks in 3 layers (panels, glass, then roof) leaving a glowing cage with orange front/rear crush zones and a hard cut to black on "should".
- Add a withheld sound beat: a single dull crumple (no music) right before "should".

## Decision
FIX AND RE-REVIEW. No CRITICAL; three HIGH (empty facility, blank frame, unfinished forecourt/W111) are the owner's own mandate and block my sign-off. I cannot override any block from story/visual/audio reviewers. No accepted exceptions proposed.

## Corrections list (priority order, responsible file: studio/src/videos/why world/scene files)
1. #1 blank frame 44.5 s: verify by decoding frames 1335-1345 after fix.
2. #2 facility dressing 22-45 s: verify with 0.5-scale stills at 24, 30, 36, 40 s.
3. #3 forecourt and W111 colours/windows 47-61 s: verify stills at 48, 52, 56, 60 s.
4. #4-#9 as listed; re-run reviewer 3 on changed frames.
