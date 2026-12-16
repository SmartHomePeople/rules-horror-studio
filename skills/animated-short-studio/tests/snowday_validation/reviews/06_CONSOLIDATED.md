# SNOW DAY Part 1 — consolidated quality-control report

*Produced by Reviewer 5 (creative director) after reading all four other reports. All five ran as independent
parallel subagents, each writing its first pass before any other report existed. **None could play the video or
hear the audio.** Part 1 was already published when this review ran.*

## 1. Scoreboard

| Reviewer | Score | CRIT | HIGH | MED | LOW | Verdict |
|---|---|---|---|---|---|---|
| 1 Retention | 6/10 | 0 | 2 | 3 | 2 | Flag only (no block power) |
| 2 Storyline | 7/10 | 0 | 2 | 3 | 3 | CLEAR |
| 3 Visual QA | 7.5/10 | 0 | 0 | 0 | 3 (minor) | CLEAR |
| 4 Audio/captions | 7/10 (capped, unverified) | 0 | 0 | 7 | 2 | CLEAR (conditional on a 192 kbps re-measure) |
| 5 Creative director | 6.5/10 | 0 | 2 | 3 | 2 | Decision (§4) |

**0 CRITICAL.** Raw HIGH count 6, merging to 4-5 distinct issues. The average (6.8) cancels nothing and blocks
nothing; scores and blocks are separate axes.

## 2. Convergence (independent, unseen by each other)

1. **The vote leans to B — three reviewers (R1 HIGH, R2 MEDIUM, R5 HIGH).** Strongest signal in the report. The
   on-screen text is from "Theo" and says the real Theo is still outside. R5 also flagged the published caption
   pointer and the extra pulse on B; R1 saw the B pulse independently. R2 and R5 both rate A "plausible but thin".
2. **The Theo-text beat at 0:46-0:52 is read aloud over a static door — four reviewers.** R1 MEDIUM, R2 LOW,
   R3 MINOR (no phone visible; 0.4 s flat freeze at 51.13), R5 drifted here.
3. **The 3 s door hold after "Four." (37.65-40.65) — three reviewers.** R1 MEDIUM, R4 (longest gap, fine only
   if it carries a knock), R5 drifted. Whether a knock or sting fills it is UNVERIFIED by all.
4. **The count has no setup and the phone clue is under-framed** — R2 HIGH (H1, H2) and R5, with R3
   independently noting no phone visible at 46-52 s.
5. **Slack tail** — R1 and R4. R3 treats the card hold and fade as deliberate, so only partial convergence.

Single-reviewer findings: the wide quiet opening frame (R1), the seven caption timings (R4), thin stakes (R5).

## 3. Prioritised correction list

No CRITICAL. Everything is `identified`.

### HIGH

**H-A. Vote leans to B, and A has no counter-clue. (R1, R2, R5)**
Evidence: 0:46-0:52 "Theo" banner, "Don't open the door"; 0:53-1:01 B pulse (sheets 029-030); the POST.md
caption. B is the obvious answer and is also canon, so there is little to argue about.
*Fix now, no re-render:* remove "look at who sent it" from the caption; make the pinned comment neutral.
*Fix next cut:* add one A-favouring beat (a text timestamped after the knocking, or the door voice saying
something only Theo would say). Pulse neither button.
*Owner:* `ep01/POST.md` now; shot list and `OUTLINE.md` next cut.
*Verification:* compare the first 50 vote comments. An 80/20 split or worse confirms it.

**H-B. The fourth snowman has no countable setup. (R2 H1, R5)**
Evidence: n8 "again" at 31.9 s with no earlier count shown; ONE/TWO/THREE captions at 34-36 s over separate
wide night shots; "Four" at 37.04 s. R2 said this drops to MEDIUM if sheet 000 shows a clear establishing shot;
R5's sheets 000 and 004 show none.
*Fix:* one line or caption early ("three snowmen on our street") with a countable shot. Cannot be retrofitted
to the published cut — cover in a pinned comment and plant in Part 2. The spec needs a declared
`three_snowmen_counted_earlier` fact (R2 M2) so the continuity map can see this class of defect at all.
*Verification:* `continuity_map.py` flags the gap before the fix and passes after.

**H-C. The reveal has no distinct carrier. (R2 H2, R3, R5)**
Evidence: at 26.9-27.9 s the phone is a tiny dark object; the 46-52 s text arrives by banner alone; no
phone-in-road cut recurs.
*Fix:* in the re-cut, return to the road with the phone lit by its screen at ~51 s, and light it at 27 s. Fix
the spec actor (R2 M1, M2). *Owner:* shot list, `world.ts` phone prop.
*Verification:* decode frames at 27 s and 51 s and confirm the phone is visible and lit.

**H-D. The opening frame is a wide quiet street. (R1 only)**
0:00-0:02.47, a tiny distant snowman, static 0.67 s; the close-up arrives at 2.47 s.
*Fix:* open on the close snowman, or cut it in at ~1.0 s; start the line at 0.0 s. Magnitude UNVERIFIED
without analytics; R2 and R5 saw no problem here.

