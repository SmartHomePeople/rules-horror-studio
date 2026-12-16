# Round 2 — Reviewer 5, Creative director — why/ep01 "THE MAN WHO BUILT CARS TO BREAK"

SCORE 6/10. Counts: CRITICAL 0, HIGH 2, MEDIUM 3, LOW 2. BLOCK: no.

## First pass (cold, from decoded frames)
Clear, tidy explainer with one voice and one readable idea (rigid cage, soft ends, longer stop = less force). The hook does not hit: the "nose built to crush" shot is a bonnet flipping up, not a can folding. The middle (office, rigid vs crumple crash, driver card, magenta/blue tint) is the strongest part and the data colours read. I drift at the numbers board (elephants hover in empty sky) and at the end, where the image is sad crew faces and a yellow door slab, not a payoff for "how they should".

## FIX VERIFICATION
| Item | Verdict | Evidence (this render) |
|---|---|---|
| Hook promise (nose fold) | PARTLY | Decoded 0.0-0.9 s car, 1.5 s macro, 2.0-2.9 s: the red front panel rises upright and recolours orange, with a faint crease under the bumper. Reads as a hood flap, not a drinks-can crush; no crumple deformation of the nose. |
| Unsourced highlighted day on 1952 calendar | FIXED | Decoded 3.7, 4.2, 4.8 s: calendar shows a 1952 header and plain 1-31 grid, no highlighted day. |
| Muddy ending | PARTLY | Decoded 57.3-63.8 s: two cars at a wall, pink car with a small nose bulge, yellow car large in the foreground, three crew cards with sad faces clustered at the pink car, then push onto a plain yellow slab, hard black at 63.8. Cleaner than before, but crew do not "run to the intact one" as scripted, and the pink car's fold is barely visible. |
| Numbers beat | PARTLY | Decoded 38-47 s: WORKED EXAMPLE board is legible (50 km/h, 5 cm magenta block = ≈200 g, 50 cm yellow bar = ≈20 g). Colour carries the data. But the three elephants float in sky above the board, are toy-like (wheel feet), and do not "sit on" anything. |
| Cut count | FIXED | QA lists 10 "hard cuts", but decoded 29.2-29.7, 40.8-41.3, 48.8-49.0, 57.0 are whips through a pale-sky frame. True hard cuts: 0.8 s (mid shot to macro) and the black at 63.8 s. 2 cuts, inside 1-4. |
| Boss pacing | FIXED | Boss is a picture only, no voice. Decoded 20 and 21 s: grumpy card, pushed toward his face on "designed to fall", about 2 s. Reads as a scene, narrator in control. |
| W111 shape | NOT FIXED | Decoded 44, 47, 50, 52 s: the "W111" is the same boxy blue truck with a ribbed bonnet as the 1952 cars, on a plinth, identified only by the sign prop. No fintail or sedan silhouette. |
| Barényi late entrance | FIXED | The engineer card (glasses, moustache) is decoded at 12.5 and 15 s at the patent desk, so the name at 54.9 s is a payoff to a character the viewer already knows. Decoded 55 and 56.5 s: his face fills the frame as the name is said. |

## New findings
1. HIGH, 2.0-2.9 s, hook payoff still weak. The brief says a macro of the front wing folding. What is on screen is a flat panel rotating up, colour shifting red to orange. No crumpling, no concertina, no can. The scroll-stop beat is the weakest picture in the film. Fix: story.ts / world.ts, fold the nose in sections (squash scale in z plus accordion ridges plus dust puff) over about 0.8 s, hard on the magenta flash.
2. HIGH, 57-63.8 s, ending colour logic and payoff. Pink (magenta = violent stop in this film's own code) is used for the car with the crumple bulge, and yellow (easing) for the intact one, which inverts the colour language set up at 24-34 s. The last push ends on an empty yellow slab, so the final image says nothing. Fix: story.ts / world.ts, tint the crumpled car yellow with a visibly folded nose, tint the rigid one magenta, end the push on the folded nose or the crew relief face, not the door.
3. MEDIUM, 38-47 s, elephants float unattached above the board and read as toy cars. Fix: world.ts, stack them visibly on the driver card or the board, grey bulk with tusks, slight squash.
4. MEDIUM, 44-52 s, W111 is the generic truck. Fix: world.ts, one distinct body (low sedan, fins, bigger glass) for the 1959 hero car.
5. MEDIUM, 10.53 s, QA reports a 0.73 s static hold (also 0.47 s at 6.73 s), over the 0.6 s limit. UNVERIFIED visually; relying on video_qa.txt. Fix: story.ts, add a slow push there.
6. LOW, 3.3-3.6, 29.4, 41.0, 49.0: whips pass through a blank pale-sky frame that reads as a flash, not a travel. Fix: story.ts whip overlay, blur streaks plus scene content.
7. LOW, 52 s and 55 s: caption "THE W111" and "IN 1959" collide with sign and bright backdrop; the 1959 caption sits on a near-white frame and is hard to read. Fix: Why.tsx, a slightly stronger outline.

## Spec match
Format correct: no vote, CTA or outro; one voice; ends mid-word "should" on black; props carry text; captions 1-3 words small bottom-centre; cuts 2; camera moving in 94% of gaps per QA. Narration not criticised (owner decision). Numbers: arithmetic in SCRIPT.md checked, 196.7 g and 19.7 g consistent with the board; "three elephants" is flagged assumption-dependent in SCRIPT.md, acceptable.

## Opportunity
Let the hook crush audibly and visibly, and bring it back: end on the same nose, now folded, with the driver card unharmed in the cell. That closes the loop between the first and last frame.

## UNVERIFIED
Audio and sound design (no listening); the 0.73 s static hold (QA only); the 1959 calendar (not seen in my decoded frames); frame-by-frame smoothness between my sampled points.

## What I verified
Decoded about 48 frames with ffmpeg across 0-63.8 s (hook, calendar, office, crash, board, W111, ending), read SCRIPT.md, lines_timed.json, video_qa.txt, story.ts headers. Did not open other reviewers' reports or run renders.
