# why/ep01 consolidated review, ROUND 2 (third full render: 64.0 s, -14.3 LUFS, TP -3.3)

Five independent Sonnet subagents in parallel, on the newest render, each verifying the round-1 items in its own domain
against this render. Narration text unchanged by the owner's decision. Audio judgements are by measurement only; nobody listened.

## Scoreboard
| # | Reviewer | R1 | R2 | C/H/M/L | Block |
|---|---|---|---|---|---|
| 1 | Retention | 6 | 7 | 0/1/3/2 | no |
| 2 | Storyline (fact + turn) | 6 | 7 | 0/1/2/2 | no |
| 3 | Visual QA | 5 | 5 | 0/2/2/3 | **YES** |
| 4 | Audio / captions | 7 | 7.5 | 0/0/2/2 | no |
| 5 | Creative director | 6 | 6 | 0/2/3/2 | no |

**Release decision: BLOCKED by Reviewer 3 (cut count and seam look). This is the second round on the same HIGH, so per
the protocol I am escalating to you instead of looping again.**

## Fixed and verified on this render
- Calendar day circle removed (3 reviewers decoded it). Brochure W111 / 1959 / SAFETY BODY is legible. 1952 calendar legible.
- All numbers and prop text sourced; arithmetic re-derived (196.7 g, 19.7 g, 10x distance = 1/10 force); no overlay cards; boss never voiced.
- Hook now shows a lifting, ribbed, tilting bonnet from ~1.0 s (was tint and puffs).
- Numbers board fully legible, nothing cropped, magenta vs yellow bars; elephants larger.
- Audio: sfx now sit 10-14 dB under the voice at "stops" and "three" (measured); closing line margin +8.5 dB; 0 clipped samples; BÉLA BARÉNYI accents; shortest caption on screen 0.28 s; captions moved from y 1560 to 1480.
- Ending now reads as two cars and orange crew cards; no CTA, mid-word on "should", black.

## Still open (prioritised)
| # | Sev | Reviewer | Issue | Fix | Owner |
|---|---|---|---|---|---|
| 1 | HIGH (BLOCK) | Visual | **Cut count.** Sets 400 units apart in fog, so nothing passes through the frame in transit: six seams (3.45, 11.82, 22.22, 29.42, 48.98, 57.15 s) are 3-8 featureless cream frames, i.e. jumps hidden by a flash. Reviewer 3's count: 1 true cut + 6 fog-bridged jumps = 7 changes vs spec 1-4; only 3 seams (14.27, 18.93, 35.78) are genuine continuous moves. **Reviewer 5 disagrees:** counts 2 cuts (0.8 s and the black), treating the fog seams as whips. I side with Reviewer 3: a viewer sees a flash and a new scene. | Merge sets into shared lots (street+office, track+lab+show) so the whip crosses real geometry, or keep the ground/horizon continuous between sets. This is a restructure of story.ts and world.ts. | story.ts, world.ts |
| 2 | HIGH | Retention, Dir | Hook still reads as a bonnet flipping up, not a drinks can folding. Can prop appears late (3.3 s). | Squash nose in z with accordion ridges over ~0.8 s; bring the can in earlier. | world.ts |
| 3 | HIGH | Dir, Story | Ending colour logic inverted: pink (violent) on the folded car, yellow (easing) on the intact one; last push ends on an empty yellow slab; fold barely visible. I had set pink on the tank deliberately (its driver is hurt) and yellow on the W111, but the reviewers read the car carrying the crush as the one that should be yellow and visibly folded. | Fold the W111 visibly to the windscreen and tint it yellow; rigid car magenta; end the push on both noses. | world.ts, story.ts |
| 4 | HIGH | Retention | 36-48 s is one board for ~12 s with the heaviest numbers; no new visual after ~41.5 s. | Push through the board into the cutaway nose; squash magenta to yellow on "Give it 50 centimetres". | story.ts, world.ts |
| 5 | HIGH | Story | Second half of the turn (the nose shortening to stretch the stop) is not visible at 29.4-34 s: bare chassis, puff, no collapse. | Visible nose shortening with the cabin staying blue. | world.ts |
| 6 | MED | Story, Retention | Board says "≈ 200 g" and "≈ 20 g"; "g" is never explained; a lay viewer reads grams. | Relabel "x body weight" or add a body icon. | world.ts |
| 7 | MED | Dir, Retention | Elephants float in sky with no person under them; "on you" has no "you". | Stack them on the driver card. | world.ts |
| 8 | MED | Dir | W111 is the same boxy truck as the 1952 cars; no fintail silhouette. | One distinct low sedan body. | world.ts |
| 9 | MED | Visual | Velocity kink at 40.83-40.90 s on the board shot; captions cross prop posts at 40.8, 51.5, 53.5 s; white caption on white floor at 43.5 s. | Smooth that key; stronger outline. | story.ts, Why.tsx |
| 10 | MED | Audio | qa_audio still lists n6 (+6.1 dB) and n7 (+7.6 dB) as thin. Possible over-ducking makes the thuds inaudible (UNVERIFIED by ear). | Listen and tune. | make_bed_why.py |
| 11 | LOW | Retention, Visual, Dir | Static hold 0.73 s at 10.53 s (and 0.47 s at 6.73 s) against the 0.6 s limit. | Slow push on that key. | story.ts |

## Disagreements worth knowing about
- Cut count: Reviewer 3 (7 changes, BLOCK) vs Reviewer 5 (2 cuts, FIXED). Reviewer 3 decoded both sides of every seam.
- Ending: the colour scheme I chose was read as inverted by two reviewers.

## Not verified
Audio by ear; phone-size legibility; DPMA poster, Mercedes timeline and elephant masses (search summaries only); frames between sampled points.
