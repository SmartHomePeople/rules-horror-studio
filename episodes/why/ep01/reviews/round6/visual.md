# Round 6 - Reviewer 3, Visual QA (why/ep01 v6)

Inspection: ffmpeg tiles every 1.5 s over 0-63 s (2 sheets, 270 px wide), full-size (540 px) frames at 38.5, 40.5, 53, 58.2, 59.5 s. video_qa.txt read (22 cuts, 34 flicker frames, 0 frozen, 0 one-frame anomalies). NOT inspected: dense whip/crash strips (no extra frames decoded this round), no 1080 view. Audio not judged (UNVERIFIED).

## Score: 6/10 (no CRITICAL; 1 HIGH)

## Round-5 findings checked
1. W111 unconvincing (HIGH): PARTLY FIXED. Body is now solid (no see-through), but still a pale cream slab with broken dashed outline lines along the flank (58.2, 59.5 s), wheels still tilted/squashed at 53 s (left car), no fins/chrome. Still reads as a generic box sedan. Remains HIGH (see below).
2. Lilac ghost block on forecourt wall: FIXED. Absent at 53, 58.2, 59.5 s.
3. Colour tan to cream: NOT FIXED. 53 s body is grey-tan; 58.2/59.5 s saturated cream-yellow.
4. Ground shadow under W111: PARTLY. Cobbles under the car at 58.2/59.5 are gold-lit; no clear contact shadow, car still slightly floats; second car wheel visible under the sill at 58.2 s.
5. Floating elephants/figures 36-44 s: NOT FIXED / no visible blob shadow at 38.5, 40.5 s; elephants and yellow figure stack hang in blank sky above the wall.
6. Crash-yard wall/sky: unchanged, flat lavender panelled wall, blank gradient sky (MEDIUM).

## Findings
HIGH
1. 52-60 s W111 model: dashed/broken outline along body, squashed tilted wheels (53 s), flat cream box, no fintail. Fix: continuous outline pass, round wheels, add fin ridge and arches.
MEDIUM
2. 52-60 s paint colour jump tan to cream across the cut at ~57.0 s.
3. 36-44 s elephants and yellow stack float with no shadow/contact (ground blob shadows not visible).
4. 22-44 s crash yard: blank sky, one-plane wall.
5. 53 s: bystanders at fountain rim overlap the basin; depth reads as intersection.
6. 59-60 s cage floats on axles, small pink crush spikes.
LOW
7. Whips at 3.1, 8.1, 17.7, 21.5, 32.5 s heavy blur plus luma flicker (max 0.045); deliberate, acceptable.
8. Final black 63.53 s expected.

## OK
Assembly line, workshop, boss office, characters consistent, no frozen runs, no one-frame anomalies, no z-fight seen, no green plane.

## Verdict
FIX AND RE-REVIEW (not blocked: no flicker/vanishing geometry). Priority: W111 outline/wheels, paint lock, elephant shadows/anchoring.
