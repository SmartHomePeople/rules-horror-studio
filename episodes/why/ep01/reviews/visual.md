# Reviewer 3: Visual consistency and animation QA (why / ep01)

SCORE 5/10
Counts: CRITICAL 0, HIGH 1, MEDIUM 3, LOW 3. BLOCK: no (the HIGH is a spec breach the owner can waive; the score is capped at 5 for it).

## Findings

1. HIGH, whole film, cut count. Spec is 1-4 cuts, one continuous camera journey. story.ts defines 11 shots in 8 sets (yard, street, office, track, lab, show, wall), so there are 10 real position cuts: 0.80 (hard slam, f24), 3.46, 11.63, 14.07, 18.74, 22.03, 29.05, 35.41, 48.61 and 56.77. I decoded 4 frames around each seam (-0.10, -0.03, +0.03, +0.10 s). In every case the two sides share no geometry: red wide car to macro; yard to brick street; street to office; office diagram to office boss; boss to white-grey track; track to lab; lab to board; board to show; show to wall. The whip hides the cut but does not make it a camera move, so the QA "hard cuts 10" figure is honest here, not a tool artefact. Only 14.07 (engineer to section, same office set, no whip) looks like a continuous-space cut. Fix: not fixable by polish. Either collapse to about 4 locations (for example one lab or yard with set dressing changing around a travelling camera) or ask the owner to relax the cut limit. Owner: story.ts.

2. MEDIUM, whips are white-outs, not smears. Frames at seam +/-0.03 s are near-uniform cream or white at 11.63, 14.07, 18.74, 22.03, 35.41, 48.61 and 56.77. Luma max is 0.951 at 0:48.53 and highlight clip is 3 frames, first at 0:29.13. They read as 4-frame flash cuts, which is not a camera journey. There are also luma flicker spikes at 11.63 (amplitude 0.031) and 18.73. Fix: shorten the washout with less fog and blur at the peak, keep scene colour through the swing, and raise the whip angle or add directional motion blur in Why.tsx and story.ts (WHIP_ANG, whipBlur).

3. MEDIUM, data colour. In the crumple shot (31 s and 33.5 s, decoded) the whole car is blue, with a blue driver tint. The brief says yellow means easing. Yellow appears only on the 50 cm bar of the board (40 s). Magenta on the rigid car at 26.5 s works well. Fix: tint the crumple car and driver yellow (or yellow-warm) in world.ts when the stop eases.

4. MEDIUM, object continuity. The hook and macro car is a red pickup-like truck (0 s). The street (8 s), crumple (31 s) and show (52 s) cars are dark teal, blue and blue-grey. Hook-to-macro stays the same yard and car, but after that no car matches the "nose that crushes" car. This is at the edge of the brief, since each set can have its own car. Fix: share one body colour or silhouette between the hook car and the rigid-stop and crumple cars.

5. LOW, caption and prop overlap. At 40 s the caption "SITTING ON YOU" sits on the lower board post and edge. At 63.2 s the final "SHOULD" caption overlaps the grey car and the crew's boots. Legible with the outline. Fix: nudge the camera or prop framing.

6. LOW, camera figures. Motion is 97% of frame gaps, above the 86% target. Static holds: 0:10.57 for 0.43 s and 0:22.13 for 0.27 s, both under 0.6 s, OK. There are 0 frozen runs and 0 one-frame anomalies. Camera speed is OK.

7. LOW, ending. Black frames f1901-1903 (63.37 s) are 3 frames of hard cut to black. The brief says it ends hard on the final image, so black after the image may be acceptable. UNVERIFIED whether the owner wants black or a held image.

## Verified positives (decoded)
- Prop text legible: 1952 calendar, patent "DEUTSCHES PATENT Nr. 854 157", board "WORKED EXAMPLE 50 km/h, 5 cm 200 g / 50 cm 20 g" with magenta and yellow, three elephants.
- Characters are flat cards with consistent faces and tints: engineer (glasses, moustache), boss with a frown (a visual only), the driver's face swapping from calm to shocked (orange to pink tint) with puffs, and the yellow-hat crew.
- No overlay cards. Captions are small, bottom-centre, white with a dark outline, 1-3 words.
- No z-fighting seen in the sheets I looked at.

## UNVERIFIED
- Only about 40 frames were decoded at full size, at 270x480. I did not view the contact sheets 000-031 individually; the sweep is by seam strips and 8 mid-shot frames. I did not check intra-shot character walk cycles. I did not check the 18.74 whip against the 3 more QA runs listed at 28.90, 29.10 and 35.27 beyond the seams shown.

## What I verified
video_qa.txt read in full, story.ts shot and camera code read, seams at 10 cuts decoded (4 frames each) plus the final black, mid-shot frames at 8, 24.5, 26.5, 31, 33.5, 40, 52 and 60 s.
