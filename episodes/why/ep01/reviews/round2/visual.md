# Round 2 - Reviewer 3, Visual consistency and animation QA

SCORE 5/10 | CRITICAL 0, HIGH 2, MEDIUM 2, LOW 3 | BLOCK: yes (cut count and cream flashes unresolved)

## FIX VERIFICATION
| Item | Verdict | Evidence (decoded, this render) |
|---|---|---|
| (a) 10 cuts hidden by whip -> real camera travel | NOT FIXED in effect | Code does lerp the camera between sets, but sets are 400 units apart in fog, so the "travel" crosses empty space. Set-to-set seams (3.45, 11.82, 22.22, 29.42, 48.98, 57.15) each show 5-8 consecutive frames that are near-blank cream/white/grey (ffmpeg signalstats: 5th-percentile luma >=175 for f100-104, f665-670, f879-886, f1467-1472, f1711-1718; f354-356 is 3 frames). No scenery streams past; the viewer sees scene A, white, scene B. See count below. |
| (b) whips read as cream flashes | NOT FIXED | Same runs as above: 0.17-0.27 s of featureless cream/white at 6 seams (e.g. f879-886 sky/floor gradient only). In-set whips (14.27, 18.93, 35.78) are fine: motion-blurred pans of real geometry. |
| (c) data colour on crumple car | PARTLY | 30.2 s: chassis magenta/purple, driver orange; 30.9 s: chassis desaturates to dusty pink, driver yellow; 31.5 s onward: blue/grey chassis, yellow driver. Magenta-on-stop is clear in the rigid shot (26-29 s: whole car and cabin pink). Yellow "easing" lands on the driver tint only, not the car, so the pair magenta -> yellow reads weakly on the car body. |
| (d) caption/prop overlaps | PARTLY | Overlaps remain: 40.83 s "SITTING ON YOU" crossed by the board's post and bottom edge; 51.5 s "THE W111" over the sign post; 53.5 s "BUILT AROUND THIS" over the sign's lower edge. Captions stay readable (dark outline) but fight props. White caption on the bright white lab floor (43.5 s "AND THAT DROPS") has weak contrast. |
| (e) 1952 calendar cropped | FIXED (transient crop only) | 3.8-4.5 s "1952" full and legible (decoded 4.5 s). At 5.5 s it exits left, cropped to "952" as the camera pans away; that is motion, not a framing fault. |
| (f) hook fold | PARTLY | 0.1-0.5 s wide, hard to macro at 0.8 s. Macro (1.0-2.0 s): bonnet panel lifts and tilts, red -> orange -> red tint. Reads as a bonnet rising, not a nose crushing like a can; the orange flash is unexplained by the data-colour code. Nothing folds. |

## Seam and "hard cut" census (every one decoded either side)
qa_video.py lists 10 "hard cuts"; my classification:
- 0:00.80 (f24): REAL CUT (wide to macro, same set, planned). 1.
- 0:03.33 (f100): seam yard->street, fog-bridged flash-in. Position change; reads as a cut through cream.
- 0:29.30 (f879): seam track->lab, same (8 flash frames).
- 0:48.87 (f1466): seam lab->show, same.
- 0:57.03 (f1711): seam show->wall, same.
- 0:29.60 (f888), 0:57.30 (f1719): tail of the flash run, landing frames; f888 also a small content pop (driver shifts as the hit begins). Not separate cuts.
- 0:40.87 (f1226) and 0:41.33 (f1240): camera velocity pops on the board shot (zoom jumps ~5% between 40.83 and 40.90 s). Continuous move with a keyframe kink, not a cut. LOW.
- 1:03.77 (f1913): intentional hard cut to black.
- Seams not flagged but present: 11.82 (street->office, flash 3 frames), 22.22 (office->track, 6 frames). In-set seams 14.27, 18.93, 35.78 are continuous camera moves.

HONEST COUNT: 1 true cut + 6 set-to-set transitions through a blank fog bridge = 7 picture-to-picture jumps, plus the final black. Against 1-4 this is over spec. Only 3 seams (14.27, 18.93, 35.78) are genuine continuous moves. If "whip or crossfade" edits are allowed, the 6 are whips, but they are whips through nothing, which is exactly the cream flash problem.

## New and remaining findings
1. HIGH, 3.45/11.82/22.22/29.42/48.98/57.15 s: fog-bridged seams (above). Fix: in story.ts shorten set spacing (or fly through shared ground so the horizon and ground continue), or render both sets with fog_far large enough to show the destination during the travel; alternatively drop to 4 set-changes by keeping 1952/office/track in one set. Files: story.ts (SETS, seamAt), world.ts (fog).
2. HIGH, whole film: 7 jumps vs 1-4 spec (see count). Same fix; reduce set count (merge street+office, track+lab+show into one continuous lot).
3. MEDIUM, 40.83-41.37 s: camera speed kink (zoom jumps at the "three" keyframe). Fix: smooth mids in the board shot (story.ts board mids).
4. MEDIUM, 40.8, 51.5, 53.5 s: captions overlap prop posts and sign edges; low contrast on white floor. Fix: Why.tsx caption position/outline weight, or shift prop framing up.
5. LOW, 10.53 s: static hold 0.73 s (qa) exceeds 0.6 s limit.
6. LOW, 29.57-29.60 s: small content pop at the crumple hit onset.
7. LOW, 40-41 s: elephants clipped by the frame edge (left/top); acceptable but untidy.

## Checked and fine
Character consistency: engineer (brown jumper, glasses, moustache) identical at 12.5, 52 s and 63.5 s; boss consistent in 18.9-22 s; crew orange at 57-63 s. No z-fighting or one-frame anomalies (qa: 0). No frozen runs. Final black is 3 frames. Light direction consistent per set.

## UNVERIFIED
- Whether the mid-travel frames have any faint geometry at full resolution; I judged from 270x480 and luma stats, and decoded full-size at 360x640 for several.
- Exact 86% camera-motion figure; I relied on qa's 94% moving gaps (zoom-inclusive), not re-measured.
- Frames between 0:46-0:49 and 0:59-0:63 only sampled, not every seam of micro-motion.

## What I verified
Decoded 8 frames around each of the 10 seams (montages at 270x480), plus 7-12 full-width frames each for the hook (0.1-3.2 s), calendar (4.5-10 s), rigid stop (24.5-29 s), crumple (30-34 s), board/captions (36-56 s) and ending (63.6-63.9 s). Ran ffmpeg signalstats across all 1916 frames at 180x320 to locate near-blank runs. Read story.ts seam logic.
