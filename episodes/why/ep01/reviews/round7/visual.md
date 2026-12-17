# Round 7 Visual QA (v7, 63.6 s)

Inspection method: qa7/video_qa.txt read in full; contact_factory.jpg and sheets 001-003, 019, 020, 022, 028-031 viewed (60 frames each, every frame at thumbnail scale); frames 200, 280, 330, 420, 700, 800, 900, 1050, 1190, 1212, 1360, 1500, 1650, 1680, 1705, 1730, 1750, 1796, 1801, 1850, 1900 decoded with ffmpeg at 360-540 px and viewed. Sheets not viewed (000, 004-018, 021, 023-027) are UNVERIFIED by eye; metric net covers all 1909 frames. No cell was zoomed to full 1080 px.

## Metric net
0 frozen runs, 0 one-frame anomalies, 20 flagged hard cuts (all fall in whip/transition regions or the planned final black at f1906), 5 transition runs, 13 static holds (all under 0.9 s, all in 38-63 s), no blown frames. Luma-flicker list is clustered on whips/cuts (f94-103, f644-657): dismissed after viewing sheet 001 (whip blur 2.9-3.4 s, calendar settle). Camera jumps (130) are whip frames at 3.1-3.3, 7.7-8.0, 10.2-10.5 s: intended whips, not defects.

## Round 6 open items: status in v7
- HIGH W111 dashed outline lines: STILL PRESENT (f1650, f1796 show dashed black lines along sill and roof). Wheels still flat pale discs, no fins. Paint: grey-tan at 49 s (f1500/1650), cream under warm light at 58 s (f1750), tan/pink at 57 s (f1730); the shift is partly lighting by shot but still reads as a paint change. Not fixed.
- MEDIUM elephants/dummies as hovering stickers: FIXED in substance. Elephants (38.3-40.5 s) now drop in and stack three high on the roof, legs touching the roof frame (f1190, f1212). Dummies (44-46.5 s) stand in a stack on the blue cage roof (f1360).
- MEDIUM x200/x20 mismatch (3 elephants then 20 dummies): still present as a pictorial scale, consistent with the line wording "three elephants" / "20 times"; no x200 prop. Acceptable.
- MEDIUM body-to-cage pop at 58.3 s: IMPROVED. Now a crossfade over f1796-1806 (59.9-60.2 s): the tan body fades out while the blue cage appears; reads as a dissolve not a pop. Last 5 s remain near-static (static holds 1:00.2, 1:01.1, 1:01.8, 1:02.7; the camera creeps only).
- LOW: calendar on flat wall (f90-147): present (reads fine as a calendar card). Fountain plinth: now has a visible fountain basin and plinth (f1680, f1705), OK. White block behind Bela (f1680-1699) still reads as a chef hat on the character: present.

## New findings
- MEDIUM, 38.8-40.5 s (f1164-1215), elephants: three flat cards are stacked with no cast shadow on the roof and no contact squash; the bottom elephant's feet overlap the roof pillar line, so it reads as pasted on and slightly off the car's centre (right of the cab at f1190). Inspected decoded. Fix: add a small shadow blob on the roof and offset to the roof centre. Method: geometry/billboard tweak, re-render.
- MEDIUM, 44.0-46.5 s (f1320-1389), dummy stack: stack sits at the right frame edge and is cropped by the frame at f1360 (several dummies cut off at x=1620/1620 in the composite); camera never reframes. Inspected decoded. Fix: shift camera 10-15% left. Method: shot reframe.
- LOW, 38.3-39.0 s: elephants fall in from the sky across frames 1147-1173 in a fast arc, each drops at a different position, which is readable but the first drop (f1147-1155) enters from top-right at the frame edge, off the car's axis; fine.
- LOW, 1:00-1:03 s: cage car and the W111 body ghost (f1796-1806) overlap for ~10 frames so wheels double (grey rim and pink diamond wheels together at f1801). Brief; dismissible.
- LOW, 7.7-10.3 s factory: the floor in the lower half of the frame is a large empty lavender plane at f200 and f280 (hall hold); the dressing is in the mid-ground (people, cars, conveyor, lamps, windows) and looks good and consistent across f200, f330 (blur), f420. No z-fighting seen; no missing geometry. Dressing is a clear improvement. Large flat foreground floor is the only weak part.
- LOW, f750-1050 crash yard: tall flat grey wall behind the crash vehicles is still featureless (f800, f900); the pink car frame (f800) fills the lens as a flat pink slab (closer than 2 m, partially a blob). Known and previously disclosed.

## Regressions
None found: no flicker, no z-fight, no void or blank frames, no character change (Bela/engineer/boss colours constant across shots viewed), light direction consistent per scene (warm low sun in forecourt, cool overcast in crash yard). Final hard cut to black at f1906 (1:03.53) is by design.

## Scores
Visual consistency 7/10, Animation 7/10, New dressing/stack 7.5/10. Overall 7/10 (up from 6).

## Counts
CRITICAL 0, HIGH 1 (W111 dashed outlines and paint), MEDIUM 3 (elephant roof shadow/offset, dummy crop, still-near-static last 5 s), LOW 5.

## Verdict
No veto. Ship with disclosed items; one optional re-render pass would clear the W111 outlines, the dummy crop and the elephant shadow.
