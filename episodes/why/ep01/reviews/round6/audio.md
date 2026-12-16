# Round 6 - Reviewer 4 (Audio) - why/ep01 v6

Method: read qa6/audio_qa.txt; decoded final.mp4 and measured per-line RMS/peak over lines_timed.json windows; f0 by autocorrelation on voice.wav; looked at 2 fps frames over n5b (18.9-21.5 s) for caption/lip state. I cannot listen: naturalness, pronunciation (Mercedes, Barenyi), SFX timing and the crash sound are UNVERIFIED by ear. Full-clip caption QA not run (only the n5b strip inspected).

## Scores
Technical mix 7/10; Narration (measurement only) 7/10; Boss line 6/10; Overall 7/10. Block: NO.

## Measured (final.mp4)
- Integrated -15.2 LUFS (target -14, 1.2 LU under), TP -2.9, 0 clipped, 0 silence runs, hiss margin +31 dB (room). Unchanged vs R5.
- Per-line final-mix RMS (dBFS): n1 -14.7, n2 -14.3, n3 -14.0, n4 -14.4, n5 -15.4, n5b -13.7, n6 -15.0, n7 -14.8, n8 -15.1, n9 -14.8, n10 -14.5, n11 -14.7, n12 -14.1, n13 -14.5. Peaks all -2.9/-3.0 (limiter ceiling).
- Voice over bed (stems): worst n10 +6.1, n7 +6.2, n8 +6.5, n6 +7.1, n13 +7.3, n11 +7.7, n9 +8.0, n12 +8.0; median +8.0. IDENTICAL to R5: the "deeper duck" did not change the stem margins.

## Round-5 findings check
1. HIGH boss line n5b "louder": PARTLY FIXED. n5b is now -13.7 dB, the loudest line in the mix and about 0.9 dB above the median (-14.6), versus -0.4 dB (quieter) in R5. Margin over bed is +13.9 dB (best of all lines). But +0.9 dB is barely perceptible; the final limiter pins every line to about -3 dB peak so the "louder and angrier" intent is only weakly delivered. Pitch not raised: n5b median f0 207 Hz vs n7 216 Hz (n5 223 Hz) - not higher, no added anger by pitch; pace unchanged. Visually the boss is angry (frowning, shouting mouth) so the picture carries it. Downgrade to MEDIUM: improved, still subtle. Fix: +2-3 dB on n5b before the limiter with neighbours (n5, n6) trimmed, or a higher-energy re-render of n5b.
2. MEDIUM thin margins on 8 lines: NOT FIXED. The numbers are unchanged to the decimal, so either the duck change did not reach the stems or it was applied post-stem. n10 (+6.1) is a numeric line ("200 times", "20 times") where intelligibility matters. Not below +6, so no block. Verify by ear on n10/n7/n8.
3. LOW loudness 1.2 LU under target: unchanged; TP -2.9 allows +1 dB.
4. LOW n5 pitch artefact, Mercedes pronunciation: UNVERIFIED by ear.

## Captions (n5b strip only)
Phrase captions in white bold with outline, correctly spelled ("IT SOUNDS BACKWARDS", "HALF A CAR", "DESIGNED TO FALL", "APART"), synced with the line, placed below the subject, no collision with props. "APART" alone is a short card (sub-1 s) but readable at 2 fps. Rest of clip UNVERIFIED.

## New findings
None. No holes, no clipping, no hiss. Fade at the end under "should" (62.9-63.5 s) is a designed cut-off.

## Not checked
SFX presence/timing (barricade crash, whips, sinking car, factory): no SFX stem or event list; UNVERIFIED. Dead air 5%, designed pauses.

## Counts
CRITICAL 0, HIGH 0, MEDIUM 2 (boss line only +0.9 dB; thin margins x8 unchanged), LOW 2 (loudness, by-ear items unverified).

## Verdict
No block. Audio acceptable to ship; recommended polish: boost n5b a further 2 dB and re-check duck depth on n6-n10 (target stem margin >= +9). Release decision for audio: SHIP-ABLE with two MEDIUMs.
