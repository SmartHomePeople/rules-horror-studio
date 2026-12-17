# Round 7 audio review (v7, 63.6 s), Reviewer 4: audio, narration, captions

Method: read REVIEWER_AUDIO.md and qa7/audio_qa.txt; ffmpeg ebur128/astats on final.mp4; whisper (small.en, mlx) on the decoded deliverable and compared to lines.json; autocorrelation pitch on voice.wav; gap analysis from voice/words.json and lines_timed.json. I cannot listen, so everything about taste (naturalness, stress, emotional read, SFX sync) is **UNVERIFIED by ear**. Captions: the project has none (text only on props), so no caption findings. (qa/captions_qa.txt is a stale v1 artefact for a captioned variant and is not applicable.)

## Measured
- Integrated -15.2 LUFS (target -14, 1.2 LU under), LRA 2.1 LU, true peak -2.9 dBTP, 0 clipped samples, 0 digital-silence and 0 near-silence runs. Deliverable AAC 48 kHz mono, ~205 kbps.
- Hiss margin: low band +31.1 dB over high band, i.e. room/low-frequency, not hiss.
- Voice vs bed (stems): worst n10 +6.1 dB, median +8.0, eight lines at 6.1-8.0 dB ("thin" by the tool's flag), six lines at +9.0 to +13.9. No line is below +6 dB.
- ASR round trip on the final mix matches the script word for word. Only differences: numerals/units normalised by whisper ("kilometers", "centimeters"), "Barényi" heard as "Barany" (ASR limitation, see LOW), and the cut-off last word "should" is captured. n1 (0-3.1 s), checked separately, transcribes cleanly: "He designed a car with a nose built to crush like a drinks can." No missed or garbled words.
- Pitch: voice f0 median ~198 Hz (10th-90th pct 165-258 Hz), af_heart, speed 1.14. Not over-deep.
- Pauses: sentence gaps 0.10-0.45 s between lines, intra-line 0.26-0.68 s after full stops (longest 0.68 s after "force", 0.62 s after "car"). Speech coverage 95%, dead air 5%, all of it deliberate phrasing; no hole over 0.7 s.
- Per-line RMS on the final mix is flat: n1 -14.8, n2 -14.5, boss n5b -14.0, n6 -15.0, n9 -14.9, n13 -14.6 dB.

## R6 open items (audio-relevant)
| Item | Status in v7 |
|---|---|
| Voice margin 6-8 dB on eight lines | **Still present**, same eight lines, worst n10 +6.1 dB. Unchanged by v7 (v7 was picture-only). |
| Boss pitch not raised, only louder | **Still present**, and the "loudest line" is only ~0.6 dB above the n2 level and ~1 dB above the median RMS (-14.0 vs -14.6/-14.9). Audible emphasis rests mostly on the speed 1.22 and gain; not a big dynamic moment. UNVERIFIED by ear. |
| n9 narration "200x then 20x" vs picture | Out of my scope (visual); audio side unchanged: "about 200 times ... around 20 times" is clearly spoken. |

## Findings

**CRITICAL: none.** No unintelligible line, no clipping, no hiss, no music burying a line.

**HIGH: none.**

**MEDIUM**
1. M1, n10 46.63 s, n7 28.78 s, n8 32.79 s, n6 21.89 s (also n13 57.27, n11 49.34, n9 34.83, n12 55.06): voice sits only +6.1 to +8.0 dB above the bed (stem-based, real figure). Intelligible per ASR on the final mix, but the "thin" band is below the +9 comfortable guide and n10 ("Ten times the distance, one-tenth the force.", the payoff of the physics) is the thinnest line. Standard: voice-over-bed margin. Fix: re-mix, bed -2 to -3 dB under n6-n13 or a stronger sidechain keyed on voice. Carried from R6, unfixed. Not blocking.
2. M2, overall: integrated -15.2 LUFS vs -14 target (1.2 LU under) while the range is only 2.1 LU. Platforms normalise, so low risk of audible harm, but it is the tool's only "FIX". Fix: re-mix master gain +1.2 dB (true peak -2.9 leaves ~1.9 dB room to the -1.0 ceiling).

**LOW**
3. L1, 18.9-21.5 s boss line n5b: the intended spike is only about 0.5-1 dB over neighbours in the mix. Same voice, same pitch. The drama may be underplayed; by ear UNVERIFIED. Fix (re-record or re-mix): raise pitch/pace of the Kokoro render or gain +2 dB with a limiter.
4. L2, 55.06-56.82 s, "Béla Barényi": ASR heard "Barany". The name is the story's payoff and the second syllable may be swallowed. Check by ear; if clipped, supply IPA like the working `[Mercedes](/mɚsˈeɪdiz/)` markup in lines_timed.json (whose "Mercedes" rendering is clearly intelligible per ASR). Re-record n12 only.
5. L3, n11 text in lines_timed.json carries inline IPA markup "[Mercedes](/mɚsˈeɪdiz/)". Spoken fine. Cosmetic: keep it out of any transcript or captions that may be generated from this file.
6. L4, 63.126-63.48 s: last word "should" runs to 63.33 s (voice) and the file ends at 63.63 s: a 0.15 s tail. The hard cut is by design and no clip is heard in the measurements (0 clipped samples, no digital-silence). Whether the cut reads as a mid-word chop or a clean stop is UNVERIFIED by ear.
7. L5, 0-0.1 s start: n1 begins at 0.00 s with no lead-in; file starts on speech. By design for the hook; confirm no click at the first sample (UNVERIFIED).

## Not checked (UNVERIFIED)
Naturalness, stress on carrying words, emotional match, SFX presence/sync to the picture (crash, elephant stack, cage), music pumping under the duck, any perceptual artefacts of AAC at 205 kbps beyond the 0 clipped-sample result, mono vs stereo playback.

## Scores (out of 10)
- Narration/intelligibility: 8 (word-perfect ASR, f0 ~198 Hz, varied phrasing gaps; flat gain across lines)
- Mix balance: 6.5 (eight lines at 6-8 dB margin)
- Technical (loudness/peak/hiss/silence): 8
- Captions: n/a (none)
- **Overall audio: 7**

## Verdict
**No block. Ship-with-disclosed-items.** Same position as R6 (7): nothing CRITICAL/HIGH, the voice margin (M1) and the -1.2 LU shortfall (M2) are the only real items and are a 10-minute re-mix (bed duck deeper under n6-n13, +1.2 dB master). v7 changed only picture, so the audio is unchanged from v6.
