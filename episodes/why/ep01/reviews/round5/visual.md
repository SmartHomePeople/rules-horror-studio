# Round 5 - Reviewer 3, Visual QA (why/ep01 v5)

Inspection: ffmpeg tiles of final.mp4 every 1.5 s across 0-63 s (3 sheets, 300 px wide), dense strips at 14.2-16.6, 17.0-18.6, 32.4-34.8, 52-56, 56-60 s (0.15-0.25 s steps), full-size (540 px) frames at 58.2 and 59.5 s. video_qa.txt read (22 cuts, 34 flicker frames, 0 frozen, 0 one-frame anomalies). Not inspected: 4-8 s and 36-48 s only at 1.5 s spacing; no full 1080 view. No audio judged.

## Score: 6/10 (no CRITICAL; 2 HIGH, so cannot exceed 6)

## Round-4 findings, checked
1. Forecourt windows flat cream: FIXED. 52-60 s windows are tall mullioned frames with lit orange panes, blue shutters/boxes inside (c3/c4). See-through reads OK.
2. Crash yard wall flat/void: PARTLY FIXED. 22-44 s wall now has panel seams, doors/plates, a neighbouring brick building with windows and trees at 34-35 s, floor rails and markings. Sky is still a blank gradient and the wall is one featureless lavender plane at 22-30 s (MEDIUM).
3. Crash wall as grey slab smear: FIXED. 32.4-35 s shows two cars on rails against the segmented wall in a side view; smoke puffs at impact; legible (cars small, though).
4. Workshop crash legibility: PARTLY FIXED. 17.0-17.6 s shows cage intact, pink crush bits, flash and smoke on the nose; barricade is still a dark box that pans away. Tail crush not shown (MEDIUM).
5. W111 not convincing: NOT FIXED (see HIGH-1).
6. Colour change between shots: PARTLY FIXED. Dusk light is now constant 52-60 s, but body shifts tan (52-55 s) to saturated cream/yellow (56-60 s). (MEDIUM)
7. Green plane across lens: FIXED (none seen 56-58 s).
8. Cage reveal ghosts: PARTLY FIXED, see HIGH-2/MEDIUM.
9. Floating elephants/figures: UNCHANGED, 36-44 s three outline elephants and a stack of yellow figures hang in blank sky with no shadow or contact. Reads as a deliberate diagram but remains floating (MEDIUM).
10. Workshop white void: FIXED, floor now paved with joints (c1).
11. Boss office: FIXED. 18-21 s window has bookshelf, frame intact, desk, red rug; bowler present; mouth moves.

## Findings

### HIGH
1. W111 still unconvincing, 52-60 s (frames at 58.2, 59.5 s full size). Body is a flat tan/cream box with broken dashed black outline lines (looks like unfinished edge rendering), no wheel arches, flat disc hubs with a thick dark tyre ring, wheels visibly tilted/squashed at 54-55 s ("BELA BARENYI" strip, all four frames), thin A/B pillars, hood/boot not distinguishable, no visible fins or chrome beyond a small grille at 55-56 s. It does not read as a 1959 fintail. Fix: model fin ridge, arches, round wheels, chrome strips; make outline pass continuous.
2. Ghost purple rectangles on the forecourt brick wall, 57.2-59.8 s (visible at full size 58.2 and 59.5 s: a pixelated lilac translucent block to the right of the window / left of the door, and a smaller one at the left edge). Unexplained translucent artefact, looks like a leftover shadow/hologram plane with blocky aliasing. Fix: remove or give it a source and soft edge.

### MEDIUM
3. Car body colour jumps tan to bright cream at the cut at ~56.9 s (transition run 0:56.97-57.07). Lock one paint.
4. 58.2 s: second car wheel peeks below/behind the main car body at left (grey disc under the sill, no shadow), plus no ground contact shadow under the W111 in 56-60 s; the car appears to float on the cobbles.
5. 22-30 s crash-yard wall is a single lavender plane with faint seams; sky blank gradient 33-44 s; left side of frame empty (33-35 s). Add texture/gantry/clouds.
6. 17.0-17.5 s nose crush is mostly hidden by smoke rings; tail crush never shown; barricade flat dark box (14.6-16 s, strip c1).
7. 36-44 s elephants and yellow figure stack float with no shadow/contact.
8. 52-55 s forecourt: car passes in front of fountain with bystanders standing on/inside the fountain rim (small figures at the basin edge); depth overlap reads as intersection.
9. 59.0-60 s cage: blue cage frame floats on wheel axles, no arches or underframe; crush zones are small pink spikes (59.5-60 s tile).

### LOW
10. Whips at 3.1-3.4, 8.1-8.4, 17.7-17.8 (blur strip at 17.7 s), 21.4-21.6, 32.5 s: heavy blur plus luma flicker (amplitudes up to 0.045 at f99); deliberate, acceptable.
11. 3.0-4.5 s calendar insert is a flat brick wall with one prop; fine but plain.
12. Assembly line 4.5-7 s: workers static beside belt, cars sparse; reads OK.
13. Highlight clip frame at 4.93 s (whip exit) and near-black frames from 63.53 s (3 frames) are expected (ending black).
14. Cut count in QA is 22 unplanned hard cuts; viewed content shows roughly 9 scene changes plus transitions; most are whips. No blank or void frames other than the intended final black.

## Items checked and OK
- Assembly line (4.5-7 s), workshop build (9-15 s) with Bela/workers, boss scene with bowler, mouth open, desk, windows with room behind (18-21 s).
- Characters consistent: Bela white coat/navy waistcoat, boss bowler/red tie, workers.
- No frozen runs, no one-frame anomalies, no text/maths boards, no vote card; ends cage then black.

## Verdict
FIX AND RE-REVIEW (not BLOCKED: no flicker or vanishing geometry). Priority: (1) W111 model and wheel/outline artefacts, (2) ghost purple blocks on brick wall, (3) car colour lock and ground shadow, (4) floating elephants/figures, crash-yard sky/wall texture.
