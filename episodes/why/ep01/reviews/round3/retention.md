# Reviewer 1 - Retention (round 3, v3 render 60.9 s)

Evidence: qa4/video_qa.txt, audio_qa.txt, lines_timed.json, contact_2s.jpg, plus frames I extracted with ffmpeg at 2 fps (0-4 s), 1 fps (4-20, 36-44) and 1.15 fps (54-61) and viewed. Not independently watched at full speed with audio; attention judgments are from frames + timings.

## Score: 6.5 / 10  (no block; advisory)

Hook works verbally, body is continuous and densely narrated, ending is clean. It is held back by (a) a first frame that does not read at feed size, (b) many scenes being camera moves over mostly static props, (c) 95% speech with almost no air, and (d) a flat, number-heavy middle.

## Measures
- Speech coverage 95%, dead air 5%, no silence run >= 0.2 s. No gap over 1.2 s. (Good for retention, bad for breath.)
- 191 words / 60.9 s = about 3.1 w/s (about 31 words per 10 s). Densest: n9 at 0:34.06-0:43.76 = 30 words in 9.7 s with two numbers and an animal analogy.
- Camera moving in 93% of frame gaps; static holds: 0:37.40 (0.40 s), 0:38.23 (1.40 s), 1:00.00 (0.33 s). Zoom-only frames 332, so those are push-ins, not dead.
- Real hard cuts 18 (plus transitions); cluster of four within 0.2 s at 0:46.27-0:46.47 is a flicker run (luma flicker flagged 0:46.20-0:46.27).

## Findings

### HIGH-1 (0:00.00-0:00.80, first frame does not read in a feed)
What: frame 0 is a wide, low street with a tiny blue car and a tiny policeman-like figure at the far right edge; the "action" (nose crushing) does not start until the slam cut at 0:00.80, and the crushing car is dark navy on a dim street with white smoke puffs (0:01.5-2.0). Caption "HE DESIGNED" is the only thing readable at thumbnail size.
Why engagement drops: the verbal hook ("a nose built to crush like a drinks can") is good, but the image under it for the first 0.8 s is an establishing shot, and for 0.8-3.1 s the crush is ambiguous (smoke plus a folded-up bonnet that looks like a hood open, not a can crumpling). A muted scroller sees a street.
Fix: start on the macro crumple (the 0:01.0 image) at frame 0; make the crush a clear, high-contrast "can" fold (bright car colour, a visible crinkle plus a tin-can pop shape) hitting by 0:01.2, then reveal the wide.
Expected: first-2 s comprehension without sound; largest single retention lever in the piece.

### HIGH-2 (0:03.3-0:36, 0:46-0:54: much is camera over static props, not people/machines acting)
What I saw frame by frame:
- 0:04-0:10 (1952 street/factory): calendar, then a hall of static cars with 2-3 small standing figures; the moving thing is the camera. The angry brown worker at ~0:08-0:09 is a static card beside a prop wall. 
- 0:12-0:20 engineer and boss are cards behind desks; only a little arm/pose change. "Half a car" shows a frowning boss, static.
- 0:46-0:54 (1959): arch with a calendar sign, a lilac car on a plinth sliding past, a small figure waving in a doorway; characters tiny or static.
- 0:34-0:44 elephants and yellow dummies are static stacked sprites that appear (the dummies do build up, which is the one nice animated beat).
Genuine character/vehicle motion that I confirmed: crumple with smoke (0:01-0:03), pink car and blue car hitting wall with driver sliding forward and smoke (0:21-0:31), crew running at the end (0:55-0:58), two cars sliding in on the wall in the n9 scene. So roughly 40-45% of runtime is a true animated event; the rest is push-ins on posed cards.
Why engagement drops: a push-in on a still picture is a Ken Burns, and viewers read it as a slideshow with narration. Largest risk windows: 0:04.5-0:11 and 0:46.6-0:54.
Fix: give each of those scenes one clear mover in the first 1 s: cars rolling off the line in the 1952 hall, a person walking in, the boss turning his head; in 1959 let the W111 drive out of the arch toward camera. Ensure at least one subject translates (not just the camera) every 2 s.
Expected: removes the "slideshow" read; this is the main pacing sag.

