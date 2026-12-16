# why/ep01 consolidated review (render: second full render, 63.6 s, -14.3 LUFS, TP -3.4)

Run method: five **independent Sonnet subagents** in parallel (not sequential passes), each given only its own
reviewer file, the standards, the QA output and the render. Each wrote its report before any consolidation. The
storyline reviewer was told its job here is the FACT holding up and the TURN landing, not a vote.
None could listen to audio; audio verdicts come from measurement and decoded frames, not by ear (UNVERIFIED by ear).

## Scoreboard
| # | Reviewer | Score | C/H/M/L | Block |
|---|---|---|---|---|
| 1 | Retention | 6 | 0/2/3/2 | no |
| 2 | Storyline (fact + turn) | 6 | 0/2/3/3 | no |
| 3 | Visual QA | 5 | 0/1/2+/1 | no (HIGH caps at 5) |
| 4 | Audio / narration / captions | 7 | 0/0/3/4 | no |
| 5 | Creative director | 6 | 0/3/4/3 | no |

No CRITICAL, no block. Several HIGHs are unresolved. **Decision: FIX AND RE-REVIEW** (not ship).

## What held up (all reviewers agree)
- **The fact holds.** Arithmetic re-derived independently: 50 km/h = 13.89 m/s; 5 cm -> 196.7 g, 50 cm -> 19.7 g; 10x distance = 1/10 force is exact; "three elephants" holds for ~75 kg. No unsupported spoken number or prop number (except finding 2 below).
- Ends mid-sentence on "should", hard to black, no CTA/vote/question. One narrator voice. 191 words, 63.6 s. Text on props only.
- Camera moving in 97% of frame gaps, longest static hold 0.43 s, no frozen runs, no one-frame anomalies.
- Audio: -14.3 LUFS, TP -3.4, 0 clipped samples, no digital silence, hiss margin +32 dB.
- Best beat per director: the worked-example board (magenta 200 g vs yellow 20 g) reads in under a second.

## Prioritised corrections
| # | Sev | Who | Where | Issue and evidence | Fix | Owner file | Verify |
|---|---|---|---|---|---|---|---|
| 1 | HIGH | Dir, Story, Retention | 0:01.5-3.4 | Hook promises a can-crush; frames show tint and puffs, no legible fold of the wing. | Start squash near 0.4 s, deeper accordion ridges, hold the can on "drinks can", puffs behind not over the nose. | story.ts, world.ts | decode 1.0-3.4 s on new render |
| 2 | HIGH | Dir | 3.5-8 s | **1952 calendar has day 18 circled.** I added it; SCRIPT.md says no specific day is used because sources disagree. An unverified claim on screen. | Remove the circle. | world.ts `calendarTex` | decode 5 s |
| 3 | HIGH | Dir, Retention, Story | 56.8-63.4 | Ending image muddy: two similar blue-grey cars, three crew cards overlapping; folded vs intact does not read. | Clean two-car comparison, distinct colours, spread crew, tint the wreck, push on the intact car. | story.ts, world.ts | decode 57-63.3 s |
| 4 | HIGH | Retention | 35.4-48.2 | Numbers section is one board for 12.8 s, values cropped, elephants tiny. | Reframe so both values are legible; bigger elephants; cut back to the crumple car between values. | story.ts, world.ts | decode 36-47 s |
| 5 | HIGH | Story | 35-48 | Narration mixes units (elephants for 5 cm, "20 times your body weight" for 50 cm); "g" never explained; small magenta square vs long yellow bar reads as distance not force. | Same unit for both cases; invert block sizes (big magenta, small yellow). **Narration change: needs owner's OK.** | lines.json, world.ts | re-read n9 on board |
| 6 | HIGH | Visual, Dir | whole film | **Cut count.** Reviewer 3 decoded both sides of every seam: 10 real position cuts (0.80, 3.46, 11.63, 14.07, 18.74, 22.03, 29.05, 35.41, 48.61, 56.77) against the brief's 1-4. The whips hide them but do not make them camera moves. Director counts ~9 visible edits. qa_video.py reports 10 "hard cuts" too, so this is not a tool artefact. **I should state this plainly: the brief's cut rule is not met.** | Merge sets so fewer seams: e.g. rigid and crumple tests in one set, office model + engineer in one set; make remaining seams real camera moves through adjacent sets, or crossfades. | story.ts, world.ts | qa_video cut count + decoded seams |
| 7 | MED | Story, Visual | 31-33.5 | Crumple car is blue, yellow "easing" appears only on the board; the colour device is not established on the car. | Tint the crumple car body/cage toward yellow during the long stop. | world.ts | decode 30-34 s |
| 8 | MED | Audio | 23.5-23.9, 39.2-39.6 | Impact (+0.7 dB at elephants, -5.5 dB word-level at "stops") sits on key words. | Duck bed 3-4 dB extra, soften elephant thud ~4 dB. | make_bed_why.py | qa_audio per line |
| 9 | MED | Audio | line gaps | 9 of 12 boundaries only 0.10-0.14 s. | +0.25-0.35 s before n3 and n7 (run time has room up to 65 s). | lines.json, voice | re-time |
| 10 | MED | Story | 33-35 | "The faster you stop, the harder the hit" reads as car speed. | "The quicker the stop..." **Narration change: needs owner's OK.** | lines.json | re-read |
| 11 | MED | Dir | 22-29 | Empty street ~1 s before the car; tight side view of the cabin hard to parse. | Car in earlier; wider on impact. | story.ts | decode 22-24 s |
| 12 | MED | Visual | seams | Whips read as cream flashes, not directional smears. | Directional blur/stronger pan. | Why.tsx | decode seams |
| 13 | MED | Story | 3.5-8 | Calendar cropped to "52" at some frames; W111/1959/SAFETY BODY brochure not legible in any decoded frame. | Frame the calendar whole; bring the brochure into frame. | story.ts | decode |
| 14 | LOW | Dir, Visual | captions | Words under 0.12 s ("a", "the"); no accent on BÉLA BARÉNYI; overlap with props at ~40 s and ~63 s; caption y=1560 may sit under Reels/TikTok UI. | Merge function words; check diacritics; raise captions slightly. | Why.tsx | decode |
| 15 | LOW | Dir | 48-56 | W111 reads as a boxy truck, Barényi appears only ~9 s before the end. | Add fins/shape; bring Barényi in earlier. | world.ts | decode |

## Not raised (judged false positives)
qa_captions.py's 9 HIGH and 20 MEDIUM items: it assumes one caption word per spoken word and compares digits with spelled-out numbers; our captions are 1-3 word phrases. Reviewer 4 checked against frames and raised none.

## What was not verified
- Nobody listened to the audio; naturalness, pronunciation and how the cut-off on "should" sounds are UNVERIFIED by ear.
- Phone-size reading speed judged from stills only.
- Reviewers decoded roughly 35-40 full-size frames each and viewed a subset of the 32 contact sheets; some contact sheets were inferred from QA figures only.
- Sources not opened directly: DPMA poster, Mercedes timeline, elephant masses (search summaries only).

## Release decision
FIX AND RE-REVIEW. Items 1-6 are the blocking set for me; 5 and 10 change the narration and need your word.
