# Snow Day validation

The skill tested against a real, finished, already-published episode: **SNOW DAY Part 1**, 61.6 s, 1849 frames,
commit `9b025d1`, review copy `out-shared/SnowDayEp1_preview.mp4`.

The point of this test was not to flatter the skill. It was to find out whether the measurement tools produce
true numbers, whether the five reviewers can independently find real defects in their own domains, and whether
they avoid inventing defects that are not there.

## How it ran

Five genuinely independent parallel subagents, one per reviewer, each given only its own `REVIEWER_*.md`, the
production standards, and the QA output it needed. None saw another's report before writing its own. The
creative director wrote its first pass cold, then received the other four and consolidated.

**This is stated because the protocol requires it:** these were real parallel agents, not sequential passes.

An earlier attempt on a larger model was cut off by a rate limit before any reviewer finished; those runs
produced nothing and are not part of this result. The completed run used Sonnet for all five.

## What the tools measured

| Tool | Result on the real episode |
|---|---|
| `qa_video.py` | 1849 frames in 19 s. 0 one-frame anomalies, 29 cuts, 3 frozen runs (all accounted for), 6 flicker frames, motion mix still 33% / drift 37% / glide 15% / snap 11%. |
| `qa_audio.py` | -14.3 LUFS, LRA 4.5, true peak -1.3 dBTP, 0 digital-silence runs, hiss margin +30.5 dB, speech coverage 67%, six gaps ≥1.2 s. |
| `qa_captions.py` | 7 caption words under 4 frames; 0 spelling or coverage defects. |
| `continuity_map.py` | 0 critical, 0 high; 1 low (a fact set up and never used). |
| `reference_study.py` | Produced a rulebook from the episode itself: median shot 1.83 s, 28.2 cuts/min, moving 69.5%, luma 0.474, saturation 0.443, ink coverage 0.014. |

### The measurement that changed its own verdict

The first version of `qa_video.py` measured camera motion by translation alone and reported **still 64%,
moving 32%**. Adding separate zoom measurement changed the same film to **still 33%, moving 65%**, exposing
**490 frames of push-in** the first figure had called static.

That is the exact error the reference tutorial made and corrected — its tool said "still 80% of the time" when
the camera was moving in 65%. The corrected tool here lands on the same 65% figure. The lesson is now built
into the tool, which prints the zoom-only count, and into every reviewer file, which tells the reviewer to read
it before calling a shot dead.

### Two false-positive generators found and removed

1. **Phantom cuts.** The first cut detector flagged 76 "unplanned hard cuts", including runs of 11 consecutive
   frames. A cut is a single boundary; a run is a crossfade or a whip. Collapsing runs dropped it to 29 real
   cuts against 25 declared shots.
2. **Fake audio defects.** The first margin check compared each line against the bed *in the gaps* — where the
   bed is not ducked — and emitted **20 lines flagged `<-- FIX`**. That understates the true margin by the
   whole duck depth. The tool now demands stems for a real figure and labels the mix-only number
   `INDICATIVE ONLY`, with no FIX flags. Reviewer 4 independently honoured that and refused to raise defects
   from it.

### Negative test of the continuity checker

To prove the checker is not simply returning "none", Mum's rule-giving event was moved from 4.73 s to 11.0 s,
after June quotes it. The checker caught it:

```
[CRITICAL] 7.03s j1: acts on 'rule_faces' (Mum's rule: never give the snowmen faces)
           but nothing has established it yet
```

That is exactly the defect class the owner reported on an earlier version of this very episode — a character
reacting to a message she had not received.

## What the five reviewers found

| Reviewer | Score | Verdict |
|---|---|---|
| 1 Retention | 6/10 | flag only |
| 2 Storyline | 7/10 | CLEAR |
| 3 Visual QA | 7.5/10 | CLEAR |
| 4 Audio & captions | 7/10 (self-capped) | CLEAR, conditional |
| 5 Creative director | 6.5/10 | FIX AND RE-REVIEW |

**0 CRITICAL. 6 raw HIGH, merging to 5 distinct issues.** Full reports in `reviews/`.

### The headline result: independent convergence

Three reviewers, with no sight of each other's work, independently found the same defect: **the A/B vote has an
obvious answer, which kills the comment section.** Reviewer 1 found it as a retention problem, reviewer 2 as a
story-balance problem, reviewer 5 as a format problem. Two of them separately noticed that the B button glows
more than A.