### MEDIUM-1 (0:34.06-0:43.76 and 0:38.2-0:39.6: the dense middle)
What: n9 (30 words, 9.7 s) carries two numbers, a unit change, an elephant analogy and a body-weight analogy, while the picture is a static-feeling wide of two cars and a wall, then a still of the blue car with yellow dummies stacking. QA flags a 1.4 s static hold at 0:38.23.
Why: highest cognitive load coincides with the least visual change, and no new place for about 10 s (0:33.9 to 0:43.9 is one location). This is where a scroller leaves.
Fix: split visually along the sentence: elephants (0:35.5-0:38) then a hard visual switch at "Give it 50 centimetres" (cut to a new angle on the long crumple with dummies stacking); eliminate the 0:38.23 hold with a punch-in or a dummies stack that starts immediately.
Expected: the middle stops being the slump; removes the one confirmed dead-camera moment.

### MEDIUM-2 (0:00-0:60: no breath, no escalation)
What: 95% speech, no silence >= 0.2 s, flat stakes: the film is information, then information. There is no beat after the best line ("Half a car designed to fall apart" 0:20.76, "Ten times the distance, one-tenth the force" 0:46.2) before the next line starts (gaps 0.35 s and 0.45 s).
Why: a punchline needs 0.4-0.6 s of air to register; without it lines blur and nothing feels bigger than the last. Bed margins are thin on 8 of 13 lines (+6.8 to +8.8 dB, n10 worst), which also pushes the sense of uniform density.
Fix: add 0.4-0.5 s after n5 and n10 (cut an earlier gap or trim n2, which is slow). Use that air for a visual hit (impact, sting).
Expected: modest, but turns two good lines into beats.

### MEDIUM-3 (0:46.27-0:46.47: four cuts inside 0.2 s)
What: cuts at f1388, 1390, 1392, 1394 with luma flicker 0:46.20-0:46.27 right at the start of "In 1959..." transition.
Why: reads as a glitch rather than a deliberate whip; momentary breaking of attention at the one place a new era must read.
Fix: one clean whip or crossfade into the arch. (Visual QA may own this; flagged for retention because it lands exactly on the era change.)

### LOW-1 (0:03.2, 0:05.0 whips) 
Camera jumps of 90-200 px/f at 0:03.23 and 0:04.97 are whip transitions and read as such in the frames; acceptable, but two of them inside 5 s plus the 0:00.8 cut means three cuts in the first 5 s, which is fast and slightly disorienting for a first-time viewer. Keep the first one, soften one.

### LOW-2 (0:54.5-0:60.9, ending)
Ending lands: "...by deciding exactly how they should" over two cars at one wall, spiked (magenta) bumper on the blue car, hard cut to black at 1:00.80. Mid-sentence hold on the final image is a real reason to rewatch/comment ("should what?"). Risk: the visual payoff (the folded car vs the intact one) is small in frame by 0:58-0:60 and the crew run is hard to read at feed size. Fix: make the contrast big (one car clearly folded, one clearly pristine) in the last 2 s.

## What works (do not break)
- Verbal hook in the first 3.1 s is strong (concrete, odd, a paradox for what comes after).
- Captions 1-3 words, bottom-centre, readable; word timing matches voice.
- Camera movement everywhere; no frozen runs, no one-frame anomalies.
- Scene order gives a new place every 8-12 s (street, hall, office, track, test lot, 1959 arch, final lot); the pink-vs-blue colour carries the data without words.
- Ending is not a CTA; it is a cut-off sentence, as briefed.

## Why someone swipes away (ranked)
1. 0:00-0:03: first frame is a street; the crush is ambiguous (HIGH-1).
2. 0:04.5-0:11: calendar then a hall of parked cars, camera-only motion (HIGH-2).
3. 0:34-0:44: ten seconds of numbers over one location (MEDIUM-1).
4. 0:46.6-0:54: a car on a plinth and a small waving figure, while narration reads a date and a name (HIGH-2).

## Verdict
Advisory, no block. Scores: Retention 6.5/10. Counts: CRITICAL 0, HIGH 2, MEDIUM 3, LOW 2. The two HIGH items need a written answer from the creative director: re-open on the clear macro crush, and replace camera-only scenes with moving subjects. UNVERIFIED: I did not watch it at full speed with sound, so the exact felt rhythm is inferred from timings and frames.
