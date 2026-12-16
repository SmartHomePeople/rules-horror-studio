# Round 5 - Reviewer 4 (Audio) - why/ep01 v5

Method: read qa5/audio_qa.txt; re-measured per-line RMS on the decoded final.mp4 and on voice/voice.wav; f0 by autocorrelation. I cannot listen: naturalness, pronunciation of Mercedes/Barenyi, SFX timing and the sound of the crash are UNVERIFIED by ear. No captions QA file in qa5 and I did not decode caption frames: captions UNVERIFIED this round (not scored).

## Scores
Technical mix 7/10; Narration (measurement only) 7/10; Boss line 4/10; Overall 6/10. Block: NO.

## Measured
- Integrated -15.1 LUFS (target -14, 1.1 LU under; was -14.9 in R4: slightly worse, still acceptable for Reels), TP -2.9, 0 clipped, no silence holes, hiss margin +31 dB (room).
- Voice over bed (stems): 8 lines now flagged "thin" (n10 +6.1, n7 +6.2, n8 +6.5, n6 +7.1, n13 +7.3, n11 +7.7, n9 +8.0, n12 +8.0). In R4 the worst was +9.6 and median +11.5; now worst +6.1, median +8.0. The bed got louder or the duck shallower. Regression.
- Script vs timed lines: all 14 lines match the script text. n13 ends on "should" at 63.48 s. Mix fades -14 dB to -21 dB over 62.9-63.5 s then true silence (-83 dB) in the last 0.1 s: a soft fade under the word, then black. Fine.

## R4 findings check
1. HIGH boss line n5b "louder and angrier" - NOT FIXED in the delivered mix. Final-mix RMS: n5b -14.8 dB vs median of other lines -14.4 dB (n5 -15.3, n8 -15.0). It is about 0.4 dB QUIETER than the median, still not louder. The stem has the boost (n5b active RMS -15.6 vs -18.9 typical, +3.3 dB; peak -1.0) but the master compressor/limiter erases it. Pitch/pace unchanged: n5b median f0 205 Hz, p10-p90 169-263 Hz, 3.9 w/s, identical to the other lines (n7 206, 266, 3.8). So no anger by loudness, pitch or pace. Re-mix needed (apply gain after the limiter, or duck the bed and attenuate neighbours) plus an optional re-render with higher energy. Severity HIGH (owner brief unmet), carried over.
2. LOW n5 pitch p10 87 Hz artefact: still present (n5 p10 94 Hz). UNVERIFIED by ear.
3. Caption MEDIUMs (1952 split, sub-4-frame flashes): UNVERIFIED, no caption QA this round.
4. Mercedes phoneme override unchanged; Whisper previously heard it as Mercedes. By ear UNVERIFIED.

## New findings
- [MEDIUM] Voice-vs-bed margin regressed in 8 lines to +6.1..+8.0 dB (n10 46.6 s, n7 28.8 s, n8 32.8 s worst). Not below +6 so no block, but the bed is competing more than in R4 on the numeric-heavy lines (n9/n10), where intelligibility matters. Fix: re-mix, deepen bed duck 2-3 dB or lower bed under n6-n10. Verify with stem margins >= +9.
- [LOW] Loudness 1.1 LU under target; raising the master 1 dB gives headroom (TP -2.9 allows it).

## Not checked
SFX presence on the barricade crash, whips, sinking car and factory: no SFX stem or event list supplied; UNVERIFIED. Dead air 5%, longest gaps are designed pauses.

## Verdict
No block. FIX AND RE-REVIEW on audio: the boss-line HIGH from R4 is still unmet in the final mix, plus a new bed/voice margin regression (MEDIUM).
