# Reviewer 4 — Audio, narration and captions — SNOW DAY Part 1 (61.6 s)

*Independent parallel subagent. Model: sonnet. First pass, written without sight of any other report.*

**Constraint: this reviewer cannot hear the audio.** Everything below comes from the QA reports, the transcript
timings, or its own ffmpeg/Python measurement of the 64 kbps AAC review copy. Nothing about naturalness, tone,
pitch character or performance is verified; those are in the UNVERIFIED section.

**Score: 7/10 provisional** — capped at 7 because delivery and ducking are unverified.
**Counts: CRITICAL 0, HIGH 0, MEDIUM 7 (all caption timing), LOW 2, INFO 3. Verdict: CLEAR (conditional).**

## (a) Findings backed by measurement

**1. Loudness and peak on target (PASS).** Integrated -14.3 LUFS against -14.0 target (0.3 LU under, within
tolerance). True peak -1.3 dBTP against a -1.0 ceiling. An independent loudnorm pass agrees: -14.3 LUFS,
-1.3 dBTP, LRA 4.5 LU. A 4.5 LU range means level is consistent across the piece. Standard §3 met.

**2. The clipping flag is NOT a mix defect on this evidence (INFO, not a block).** This is a 64 kbps review
copy and the tool itself warns such copies overshoot on decode. Independent float decode shows a maximum sample
of 1.21 (~+1.7 dB) spread thinly across 61 s. The densest 1-second bins hold ~124, 98 and 55 samples, falling
at 11 s, 51 s and 39 s — the loudest speech and stinger regions. That is the typical shape of AAC overshoot on
a limited -14 LUFS master, not sustained flat-topping, and the measured true peak is under the ceiling.
**Action: re-measure the 192 kbps deliverable.** If it still shows sample peak above 0 dBFS it becomes a HIGH
re-mix item. On this evidence it does not block.

**3. No hiss, no digital dropouts (PASS).** Hiss margin +30.5 dB — the quiet 10% of the file is low-frequency
room, not hiss. Zero digital-silence runs. The only near-silence is 0.00-0.24 s at the file start, a normal
fade-in. INFO only.

**4. Dead-air gaps (33% of runtime) look intentional, not accidental (LOW).** All six gaps ≥1.5 s checked
against the transcript:

| Gap | Length | What bounds it | Reading |
|---|---|---|---|
| 4.58-7.03 | 2.45 s | after "They're just there" | scene beat |
| 13.33-14.83 | 1.50 s | after "He never believed it" | beat before Theo's line |
| 16.45-18.55 | 2.10 s | after "It's friendly" | reaction before June's alarm |
| 26.98-28.83 | 1.85 s | after "Theo didn't." | dramatic pause (likely) |
| 37.65-40.65 | 3.00 s | after "Four." | dramatic pause (likely) |
| 60.12-61.70 | 1.58 s | before the end | vote-card hold |

They sit at scene transitions or after punch lines; "Theo didn't." and "Four." are classic beat-holds. There
are no holes of true silence — the room floor is intact and the bed is present in the gaps. **Whether they
carry sound design (knocks, wind, SFX) cannot be confirmed without ears.** The 3.0 s gap before Theo's door
line is the longest: acceptable if it holds a knock or build, a retention risk if bare.

**5. Seven caption timing flags (MEDIUM ×7).** Breach of standard §6, "under about 4 frames cannot be read":

| Time | Word | On screen |
|---|---|---|
| 4.00 s | "just" | 100 ms (3.0 f) |
| 7.63 s | "Mum" | 40 ms (1.2 f) |
| 10.69 s | "yeah." | 0 ms |
| 18.89 s | "we" | 0 ms |
| 30.51 s | "the" | 120 ms (3.6 f) |
| 35.63 s | "three." | 20 ms (0.6 f) |
| 43.27 s | "Please" | 120 ms (3.6 f) |

The 0 ms entries mean the word effectively never displays — a sync or collision artifact. Likely cause: the
caption builder assigns words to the same start frame. **"three." at 35.63 s lands on the final beat of the
count line and is the most important word to be readable.** No spelling or coverage defect found or raised
(117 words across 20 lines, clean). Lines n10a, n10b and readtext are suppressed on purpose.
**Fix: re-time only (caption builder).** Enforce a minimum ~4-5 frames per word by borrowing from neighbours,
or merge very short function words with their neighbour. No re-record, no re-mix.

**6. Pace from transcript timings.** Narrator 2.74 WPS, Theo 2.69 WPS — both conversational. June averages
3.61 WPS; her j2 line runs at 4.03 WPS, the fastest in the piece, which reads as panic and is plausible. The
count line (1.63 WPS) and "Four." (1.64 WPS) are slow, matching the beat. n10a/n10b run 3.2-3.4 WPS — brisk but
fine. Nothing is rushed to unintelligibility on timing alone; intelligibility itself is unverified. Pause
durations vary 0.15-3.0 s, so this is not a constant-rate read.

**7. Per-line margin: NOT raised, by design (INFO).** audio_qa.txt gives +1.2 to +4.5 dB against the un-ducked
bed. That ignores duck depth, so the true margin is understated. **To judge it properly the separate voice and
bed stems are needed** (`--voice` / `--bed`), or the mix's duck depth in dB, or an ear check at t3 (40.65 s),
n6 (26.12 s), j2 (18.55 s), n9 (37.04 s), n7 (28.83 s). The five lowest are three narrator beats, one short
stinger and June's panic line — only stems can say whether any is actually buried.

## (b) UNVERIFIED — needs ears, claimed neither way
Narrator pitch and the "too deep" house-style risk (no pitch measurement run). Robotic or flat delivery, stress
on meaning words, naturalness of the children. Theo's voice consistency across t1/t2/t3 — the "I'm freezing"
line at 40.65 s is the one to check, since the voice is meant to sound off. Whether the t3 doppelgänger voice
is meant to differ and does. Whether any word is unintelligible. Bed ducking: whether it covers whole lines and
whether it pumps. Music burying any line (needs stems). SFX presence and timing, and whether the gaps are alive
or empty. Whether clipping is audible on the deliverable.

## Verdict
No CRITICAL or HIGH defect is supported by the evidence. Loudness and true peak pass, no hiss, no digital
dropout, and the clip count is consistent with low-bitrate decode overshoot. Remaining items are caption timing
(MEDIUM ×7) and ear checks.

Open actions, none a block: (1) re-time the seven captions to ≥4-5 frames; (2) re-run qa_audio on the 192 kbps
deliverable plus stems; (3) one ears pass on the five lowest lines and the gaps.

**CLEAR**, conditional on the deliverable showing no clipping and an ears pass confirming the unverified items.
Since the piece is already published, the caption re-time is a patch release, not a block.
