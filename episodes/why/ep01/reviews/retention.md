# Reviewer 1: Retention and engagement

SCORE 6/10
Counts: CRITICAL 0, HIGH 2, MEDIUM 3, LOW 2. BLOCK: no (retention reviewer flags only).

## Findings

1. HIGH, 0:35.4-0:48.2 (f1062-1456), the numbers section is one board prop for 12.8 s.
   Evidence: sheets 018, 019, 021, 022 viewed. The camera drifts sideways across a navy "WORKED EXAMPLE" board. It starts small in a wide frame (35.5-38.9), then crops so "200 g" and "20 g" are cut off at the frame edge (40-45). Script promised the nose cross-section crushing with the magenta to yellow ramp here; none appears. The three elephants (39.2-39.9) are grey blobs ~40 px high at the top edge and do not read as elephants muted.
   Why it drops: the densest, most abstract narration (30 words, two figures) has the least picture change, and no new image arrives for 12 s. Muted, the numbers are partly unreadable.
   Fix (story.ts, world.ts): split into 2-3 beats. Rigid nose hits the wall, body snaps magenta with an "≈200 g" tag. Then the crush nose stretches the stop, tint ramps to yellow with "≈20 g". Make the elephants a hero prop at 3x size, stacked on the driver card during "three elephants". Keep the board only as a quick insert.
   Expected: removes the longest information-poor stretch, and the visual carries the 10x idea.

2. HIGH, 0:00.0-0:03.4, the hook picture is weaker than the line.
   Evidence: frames 0-23 (sheet 000) show a plain red boxy car on snow, nearly the same frame for 0.8 s, with a tiny caption. 0.8-2.0 is a nose-on car with no visible fold. A crush is only suggested by an orange tint, a nose tilt and smoke at 2.1-3.0 (sheet 001); the drinks can appears for 1 frame-flash at 3.37 (f101). The brief wants a macro of the front wing folding.
   Why it drops: the line "crush like a drinks can" is a paradox-quality hook, but nothing visibly crushes until 2.5 s, and never as a can. At 0.00-0.80 the viewer sees a static toy car.
   Fix (story.ts, world.ts): start the fold at ~0.4 s. Squash the nose along z with visible creases, and show the can image under "drinks can" at 2.6, held ~0.4 s, not 1 frame.
   Expected: the first 2 s now earns the stay; the macro matches the spec.

3. MEDIUM, 0:49.0-0:54.4, the 1959 beat is a quiet plinth.
   Evidence: sheet 024 (frames 1462-1499) shows the blue W111 side-on, almost unchanged for ~1.5 s. Sheet 026 (52-54) shows a slow orbit on the plinth. n11 and n12 are the lowest event density in the film (1 story event, 0 reveals in ~6 s). There is a 0.45 s voice gap at 48.18-48.63 and a bare white whip at 48.5-48.7.
   Why it drops: after the crash payoff, the film shifts to a "brochure" tone with no stakes just before the finale.
   Fix: push the camera hard to the crumpled nose (cross-section reveals soft/rigid/soft in the W111) on "built around this very idea". Show the brochure and calendar as quick inserts, not wide holds.
   Expected: keeps escalation from 48 s onward.

4. MEDIUM, 0:56.8-1:03.4, the final image does not carry the payoff.
   Evidence: sheets 027-031 (viewed 028, 029, 031). Two cars sit far from camera with small crew cards. At 58-60 the folded car and the intact one are the same grey-blue and similar in size, and the framing barely changes. The final 3 s (1:00-1:03.3) show a slow push on the crew with no clear folded versus intact contrast. The tail ends on 3 black frames at 63.37 (QA flag), as designed.
   Why it drops: the last line promises the thesis ("deciding exactly how they should"), but the picture does not show the fold. There is no reason to rewatch or comment.
   Fix: tint or deform the folded car (large visible crumple, yellow/teal door on the intact one), tighter framing, and push into the folded nose on "how they should".
   Expected: the ending image makes the line land; the cut mid-word becomes more intentional.

5. MEDIUM, 0:18.8-0:22.0, the boss scene is a held front-on card.
   Evidence: frames 566-600 (sheet 009) show the boss card in nearly the same position and expression for ~2.5 s, with only a slow push and a frown swap. Visual only, as specified. QA reports no static hold >0.6 s (max 0.43 s), so the push is real, but no new information arrives for ~3 s.
   Fix: add an insert on "Half a car designed to fall apart" (the diagram's front/back boxes crumbling), cut back to the boss frown at the end of the line.
   Expected: a pattern interrupt in the quietest story stretch.

6. LOW, 0:44-0:46, captions collide with the board's blue pole.
   Evidence: sheet 022 shows "TO AROUND TWENTY" and "WEIGHT" sitting in the floor band and partly covered by the pole. Captions are otherwise small and low (to spec). Fix: Why.tsx, nudge caption anchor or push the board pole out of the caption band.

7. LOW, general, 12 transitions / 10 hard-cut flags.
   Evidence: video_qa lists 12 fast/transition runs and 10 "hard cuts". Whips every ~5-7 s are good for retention. I judge the tool's "hard cuts" against frames: 0.80 (real cut), 14.07 (real cut), 22.13/23.60 (whip exit and car entering), 54.97 (cut), 63.37 (end black). For the owner, the retention effect is positive. Format count (1-4 cuts) is another reviewer's remit.

## Metrics (measured)
- Camera moving in 97% of frame gaps (brief wants ~86%). Zoom-only frames: 216 (push-ins). Static holds: 2 (0.43 s at 10.57, 0.27 s at 22.13). Both under the 0.6 s limit.
- Audio: speech coverage 96%, dead air 4%. No gap >= 1.2 s. Largest gaps: 0.45 s (12:12-13) and 0.45 s (48.18-48.63). No double holes.
- Words 195, about 3.1 w/s. Line density: n9 (30 words, 10.2 s) is dense but sits on the weakest visual. Words per 10 s: 0-10 about 31, 10-20 about 29, 20-30 about 28, 30-40 about 30, 40-50 about 24 (lowest, includes the 0.45 s gap and board), 50-60 about 25.
- Hook: voice starts at 0.00 s. The first caption reads at a glance, but the picture is static for the first 0.8 s.
- Colour-as-data (magenta stop at 23.6, yellow tint on board) is present; the nose ramp is not shown on screen.

## UNVERIFIED
- Playback feel and attention at full speed: I did not watch live; I read contact sheets at 30 fps (sheets 000, 001, 002, 005, 007, 009, 011, 014, 017, 018, 019, 020, 022, 024, 026, 028, 029, 031 viewed). Sheets 003-004, 006, 008, 010, 012-013, 015-016, 021, 023, 025, 027, 030 not viewed, so 6-10, 12-14 and 20-22 s body quality is only inferred from QA numbers.
- Whether the 3.37 s "can" flash reads at feed speed: judged from a single sheet frame (f101).
- Audio mix and music not heard.
- I did not decode extra frames with ffmpeg; all evidence is from the supplied contact sheets.

## Verified
- Timings from lines_timed.json (n1 0.0-3.36 ... n13 56.79-63.35), caption wording from sheets, QA figures from video_qa.txt and audio_qa.txt as quoted above.
