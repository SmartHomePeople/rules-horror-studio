# Round 4 - Reviewer 4 (Audio, narration, captions) - why/ep01 final.mp4

Method: read qa4/audio_qa.txt and captions_qa.txt; measured per-line RMS (active samples), peak, f0 (autocorrelation) on voice/voice.wav and RMS on the final.mp4 mix over each line window in voice/lines_timed.json. I cannot listen, so everything about timbre, naturalness and pronunciation is UNVERIFIED by ear.

## Scores
- Loudness / technical mix: 8/10
- Narration (by measurement only): 7/10
- Boss line (n5b) delivery: 4/10
- Captions: 7/10
- Overall audio: 6/10. Block: NO (no CRITICAL).

## Measured facts
- Integrated -14.9 LUFS (target -14.0, ok), true peak -2.8 dBTP, 0 clipped samples, LRA 1.9 LU, no digital or near silence, hiss margin +29 dB (room, not hiss). Delivery codec AAC mono 48 kHz ~205 kbps.
- Voice over bed (stem measured): worst n7 +9.6 dB, median +11.5 dB, all above the +9 comfortable line. No line fights the bed.
- Speech coverage 95%, dead air 5%.
- Script vs timed lines: every line matches the script text (n5 "The boss says," then n5b "It sounds backwards! Half a car designed to fall apart!"). n13 ends on "should" at 61.5 s as intended.

## Boss line (n5b) - louder and angrier?
Raw voice stem (active RMS): n5 -18.6 dB, n5b -16.1 dB, all other lines -19.4 to -20.1 dB. Peak n5b -1.2 dBFS (loudest in file). So in the stem n5b is +3.5 dB over the typical line and +2.5 dB over n5.
Pitch: n5b median f0 203 Hz, p10-p90 169-262 Hz, against 186-213 Hz medians and 160-270 Hz ranges everywhere else. No raised pitch, no wider range. Speed 3.9 words/s, same as n4 (4.3) and n7 (3.8). So the "angrier" is volume only; no pitch, pace or range change measurable.
FINAL MIX (what the viewer hears), RMS over each line window: n5 -15.9, n5b -15.4, n4 -14.7, n6 -14.6, n7 -14.5, n13 -14.5.
-> In the delivered mix n5b is NOT louder than the narration; it is about 0.9 dB QUIETER than the surrounding lines. The +3.5 dB boost in the voice stem is removed downstream (master limiter/compressor or loudness normalisation flattens it; true peak -1.0 dBFS in the stem confirms the stem was already near the limiter). Bed sits 1 dB lower there so it is not a bed issue.
- [HIGH] 18.94-21.49 s: the owner's requirement "louder and angrier" is not met in the rendered file. Measured: n5b -15.4 dB vs -14.5 dB median in the mix. Fix (re-mix, optional re-record): apply the boost after the limiter or lower the other lines/duck the bed so n5b is +4 dB over the narration in the final; for anger, re-render n5b with a higher-energy Kokoro style (faster ~4.5 w/s, +2 semitone pitch shift or higher speed param, optionally slight distortion/saturation) and keep n5 "The boss says," a clipped, flat lead-in. Verify by re-measuring final.mp4 window RMS (target n5b >= median + 3 dB).
- [LOW] The voice for n5b is the same af_heart voice at the same f0, so the boss is not distinguishable by timbre; acceptable under the one-narrator brief but the anger must then come from loudness and pace, which makes the HIGH above more important.
- [LOW] n5 "The boss says," has pitch p10 of 87 Hz (a tracking artefact or creak on the last word); UNVERIFIED by ear, check for a low rumble/glitch at ~18.5 s.

## Narration
- Rate 2.0-4.5 words/s; the fast lines are n1 (4.46) and n4 (4.33), the slow n11 (1.96, includes a 0.45 s lead-in pause). n1 at 4.46 w/s is the densest and the opening line, so intelligibility is the thing to check by ear (UNVERIFIED).
- Mean f0 ~200 Hz, not deep (the deep-narrator rejection is not an issue).
- Naturalness, robotic delivery, rhythm: UNVERIFIED (cannot listen). Level is very uniform (-19.4 to -20.1 dB active RMS on 13 of 14 lines), which suggests the line-by-line levelling is rigid; stress is carried only by the TTS prosody.
- Pauses: no accidental dead air found; longest gaps are the designed ones (n2 0.34, n6 0.32, n10 0.45, n12 0.45, n5b 0.40 s). The 21.49-21.89 s gap before n6 is 0.4 s and sits straight after the angry line: fine.

## "Mercedes" pronunciation
script line n11 carries an explicit phoneme override [Mercedes](/mɚsˈeɪdiz/) = "mur-SAY-diz", which is the correct English pronunciation (not German "mer-TSAY-des"). Whisper recognised it as "Mercedes" at 48.95-49.21 s, a decent hint the audio is intelligible. Actual sound: UNVERIFIED by ear.

## SFX vs voice
Stem margins all >= +9.6 dB (see above). I did not measure individual SFX events against the voice (no SFX stem was supplied); SFX presence on the crash, the whip transitions and the factory: UNVERIFIED by ear, and no SFX timing list was in the QA evidence. Not scored.

## Captions
Project has captions (one word at a time).
- The 10 HIGH items in captions_qa.txt are all false positives from digits and markup: 'nineteen/fifty/-two' for "1952", 'fifty/five/twenty' for 50/5/20, 'one/tenth' for "one-tenth", and 'Mercedes' vs the phoneme markup in the script string. Inspection of words.json shows spoken words match. Not defects.
- [MEDIUM] "1952" is shown as three captions "nineteen" (100 ms) / "fifty" / "-two," (a hyphen fragment on screen at 4.42 s); the two-part split and the leading hyphen look sloppy. Fix: merge to one caption "1952" or "nineteen fifty-two" over 3.94-4.6 s. Re-time (captions only).
- [MEDIUM] Very short caption flashes: 'the' 40 ms (23.15 s), 'Thick' 60 ms (8.04 s), 'the' 60 ms (33.93 s), 'Your' 80 ms (25.17 s), 'He/he' 80 ms (55.30, 58.86, 28.88 s), 'Give' 80 ms (40.52 s). Under 4 frames, cannot be read, but they are function words so the cost is low. Fix: enforce a minimum 5-frame (167 ms) on-screen time by merging a function word with its neighbour ("the car", "Your body").
- [LOW] n5b is shown as "backwards," / "apart." with no exclamation marks; adding "!" would help sell the anger. n13 final caption ends mid-phrase on purpose.
- Caption collision with banners (1959 banner): not checked here, belongs to the visual reviewer. UNVERIFIED.

## Verdict
No block. Technically the mix is clean (loudness, peak, hiss, silence, margins all pass). One HIGH to answer: the boss line n5b is louder in the stem but is not louder in the delivered mix (about 0.9 dB quieter than neighbours), and shows no pitch or pace change, so the "louder and angrier" brief is not delivered. Recommended: FIX (re-mix n5b above the limiter plus an optional angrier re-render) and the caption MEDIUMs, then re-measure. Listening-dependent items (naturalness, Mercedes sound, SFX timing) remain UNVERIFIED.
