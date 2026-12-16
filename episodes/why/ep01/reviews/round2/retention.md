# Reviewer 1 - Retention & engagement - Round 2
SCORE 7/10
Counts: CRITICAL 0, HIGH 1, MEDIUM 3, LOW 2. BLOCK: no (retention flags only).

## FIX VERIFICATION (decoded from final.mp4, round-2 render)
| Item | Verdict | Evidence |
|---|---|---|
| (a) Hook folds nose 0-3.4 s | FIXED | Decoded 0.7 s: bonnet intact. 1.2 s: bonnet ribs lifting. 1.7 s: bonnet ripped up into a wedge over the grille. 2.2-3.1 s: folded bonnet, tint going orange then red. Fold starts ~1.0 s, inside the 2 s window. Caveat: it reads as a bonnet flipping up, not a can crumpling, and the can prop only enters at 3.3 s. |
| (b) Numbers 35-48 s static board, cropped values, tiny elephants | PARTLY | Board now fully legible at every decoded frame (36.2, 37.5, 39, 40.3, 41.5, 43, 44.5, 46, 47): "200 g" magenta block vs "20 g" yellow bar, nothing cropped, camera slowly pushing. Elephants are bigger, three stacked cards above the board (~39-41 s). But it is still ONE prop for ~12 s (36.2-48.4), with no crash animation and no event after the elephants leave frame at ~41.5 s. |
| (c) Ending muddy, folded vs intact unreadable | PARTLY | Clear improvement: folded pink car with bulged nose vs intact yellow car, three worried orange cards (decoded 57.5-63.7). Colour carries the contrast. But the final frame (63.6 s) is a close-up of the yellow bonnet plus cards covering the pink car; the pink fold is a sliver at the right edge, so the comparison is not legible on the last image. |
| (d) 1959 beat low event density | PARTLY | 49-54.8 s now has: plinth car, W111 sign swinging in, push to sign, headlight close-up, engineer stepping in at ~54 s (decoded 49.2, 50, 51, 52, 53, 54, 54.5). Camera never stops, but it is still one object and ~3 events in 6 s; "IN 1959" caption sits on the first two frames, so 0.8 s passes before anything changes. |

## New findings
1. HIGH, 41.5-48.4 s (and really 36-48 s). One board for 12.4 s while the voice is at its densest numerical load ("three elephants", "20 times", "ten times the distance"). Mechanism: no new visual information after ~41.5 s; the viewer has to hold two figures with nothing animating them. This is the longest same-prop stretch in the film and sits right after the strongest middle beat. Fix (story.ts/world.ts): at ~41.5 s whip or push through the board into the cutaway nose, animate the magenta block squashing to the yellow bar in time with "Give it 50 centimetres", then show the 10x tag on "Ten times the distance". Expected: removes the one real scroll-off point.
2. MEDIUM, 36-48 s board. "≈ 200 g" / "≈ 20 g" reads as grams to a lay viewer; it is g-force. Narration says "20 times your body weight" and "three elephants", so the board's unit contradicts at a glance. Fix (world.ts): "≈ 200 x body weight" / "≈ 20 x body weight", or "200 G" with a body icon.
3. MEDIUM, 39-41 s. Three elephants float in empty sky above the board and are not sitting on anything or anyone; the "on you" image has no "you". Put a flat orange card (same as ending cast) under the stack, or drop the stack onto the board.
4. MEDIUM, 63.6 s final frame. See (c): give the last 1.5 s a camera that frames the pink folded nose and the intact yellow nose together, cards stepped out of the way (story.ts).
5. LOW, 10.53 s static hold 0.73 s (video_qa), above the 0.6 s limit. Add drift.
6. LOW, 0.0-0.8 s first frame: car cropped at left edge, side-on, subject not centred. Reads as a red truck, fine, but the first impression is weaker than 1.7 s.

## Metrics
Camera moving 94% of frame gaps (target 86%); zoom-only frames 271. Static holds 3, max 0.73 s. Dead air 5%, speech coverage 95%, no silence runs. Narration 13 lines, ~3 w/s; densest block is 35.8-45.98 s (~28 words in 10.2 s), which makes the static board worse. Body 4-35 s has a new scene or event every 2-4 s (calendar, car, patent desk, cross-section, boss, wall crash, interior), so no hole there. Boss shot at ~21 s is a visual only and lands.

## UNVERIFIED
- Whether the squash/crush animation exists on the board between frames I sampled (I sampled at about 1-1.5 s spacing; the magenta block was identical in every decoded frame).
- I did not play audio; audio checked from audio_qa.txt only.
- Hard-cut count (10 in qa) not judged: tool counts whips and lighting switches as cuts.

## What I verified
Decoded 40 frames at 36-48, 49-55, 56-63.7, 0.1-3.3, 4-36 s with ffmpeg; read video_qa.txt, audio_qa.txt, lines_timed.json, SCRIPT.md numbers table.
