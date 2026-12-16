# Round 4 - Reviewer 3, Visual QA (why/ep01 v4)

Inspection: ffmpeg tiles of final.mp4 at 1.25 s over the whole clip (6 sheets, 0-61.7 s), plus 0.5 s strips (8 frames each) at 2.8, 7.8, 10.6, 17.4, 21.2, 32.2, 33.6, 52.8, 56.2, 58.8 s, a 0.33 s strip at 14.6-18 s, and 0.5 s strips at 36 and 40.2 s. All viewed. Not viewed at full 1080 size; 360 px wide tiles. video_qa.txt read (24 flagged cuts, 38 flicker frames, 0 frozen runs, 0 one-frame anomalies). Gaps in my own coverage: 4.5-7.5 s, 22.5-31 s (4 frames each at 1.25 s only), 44.5-52 s only at 1.25 s.

## Scores
Visual QA 5/10. Blocking (cannot score above 5): see HIGH items; there is no CRITICAL flicker/vanishing defect, but the world is not "one finished place" in the crash-test and forecourt scenes.

## Findings

### HIGH
1. 52-61 s forecourt: windows on the brick building are flat cream/white rectangles (52.8, 56.2 s), with no frame, reveal or room behind. Violates "windows see-through". Fix: reuse the glazed-window component from the 1952 street (0-3 s shows interiors), with frames, sills and a dark/lit room box.
2. 21-35 s crash-test yard: the large lavender wall is one flat plain plane (no texture other than faint noise), with dark-navy flat squares for windows (22, 33 s). Empty void feel on the left and above the cars at 33.6-35 s; sky is a blank gradient. Fix: brick/concrete texture, real window recess with interior, add gantry, lights, floor markings, props, crew.
3. 32.7-35 s "crash-test wall": the wall is a huge featureless grey slab filling the lower half of frame as a foreground wipe (33.6 s tile 1-4), with one orange cube. It reads as a smear, not a barrier; the crash itself is hidden. Fix: show a concrete block barrier with a checker/crash grid, shot from the side so the impact and nose collapse are visible.
4. 14.6-17.4 s workshop crash: the barricade is a dark flat box; the impact is covered by a smoke ring puff, so nose/tail crush is barely readable (blue cage frame intact, pink/orange bits only). The tail crush is never shown. Fix: hold on a side shot 0.5 s after impact, remove smoke from the crumple parts, show visibly folded nose and tail.
5. 52.5-61 s W111 is not a convincing 1959 fintail: body is a flat boxy grey/cream slab with dotted line artefacts, almost no chrome or lights, tiny tail fins absent, wheels render as flat, tilted ellipses with misaligned hubcaps (flat tyres, 52.8 and 56.2 s). Nose with grille appears only at 55-56 s. Fix: add fin ridge at rear wing, chrome bumpers and a vertical-bar headlight cluster, round wheel geometry (not squashed), constant two-tone paint.
6. 52-56 s the car colour changes between shots (grey-lilac at 52-55 s, cream/yellow at 56-58 s) with no cut cue; lighting colour also swaps from purple dusk to saturated orange between 55 and 56 s. Fix: lock one light preset for the whole forecourt scene and one body colour.

### MEDIUM
7. 56.7-57.5 s a bright green plane cuts across the car and fills the lower-left of frame (56.2 s tiles 2-3): a hedge/lawn card passing in front of the lens, unshadowed, with hard edge across the wheels. Fix: move the foreground planter out of camera path or give it shape and shadow.
8. 56.2-58.8 s cage reveal: the outer body fades away leaving ghost dashed outlines and brown panel edges over the cage (58.6 s); the blue cage floats over the car with no connection to the underframe visible; wheels have no arches (58.9 s). Crush zones show as pink spikes but small. Fix: slide the body panels apart with shadows, add visible front/rear crush box geometry in a clear colour.
9. 36-44 s elephants and stacked yellow figures hang in blank sky with no shadow, no contact (c2/c3 strips). If intended as a diagram, they need a ground contact or a sling; as is, objects float. Fix: drop them onto the car with a shadow blob and a squash, or grey-out background.
10. 7.8-10 s the workshop interior: the roof beams and lamps are fine, but the brick wall terminates at a plain flat white floor, no skirting, and a huge pure-white void on the lower half of frame (8.5-10 s). Fix: add floor texture/marking, benches, tools.
11. 18-21 s boss office: it sits on an open street with cobbles in the foreground (18.1 s tile 2); the window behind the boss shows a bookshelf and tree: OK as see-through, but the window frame stops midway and the tree is a flat green card clipped by the mullion (18.5 s). Boss speech mouth moves, hat present: intended brief met.
12. Cut count: brief 1-4 hard cuts. video_qa lists 24 unplanned cuts/flicker, 7 transition runs. Viewed content shows about 9 distinct scene changes (street 0 s, calendar 3 s, assembly line 4.5 s, workshop 8 s, street/prototype 10 s, boss 17.7 s, test yard 21.5 s, crash/two-car 32.7 s, forecourt 49 s) plus the final black. The scene changes are whips/crossfades, but a viewer would count about 9 cuts. Fix: fold test-yard and crash into one continuous camera, and drop the calendar insert.
13. Brightness/colour jumps: street 0 s bluish daylight, 3.5 s plum calendar wall, 4.5 s cool daylight factory, 10 s orange/purple dusk, 21 s grey-blue, 49 s orange dusk. Palette swaps at each scene. Fix: commit to one time-of-day per phase and soften transitions.

### LOW
14. 3.1-3.3 s and 21.4-22.4 s flash/whip frames are heavy blur plus luma flicker (amplitudes 0.03-0.05 at f97-99, f647-651). Looks like a deliberate whip; acceptable but long; shorten 2 frames.
15. 4.5-7 s assembly line: workers are small and stand beside the line doing nothing visible; cars on the line are scattered, wheel pairs lie loose on the belt (4.5-5.5 s). Reads as an assembly line, but looks sparse. Add arm swing or tool use, car chassis in different build stages.
16. 54-55 s Bela's head is cropped and scaled very large against the 3D world at 54.5-55.5 s (head about half frame). Intentional push-in; fine.
17. 59.8-61.7 s ends on blue cage with a tiny boss figure inside, as designed. Black frames from 61.57 s only (3 frames). OK.

## Items checked and OK
- No frozen runs, no one-frame anomalies; flicker is confined to whips.
- No text on boards other than 1952 calendar and 1959 banner; caption style consistent.
- Characters keep consistent look across scenes (Bela white coat/navy waistcoat, boss bowler, workers blue/brown caps).
- Ending black cut matches the brief.

## Verdict
FIX AND RE-REVIEW. No CRITICAL, six HIGH. Priority order: (1) crash legibility and barrier (items 3, 4), (2) forecourt/crash-yard windows and walls (1, 2), (3) W111 body/wheels/colour consistency (5, 6), then MEDIUM voids and floating objects.
