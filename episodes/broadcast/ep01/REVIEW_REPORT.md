# Broadcast ep01: consolidated reviewer report

Render: `episodes/broadcast/ep01/final.mp4` (git-ignored), 1080x1920, 30 fps, 86.1 s, -14.6 LUFS, true peak -1.5 dBTP.

## How the review ran
- Reviewers 1-4 ran as four real, independent Sonnet subagents in parallel. Each was given only its own `REVIEWER_*.md`, the standards, and its QA inputs.
- Reviewer 5 (creative director) was a fifth Sonnet subagent, run after the other four. It watched the frames cold first, then read their reports.
- Nobody can play video or hear audio here. Every visual judgement is from decoded frames (2 fps contact frames plus full-size decodes). **How the audio sounds to a human is UNVERIFIED** and needs a listen.
- Round 1 reviewed the render before the fixes. The fixes were verified against the newest render by reviewer 5 only. Reviewers 2 and 3 did not re-review their own findings. That is a gap in the protocol, not a clean re-review.

## Scores and blocks (round 1; R5 after fixes)
| Reviewer | Score | Block | CRITICAL | HIGH |
|---|---|---|---|---|
| 1 Retention | 7 | flag only | 0 | 0 |
| 2 Storyline | 6 | none | 0 | 2 (fixed) |
| 3 Visual QA | 7 | none | 0 | 1 (fixed) |
| 4 Audio | 8 | none | 0 | 0 |
| 5 Creative director | 8 | none | 0 | 0 |

Decision: SHIP WITH EXCEPTIONS (the five exceptions below).

## Fixed and verified on the newest render (by R5, on frames)
1. bc6 banner overflow: the whole rule now fits in the panel (HIGH, R3).
2. Smile on the reveal face: now a flat mouth with a cap brim (HIGH, R2).
3. Clue 3: number twelve's window glass never rendered (the faces were culled). It is now lit, then dark, floor by floor (HIGH, R2).
4. Empty hook: it opens on the TV (MEDIUM, R1).
5. Earlier audio defects found by stem measurement (three lines under +9 dB): the worst margin is now +12.6 dB.

## Accepted exceptions and open items
1. **Vote tail** (77.8-86.1 s): heartbeat only, no spoken prompt (R1, R4, R5 MEDIUM). Recommended before posting: a 1-2 s sting or spoken "A or B". It must not confirm the canonical answer.
2. **Midknock card swap** at 52.8 s: front card to side card in one frame (R3 MEDIUM). qa_video still logs it.
3. **Nell's window reflection** is only a faint glass sheen. Cards cannot be semi-transparent.
4. **"DEAD CAMERA" flags** on the 2D overlay shots (screens, phone feed, vote) are false positives by eye. They creep, and there are 0 frozen runs, but the tool still reads them as still.
5. **bc6 push-in** clips the left edge by a few pixels at about 24 s (LOW).
Also LOW and untouched: five similar banner holds (R1, R5), a 3.4 s silence while Easton walks, caption height vs the Reels UI (UNVERIFIED).

## Measurement notes
- qa_audio's "CLIPPED SAMPLES 1723" is a false positive from its mono downmix. ffmpeg astats on the deliverable gives -1.74 dBFS.
- qa_audio crashed in stem mode (`gaps` undefined). I patched `skills/animated-short-studio/scripts/qa_audio.py`.
- continuity_map must be run with `studio/src/videos/broadcast/timing.json` (it includes the cue times). Run with lines only, it reports two false CRITICALs.
- qa_video: frozen runs 0, one-frame anomalies 0, hard cuts 6 (all deliberate except the midknock swap), luma flicker 33 small frames.

---
# Round 2: owner edits (render now 79.7 s)
Owner-ordered changes: removed the "do not admit any person... including persons known to you" rule (script, voice, scenes); intro is now "We were watching TV when the screen changed to an emergency broadcast." (the "ten minutes early" clue and "Nobody else on Halloway Road had it yet" are gone); the family now sit ON the sofa; Easton's mouth is a straight line from "stopped" through his turn; the doorbell is a synthesized two-note ding-dong; the vote is narrated fast (speed 1.5, Nell's voice) and each card appears as it is spoken (card sublines: "Let him in." / "Follow the broadcast.").

Re-review: three fresh Sonnet subagents (storyline, visual, audio), no blocks.
- R2 Storyline 7/10: nothing refers to the removed rule; imitation advisory still lands; vote still fair. MEDIUM: bc8 "violated the safety protocol" now points at no stated "admit" rule (inversion still works via the lights-out and "nothing came"). MEDIUM: clue 1 (early broadcast) lost, no replacement. LOW: hook lands softly.
- R3 Visual 8/10: sofa PASS (low), screen shots PASS, Easton flat mouth PASS (44.7-46.2 s), vote card equal PASS. MEDIUM: bc7 banner text touched the panel edge (fixed after the review: smaller text, wider margins, smaller push-in; verified on the final frame at 40.9 s).
- R4 Audio 8.5/10: doorbell measured as a clear E5 then C5 chime, +12.7 / +9.3 dB over the bed; A/B narration is about 1.5x Nell's normal speed, stem margins +14 dB; -14.4 LUFS; clipping flag is a false positive again. Their LOW: A and B ran on with a 0.1 s gap (fixed after the review: now 0.25 s).
Unverified by anyone (needs a human ear): how "A" and "B" are pronounced (forced to /eɪ/ and /biː/, whisper hears them as "I" and "Be"); whether the new doorbell "feels" like one.
Still open from round 1: midknock card swap pop at ~46.6 s; Nell's window reflection is only a sheen; 2D overlay shots read "dead camera" in qa_video; the vote tail has no extra sting.
