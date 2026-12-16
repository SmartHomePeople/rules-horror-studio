# Reviewer 2 - Storyline and continuity (why/ep01)

SCORE 6/10
CRITICAL 0 | HIGH 2 | MEDIUM 3 | LOW 3
BLOCK: no (no contradiction, no knowledge violation, no number wrong; but the turn does not land visually, see H1/H2)

## Findings

H1. HIGH, 0:01-3.4, 29.0-35.3, 56.8-63.3. The nose crushing is never visibly shown, so "the crumple stretches the stop" is carried by narration alone.
Evidence (frames decoded): 2.5 s, 2.9 s, 3.2 s show an orange-to-red car front with white puffs, no fold, no shortening, no can-like collapse. 30.3/31.5/32.3/33.2 s show the blue crumple car beside the wall with a puff and a smiling driver, the nose cut off at frame edge, no visible shortening or distance. 58-60.5 s two cars and a crew: neither car clearly reads as "folded to the windscreen" versus "barely marked".
Why: the film's thesis is "front crushes, stop stretches". The viewer hears it (n7) but never sees nose length consumed. The hook line "crush like a drinks can" is not paid off on screen.
Fix: story.ts / world.ts. Hold one clear crush beat on n1 (nose visibly collapses to ~60% length) and on n7 show the nose shortening while a distance marker or the driver card eases; make the ending pair unambiguous (one car visibly shortened).

H2. HIGH, 35.4-48.2, number board vs narration. The 5 cm vs 50 cm comparison mixes units and the board's data encoding invites misreading.
Evidence: board (frames 35.5-41.9 s, 43 s, 44.5 s, 46.5 s) reads "5 cm = approx 200 g" (magenta) and "50 cm = approx 20 g" (yellow). Narration says "three elephants" for the 5 cm case and "20 times your body weight" for the 50 cm case. "g" is never explained; the elephant prop sits only on the 5 cm side; no body-weight equivalent is given for 5 cm (approx 200x) or elephants for 50 cm (about 0.3). The viewer cannot see the tenfold relation that n10 then states. Also the magenta swatch is a small square and the yellow a long bar, which reads as distance rather than force and inverts the "bigger = worse" intuition.
Fix: n9 in lines.json: use one unit both times ("about 200 times your body weight ... about 20 times") or elephants for both ("three elephants ... a third of one"). Keep the board in g but add "x body weight" or drop g. Make the magenta block large and the yellow small.

M1. MEDIUM, 33.3-35.3, n8 "The faster you stop, the harder the hit." Ambiguous with car speed (the next line is "At 50 kilometres an hour"). The true statement is the shorter the stopping distance/time, the harder the force. The film shows a calm driver close-up during this line (frame 34.0-35.0 s), not a stop.
Fix: reword to "The quicker the stop, the harder the hit." or "The shorter the stop...". lines.json plus the shot under it.

M2. MEDIUM, 29-33, colour code. SCRIPT says magenta to orange to yellow ramp for the crumple stop. On screen the crumple car body is blue and the driver smiles; the yellow easing appears only on the board (35 s on). The rigid car snaps magenta at 23.6 s correctly. Colour data is therefore half-set-up: magenta is established, yellow's meaning arrives on the board without a prior visual. Fix: ramp body tint magenta to yellow on the crumple car (story.ts / world.ts).

M3. MEDIUM, 5.0-12.5 and 49-54, props. 1952 on the calendar is cropped to "52" (frame 6 s) and the "W111 / 1959 / SAFETY BODY" brochure and 1959 calendar are not legible in any frame I decoded (51 s, 52 s, 55 s show the plinth car only). Setup of the two dates relies on narration and captions. Not wrong, just unsupported by the picture. Fix: one clean readable frame of each prop.

L1. LOW, n5 "Half a car designed to fall apart." Front plus back is not "half" of any sourced measure; rhetorical. Suggest "Both ends of a car designed to fall apart."
L2. LOW, n1 "He designed a car". Sources support patent (DE 854 157, 1952) and the 1959 W111 as the first model using it; "designed a car" is loose. Defensible as storytelling; "designed a car" could become "designed a nose".
L3. LOW, boss visual (15-21 s). Angry bald boss reads as a recorded reaction. SCRIPT.md already flags it as illustrative and unsourced; owner approved keeping. No change needed unless owner wants it cut.

## Ending (brief check)
Narration stops on "should" (63.346 s, n13). Final decoded caption "EXACTLY HOW THEY" (62.9 s); the word "should" is not captioned (my reading of the 62.9 s frame and caption list; the last frame set is black from 63.37 s, 3 near-black frames per video_qa). Mid-sentence and hard: PASS. No CTA, no vote, no question: PASS. Only issue is that the last image (crew beside intact and folded cars) is the weak picture noted in H1.

## What I verified
- Word count: n1-n13 sum 191 (14+20+7+19+10+24+15+8+30+7+11+5+21): inside 190-200. Duration 63.6 s: PASS.
- Physics, redone by hand: 50/3.6 = 13.889 m/s; v^2 = 192.9; a = v^2/2d: d=0.05 m gives 1929 m/s^2 = 196.7 g; d=0.50 m gives 192.9 m/s^2 = 19.7 g. Ratio exactly 10, so "ten times the distance, one-tenth the force" is correct under constant deceleration. 197 g x 75 kg = 14.8 t, about three 5 t elephants (African bull ~6 t gives 2.5; fine as "like"). 19.7 g = "around 20 times body weight": correct. Board "approx 200 g / 20 g": correct to rounding.
- Caveat the film does not say but the board partly covers: 5 cm and 50 cm are hypothetical (board is headed WORKED EXAMPLE, visible 35.5-48 s); real crashes are not constant deceleration and belts/airbags change the occupant's stop. Acceptable for an explainer; SCRIPT.md records it.
- Dates and attributions against SCRIPT.md sources: 1952 (patent grant, day not used), 1959 W111 debut, rigid middle with crumple front/rear, "opinion that had prevailed" now "most people thought" (owner-approved wording), Barenyi at Mercedes. No unsupported number is spoken. The "most people" quantifier is looser than the source (engineers' opinion): LOW, accepted by owner.
- Order/causality (continuity.json): hook, era, opposite, backwards, physics (body keeps moving), hurt, longer stop, example, W111; each delivers before it is required. No knowledge violations. Boss reacts only after "It sounds backwards" lands (frame 19.5 s ok).
- Turn (a): "the car stops, you don't" lands: rigid car goes magenta at 23.6 s and the driver is screaming at the wheel at 25.5-27 s (frames viewed). Turn (b): "stop speed not the impact hurts" lands only through n7 narration and the board; the crushing nose is not visible (H1). Net: a viewer will get the idea from the audio and the board, but less from the picture than the format promises.

## UNVERIFIED
- Elephant mass and 75 kg occupant: only SCRIPT.md's own (search-summary) sources; I did not independently open them.
- DPMA poster and Mercedes timeline were not read directly (SCRIPT.md itself says so). Patent number and prop text not independently checked.
- I decoded about 35 frames, not every frame; the 12-20 s office section and the 36-49 s elephant/board section between sampled times were seen only at the sampled frames.
- Brochure prop text at 49-54 s: not seen legibly.
