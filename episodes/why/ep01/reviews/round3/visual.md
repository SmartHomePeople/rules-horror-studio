# Visual QA, round 3 (why/ep01 v3, final.mp4 60.9 s)

Inspection method: qa4/video_qa.txt read in full; contact_2s.jpg viewed; I decoded 1 fps montages of the whole film
(0-61 s), 4 fps strips of 21-24 s and 28-31 s, 2 fps strip of 54-60 s, and ~11 single frames at 360 px wide
(5.5, 23.5, 25, 26.5, 36.2, 37.5, 39, 41, 56, 58, 60.2 s). I did NOT view every frame at full size or the 31 sheet_*.jpg
individually. Frame-level flicker/z-fight: UNVERIFIED beyond metrics (see below).

## Scores
- Visual consistency / continuity: 5/10
- Animation / crash readability: 4/10
- World feels inhabited: 6/10
- Cut count vs 1-4 brief: 5/10
- Overall visual: 5/10

## Findings

### HIGH-1  The crashes are never actually seen (0:21-0:34, 0:00-0:03, 0:54-0:60)
- 0:21.1-0:23.7: rigid car approaches the wall (4 fps strip, shots 1-6 confirmed), then the next shot is an extreme
  macro of the pink car's side; no impact frame, no visible wall contact, no stop. The "car stops" beat is a colour snap
  (grey -> magenta) plus a smoke puff over the door. The viewer never sees a car hit a wall.
- 0:28-0:31 (blue crumple car): macro of cab with smoke rings; the nose fold is a few pink wedges at the car's edge
  (frame at 0:28.9). Reads as a car with a rubble pile, not a nose folding like a drinks can.
- 0:00-0:03 ("crush like a drinks can"): wide street, then a push-in on a navy car with smoke rings; the car shows no
  folding at all (frames 0:01-0:02). The opening promise is not paid.
- 0:57-0:60 final image (intact vs folded car): the "folded" blue car is a skeleton frame with small pink wedges, parked
  in front of the 1959 garage; the "intact" car is a flat lilac/beige slab. There is no wall, no crash scene, and the two cars
  are never side by side with a clear before/after. The final held image does not show the physics the line describes.
- Fix: re-time and re-frame one real impact (wide, side-on, 1 s): car travelling into a wall, nose visibly compressing to the
  windscreen; same for the crumple car with a clearly shorter fold of the nose only. Hold the end frame on the two cars side by
  side with the wall.

### HIGH-2  Test-track scene is a different place; the world is not one connected city (0:21-0:46)
- 0:21-0:46 is a grey plane with a lone grey slab wall, green hills and tile floor; no buildings, lamps, people beyond two
  orange crew. 0:00-0:11 is a cobbled street with shopfronts; 0:11-0:21 a brick hall / office; 0:46-0:60 a brick garage with
  1959 sign and purple cobbles. The test track reads as a void set. Also the time of day swings: blue day street (0:00),
  warm office, flat overcast track, magenta dusk (0:46+). No travelling shot or skyline links them; they are hard locations joined
  by blur whips. Brief says one connected 1950s city. Cheap fix: put the same factory facade / lamp posts / brick wall on the
  track's horizon and keep one sun direction.

### HIGH-3  Elephants and body-weight figures are screen-space stickers, not in the world (0:36.5-0:41)
- 0:36.8 and 0:37.5: three grey elephant cards float in empty sky above the pink car, unrelated to wall or ground, no shadow, no
  contact; they never "sit on" anything. At 0:40.5-0:41 yellow figure cards float and stack over the blue car's roof, partly off
  the right edge. The one concept the narration makes tangible is the least integrated object in the film.
- Fix: place elephants as 3D-ish billboards standing on the car roof with shadows and a squash, or drop onto it.

### MEDIUM-1  Cut count 18 detected vs 1-4 brief (video_qa.txt)
Metric: 18 hard cuts plus 13 fast/transition runs (whips, crossfades). Several are metric false positives of the same transition
(clusters at 0:43.80/43.90 and 0:46.27-46.47 are one whip each; 0:22.20/22.63/0:21.10 are one shot change with colour snap), so honest
count is about 9-10 distinct shot changes, still well over 4. Most are blur whips at 0:03, 0:05, 0:08, 0:11, 0:13, 0:18, 0:21, 0:46.
Because each location is a separate set, the whips are doing the work of a missing connected world. Brief breached; I would flag
this as MEDIUM only because the blurs are soft and the pace suits the narration, but it is the main reason the world feels
like a sequence of sets. Target: keep 0:00-0:21 as one continuous push through the street to the hall.

