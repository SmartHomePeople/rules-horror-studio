# Round 2 - Reviewer 2, Storyline & continuity
SCORE 7/10. CRITICAL 0, HIGH 1, MEDIUM 2, LOW 2. BLOCK: no.

## FIX VERIFICATION
| Item | Verdict | Evidence (decoded frames) |
|---|---|---|
| Calendar highlighted day (3.5-8 s) | FIXED | Frame 2.8 s and 4.5 s: 1952 header, plain 1-31 grid, no highlighted/circled day. world.ts calendarTex has no highlight code. (Grid has no month name; harmless.) |
| Board blocks read as distance not force | PARTLY | 38-44 s: magenta filled box (5 cm) vs thin yellow bar (50 cm), now labelled with g values and colour-matched numbers. Big magenta/small yellow now reads as big force vs small force, but the box/bar are unlabelled shapes and a viewer can still read them as stop length (short fat vs long thin is ambiguous). No legend. |
| Crumple car colour: yellow = easing | PARTLY | 30.6 s: body card/cabin floor magenta, car frame blue. 31.6 and 33.0 s: driver body card turns yellow, cabin stays blue. Magenta -> yellow is visible on the character and floor, so the code is there, but only on a small card; the car itself stays blue, so "yellow = easing" is carried by one shirt. |
| Nose crush visibly shown | NOT FIXED (weak) | 30.6-33.0 s: the nose is a bare chassis with small crinkled parts and a puff at the wall; no clear collapse of the front toward the cabin. The line "gave the front room to crush" lands on narration, not picture. The 0.8-3.3 s macro shows the can-fold intent but at thumbnail/size 1.5-2.8 s only a wing/bumper is shown, hard to read as crushing. |
| Board brochure legibility | FIXED | 51-53 s: "W111 / 1959 / SAFETY BODY" plus soft/rigid/soft strip, readable at 360 px width, large on second frame. All sourced in SCRIPT.md. |
| Ending vs brief | PARTLY | 57-63.5 s: ends on "should", hard, no CTA, one narrator, crew card faces worried. But the pink car (violent stop) looks long and unfolded; the yellow car in the foreground is the one with a visibly cut-down nose. Brief: one folds to the windscreen, one barely marked. Which car is which is not clear; the pink/yellow data colours point the wrong way if pink = the crumpled one. Also 3 frames black at the end (QA: near-black 3 frames at 63.77): minor vs "ends on the final image". |

## Findings
1. HIGH, 29.4-34 s: the turn depends on seeing the nose crush stretch the stop; picture does not show the front collapsing. The viewer gets "speed of the stop hurts" from narration plus the driver-card slide at 25-30 s (good: driver face goes shock, car pink) but the crumple half rests on colour alone. Fix: story.ts / world.ts - render the nose visibly folding to ~half length over the stop during T_CRUMPLE_HIT..+1 s with the cabin staying blue; keep it on screen for "stretching the stop". Owner: world.ts.
2. MEDIUM, 57-63 s: ending car roles ambiguous (see above). Fix: world.ts - make the crumpled car visibly shortened (hood at windscreen) and the intact one barely marked; recheck data tint. Owner: world.ts/story.ts.
3. MEDIUM, 36-45 s: board g blocks unlabelled; "g" never explained (narration says "20 times your body weight"; board "20 g" is correct but a layperson may not know g). Fix: add "x body weight" line on the board or drop the "g". Owner: world.ts boardTex. Not factually wrong.
4. LOW, 38-45 s: three elephants float above the board over "five centimetres"; they read as a prop for the 5 cm side only if the viewer connects them. OK, but they hang in the sky. Owner: world.ts.
5. LOW, 4-8 s: calendar shows a 31-day grid with no month, unsourced but not a claim.

## Facts check
- 50 km/h = 13.89 m/s; v^2 = 192.9. 5 cm: a = 192.9/0.10 = 1929 m/s^2 = 196.7 g (board "≈200 g" OK). 50 cm: 192.9/1.0 = 19.7 g ("≈20 g" OK). Ten times distance = one-tenth mean force: correct (work-energy), mean-force model only.
- "Three elephants": 196.7 x 75 kg = 14.8 t, about 3 Asian elephants; SCRIPT.md flags it as assumption-dependent; acceptable as a simile.
- 1952, patent Nr. 854 157, title text, 1959, W111, "safety body", rigid middle / crumple ends: all sourced in SCRIPT.md. Mercedes DPMA sources "not read directly" per SCRIPT.md - still open before publishing.
- Boss: visual only, never voiced (frame 20 s angry boss card). The boss's frown reads as "it sounds backwards": setup/payoff OK. Illustrative, not claimed as fact.
- Props text all sourced; no extra text found on props. No overlay cards.
- Narration unchanged; "most people thought" present in lines_timed.json n2. Single voice (af_heart).
- The turn: speed of stop hurts is delivered by n6 + magenta driver (25-30 s) + n8 and the board; the board and n10 close the loop well.

## UNVERIFIED
Contact sheets only seen via my own 360-480 px decodes at selected times (0.4, 1.5, 2.8, 4.5, 6.5, 9, 13, 17, 20, 25-63.5 s); I did not check every frame, did not verify the 0.8-3.3 s macro at full resolution, did not check the black tail beyond QA, and did not view the camera-motion metrics. DPMA / Mercedes primary sources not opened.