**H-E. Stakes are thin — no `4/4 HOME`, no Pip or Mo, one scene of Theo. (R5 only)**
*Fix:* one beat that makes Theo likeable before he is lost, or restore the survivor counter.
*Owner:* `SERIES_BIBLE.md` decision; Part 2.

### MEDIUM
- **M-1.** Theo text read aloud over a static door, 0:46.4-0:51.6 (R1, R2, R3, R5). Drop the read-aloud or keep
  it as a stinger; cut to June's face then the silhouette; add a slow push; give the 51.13 freeze a drift.
- **M-2.** 3 s hold after "Four." (R1, R4, R5). Add a knock at ~39 s and a small shadow shift; pull t3 forward
  to ~39.6 s.
- **M-3.** Slack tail (R1, R4). Trim the VO; end on the last knock; remove the 1:01 black.
- **M-4.** Seven captions under 4 frames (R4). "three." at 35.63 s (20 ms) is the one that matters; "yeah." and
  "we" show 0 ms. Fix in the caption builder (minimum 4-5 frames). Verify by re-running caption QA.
- **M-5.** Spec mis-declarations (R2 M1, M2): wrong actor on `reveal`, narrator lines declared as June,
  `phone_in_snow` time.
- **M-6.** Silent hold before June's first line, 0:04.6-7.0 (R1). She repeats the card's rule; start her line
  near 5.2 s or give her a new fact.
- **M-7.** Narrator narrates the picture — "They ran", "Theo didn't", "She knew that voice" (R5). Cut at least two.

### LOW
June echoes the banner (R5); the noon→dusk→night jump (R2); a possible lighting pop at 25.6-25.9 s, UNVERIFIED
(R3); the clipping flag is likely AAC overshoot, re-measure the 192 kbps deliverable (R1, R4); the 13.3, 16.5
and 27 s gaps with sheets unopened (R1).

## 4. Decision: FIX AND RE-REVIEW

- **Do not repost Part 1.** It is live and no reviewer found a CRITICAL, so nothing justifies pulling it.
- **Patch now, off-video:** the caption and pinned comment (H-A), plus a reply noting the three snowmen at noon
  and the phone in the road (H-B, H-C).
- **Re-cut:** the unrendered shot fixes already committed (reframed no-footprints shot, June's shout push,
  shadow cut) are not in the published version. Fold H-A to H-D and M-1 to M-4 into that render.
- **Re-review scope:** timing and order change, so re-run all five. Minimum R1, R3, R4, plus R2 if H-B or H-C
  change shot order.

## 5. Accepted exceptions

The creative director cannot override any block and is not overriding anyone: **R2, R3 and R4 all returned
CLEAR.** A CRITICAL can never be an exception, and there is none.

Proposed exceptions for HIGHs shipping unfixed in the published cut: **H-B, H-C, H-D.** Reason in writing: the
video is live, none breaks continuity, and none can be retrofitted to a posted video; mitigated by the pinned
comment and Part 2. **These require the owner's agreement before they count as accepted.** H-A is not excepted
because it is partly patchable now. H-E carries to Part 2.

## 6. What to do for Part 2

- **Make the vote honest.** A counter-clue for the other side, a neutral caption, no pulse on one option, and
  the decisive fact not readable straight off on-screen text.
- **Set up before payoff.** Establish counts and key props early and visibly, and declare them in the spec.
- **Plant the canon.** Put the coal-eyed snowman near June's door early. Its presence and head turn at the end
  of Part 1 are UNVERIFIED, yet `OUTLINE.md` depends on both. Plant the truncated Mum rule so "unfinished" is true.
- **Give the viewer a reason to care:** a survivor counter, or a Theo beat.
- **Balance the branches.** A is the stronger horror episode and B is the likelier winner, so plan B to be as
  memorable. Its dawn image (Theo's cap under the snowman's arm) is the right start.
- **Add one memorable image:** a one-frame head turn from the coal-eyed snowman under the final card.

## 7. Known limitations of this review

- **Nobody heard the audio.** Voice quality, narrator depth, ducking, SFX and music are UNVERIFIED by all five.
  R4's audio judgement rests on measurement and transcript timing. Whether the 3 s gap holds a knock is unknown.
- **Nobody played the video.** Motion judgements come from stills and metrics.
- **Sheet coverage was partial.** R1 opened 6 of 31, R2 8, R3 7 plus 3 decoded frames, R5 10. R3 states 24 of
  31 sheets rest on metrics alone. R2's unseen sheets could change H-B's severity.
- **The CLEAR verdicts cover only what was inspected.**
- **No audience data.** The review ran after publishing; H-A is untested against real comment counts.
- **The review copy is 64 kbps.** Clipping and ducking judgements depend on re-measuring the 192 kbps
  deliverable and on having the stems.