### MEDIUM-2  Whip blur frames are near-empty (0:03.2, 0:05, 0:11, 0:13.4, 0:46.5)
At 0:03.23 the camera jump is 203 px/f; frames at 0:05, 0:11.0 and 0:13.5 in the 1 fps montage are a flat smeared lilac/cream field
with no readable content (4-10 frames each). Visible as empty frames, not popping. Shorten to <=3 frames or keep geometry readable.

### MEDIUM-3  Object continuity: cars change design between shots
Blue car with window frame and ladder-like cabin at 0:13-0:17 and 0:29-0:34 is a different build from the wide shot (blue skeleton with
wood crates) vs the macro (solid roof removed); the "intact" W111 at 0:46-0:60 changes from lilac/blue-roof slab to beige slab (0:57.5
colour swing under lighting; probably just colour grade but unexplained). The elderly boss appears at 0:19 and again as bald head at the
1959 door (0:47-0:48): plausible callback. A red-dress woman enters at 0:56-0:58 blurred in the foreground and is not seen again; she is
the only blurred character at frame edge. Minor.

### MEDIUM-4  Inhabitation is thin
Characters seen: blue worker (0:07-0:10), brown overalls man (0:08), engineer, boss, two orange crew (0:21-0:24), tiny figure at the 1959 door,
two passers-by, red-dress woman. The street at 0:00-0:03 shows 1 car, 1 guard, 1 tree; the track has two crew. No traffic, no pedestrians
crossing in the 1952 street while narration says "most people thought". Feels like a stage with set dressing rather than a city. The factory
hall (0:07-0:09) is the best inhabited shot (row of cars, workers).

### LOW-1  Wall at the test track is a single plane with no thickness or base; shadow/ground contact weak (0:36-0:46).
### LOW-2  Camera-in-car-window macros (0:23-0:27) sit very close to the lens: pink car body fills the frame as a flat magenta slab (frame 0:24.9), little recognisable except the window.
### LOW-3  Captions: bottom-centre, readable on every sampled frame (white with dark outline); at 0:03.2 and 0:11 the caption sits over a pure blur and is fine. Not a defect.

## Metric triage
- Frozen runs 0, one-frame anomalies 0: no z-fight cluster, no popping. Confirmed absent on sampled frames; not every frame viewed.
- LUMA FLICKER 26 flagged, all clustered at the whip/crossfade frames (0:03, 0:10-0:11, 0:13.4, 0:18, 0:21, 0:43.8, 0:46.2): these coincide with transition
  runs; false positives for a defect, they are brightness swings across the blurs. Looked at 0:03.3, 0:21.0 region: transitions, not flicker.
- CAMERA JUMPS 112: 0:03.1-0:03.3 (203 px/f), 0:04.97, 0:07.7-0:08.0 and 0:08.6: whip/push moves; the 0:07.7-0:08.0 run (13-16 px/f for 10 frames) is a fast drift through the factory hall, not a defect.
- Static holds: 0:37.4 (0.4 s), 0:38.23 (1.4 s, the elephants hold on a nearly static camera). 1.4 s hold exceeds the "no hold over 0.6 s" brief; mild.
- Last frame 1:00.80 black: intended. Held final image ends at "should" (0:60.2 frame viewed).

## Continuity checks that passed
- Ink outline, flat bean-head characters, blocky 3D props, saturated palette consistent across all sampled frames.
- Calendars: 1952 (0:04.9) and 1959 sign (0:47-0:60) legible and are the only text props; no maths on boards visible in any sampled frame.
- Engineer card consistent (black bowl hair, white shirt, tie) at 0:13, 0:19, 0:49-0:56.
- No flicker, popping or empty-geometry frames outside the whips.

## Verdict
FIX AND RE-REVIEW. No CRITICAL (no continuity break in geometry or character, no flicker). Three HIGHs: crashes not shown (the core
visual payoff of the film), test track disconnected from the city, elephants floating in the sky. The cut count is over brief
(about 9-10 distinct changes, 18 metric cuts) and the world reads as separate sets joined by blur. Visual QA does not block on a
continuity defect, but I would not release with HIGH-1 unaddressed.