Four reviewers independently converged on the 0:46-0:52 text-read-aloud beat, and three on the 3 s door hold.

Convergence from independent reviewers is the signal the whole structure exists to produce, and it appeared on
the first real run.

### Did they catch the owner's known complaints?

The brief asked whether the system would find the issues reported repeatedly during production. It was not told
what those were.

| Known complaint | Found? |
|---|---|
| Excessive narration gaps | **Yes** — R1 and R4, with all six gaps timed |
| Rules explained by a static sheet of paper | **Yes** — R1 M4, the held notification card at 4.6-7.0 s |
| Narrating what is on screen | **Yes** — R5 M3 and R2 L2, naming four lines |
| Incorrect event ordering | **Correctly reported as fixed** — 0 violations, and the negative test proves the check works |
| Flickering floors | **Correctly reported as fixed** — R3 triaged all 6 flicker frames and found 5 were false positives, 1 unverified; 0 one-frame anomalies, which is the z-fight signature |
| Phone interactions not shown | **Yes, and refined** — R3 confirmed the phone IS visible 7-21 s but is NOT visible 46-52 s, a gap nobody had noticed |
| Weak voting clues | **Yes** — the three-way convergence above |
| Static sequences / excessive holds | **Yes** — R1, R3 and R5, with timestamps |
| Constant background white noise | **Correctly reported as absent** — hiss margin +30.5 dB |
| Robotic voices / too-deep narrator | **Honestly marked UNVERIFIED** — R4 could not hear it and said so rather than guessing |

No issues were artificially inserted to demonstrate detection.

### Did they find things nobody had found?

Yes, and this is the strongest evidence the system is worth running:

- **The fourth snowman has no countable setup.** "She counted the snowmen again" points to an earlier count
  that never happens on screen. (R2 HIGH)
- **The reveal has no distinct carrier** — the phone in the road is a tiny dark object at 27 s and never
  returns, so the clue that the text came from Theo's phone rests entirely on a small banner header. (R2 HIGH)
- **The phone is not visible during the 46-52 s reading beat**, though it was fixed for the earlier scenes. (R3)
- **Seven caption words under 4 frames**, two of them at literally 0 frames, including "three." in the counting
  beat. (R4)

### Did they police themselves?

- **Reviewer 3** stated exactly which 7 sheets it viewed and which 3 frames it decoded, then wrote that 24 of
  31 sheets rested on metrics alone. It dismissed 5 of 6 flicker flags as false positives rather than banking
  them as findings.
- **Reviewer 4** capped its own score at 7 because it could not hear the audio, put every delivery question in
  an UNVERIFIED section, refused the indicative margin figure, and correctly diagnosed the 711 clipped samples
  as low-bitrate decode overshoot rather than a mix defect.
- **Reviewer 2** found errors in the continuity spec itself — `reveal` was declared with June as the actor
  requiring a fact only the audience has, which is dramatic irony, not a knowledge violation. It also worked
  out *why* the map had missed the fourth-snowman gap: the required fact was never declared. The reviewer
  audited the tool rather than trusting it.
- **Reviewer 5** recorded that it was overriding nobody, since 2, 3 and 4 all returned CLEAR, and marked its
  proposed exceptions as requiring the owner's agreement.

## What could not be tested

- **No reviewer could play the video or hear the audio.** Every judgement about voice delivery, music, sound
  effects and motion-in-time is unverified. This is the largest gap in the system.
- **The rendering half was not re-exercised.** It is the upstream code, preserved unmodified.
- **Stems were not available**, so the real voice-to-bed margin is still unmeasured.
- **Sheet coverage was partial** and budget-capped; each reviewer declared its own coverage.
- **No audience data.** The vote-lean finding is a prediction until the real A/B split comes in — which is a
  live, falsifiable test the owner can run on the published post.

## Verdict on the skill itself

The measurement layer produces true numbers, and produced two false-positive classes that were found and fixed
before shipping. The reviewer layer found real defects, converged independently on the most important one,
correctly reported previously-fixed issues as fixed, declined to invent defects, and marked its own blind spots
honestly.

The system works. Its main limitation is that it cannot yet watch or listen.
