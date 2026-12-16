# Reviewer 4: Audio, narration and captions (why/ep01, final.mp4)

SCORE 7/10
BLOCK: no
Counts: CRITICAL 0, HIGH 0, MEDIUM 3, LOW 4

I could not listen to the audio. Everything below is measured from the decoded mix, the voice.wav and bed.wav stems, and decoded frames. Naturalness and pronunciation are UNVERIFIED by ear.

## Verified, no defect
- Loudness: -14.3 LUFS integrated (target -14), true peak -3.4 dBTP, 0 clipped samples, 0 silence runs. Hiss margin +32 dB (low-band room, not hiss).
- One narrator only: all 13 lines are `af_heart`, speed 1.06. Median F0 is about 197 Hz (10th-90th percentile 165-258 Hz). That is not an over-deep voice.
- Script check: 192 words across n1-n13, inside the 190-200 brief. Audio text matches SCRIPT.md and lines.json. Whisper words match the script. Spoken numbers read as "fifty / five / twenty / nineteen fifty-two".
- Duration: voice ends at 63.35 s. The final voice word "should" decays naturally (level about 59 -> 50 -> 25 dB over 63.1-63.3 s), so it is not clipped. The bed runs to the hard end. The audio stream is 63.60 s against 63.47 s of video, a 0.13 s overhang I treat as harmless.
- Mix lags the voice stem by about 42 ms (cross-correlation). With captions leading by 40 ms, caption lead over audio is about 80 ms, which is fine.
- Stem margins from audio_stdout.txt: median +9.3 dB, worst n6 +6.3 dB. No line is under +6 dB, so no blocking figure.
- Caption phrase grouping, rebuilt from the Why.tsx logic and words.json: 80 groups, 1-3 words, uppercase white with a dark outline, bottom-centre. Only 2 groups show for under 0.3 s ("the harder" 0.28 s, "one tenth" 0.30 s), and both are 8+ frames, so readable.
- Caption legibility: zoomed crops at 23.0 s and 47.3 s (white on pale grey and on near-white ground) stay readable because of the dark outline. Frames at 1.0, 4.5, 8.7, 20.3, 23.0, 37.5, 47.3, 56.9, 60.7, 62.6 and 63.2 s show captions in sync with the voice (e.g. "FIFTY TWO" at 4.5 s, "SHOULD" at 63.2 s). The last caption is "SHOULD" with no punctuation and no outro, which is correct for the brief.
- Known tool caveat, confirmed: captions_qa.txt's 9 HIGH items are spoken number words against digit script text (nineteen fifty-two, fifty, five, twenty, one-tenth). The 20 MEDIUM "too brief" items come from per-word timings, not the phrase captions. I raise none of them.

## Findings

### M1 MEDIUM, 23.5-23.9 s: crash hit sits on the word "stops"
- Evidence: per-100 ms stems show the bed hit at 74 dB (peak at 23.6 s) against voice at 67 dB at 23.6 s and 63.6 dB at 23.7 s. Word-level voice-over-bed for "stops." (23.61 s) is -5.5 dB, and for "car" (23.43 s) +2.5 dB. The line-level +6.3 dB hides this.
- Frames at 23.5-23.9 s show the car hitting the wall and the body turning magenta, so the hit is on the picture frame. The timing is right but "the car stops" is the thesis word and is partly masked. It likely still reads because the caption carries it.
- Fix (re-mix): in make_bed_why.py, duck the bed an extra 3-4 dB for 23.4-24.0 s, or cut the hit's 1-4 kHz body. Alternatively land the hit 40 ms after the word onset, and keep the low thump.

### M2 MEDIUM, 39.2-39.6 s: elephant hit on "three"
- Evidence: bed is 68 dB at 39.3-39.5 s (about +11 dB over its 57 dB base). Word-level voice-over-bed for "three" (39.29 s) is +0.7 dB and for "you." (40.55 s) +2.2 dB. This is the most data-heavy sentence in the film. The frames at 39.3-39.7 s show the elephants dropping, so it is in sync.
- Fix (re-mix): reduce or soften the stomp SFX by about 4 dB and duck the bed during "three elephants". Keep the SFX on the picture.

### M3 MEDIUM, whole film: almost no breath between sentences
- Evidence: line-to-line gaps in lines_timed.json are 0.10-0.14 s at 9 of 12 boundaries (n1->n2 0.12, n2->n3 0.14, n3->n4 0.10, n4->n5 0.14 and so on). Only n5, n10 and n12 get 0.35-0.45 s. Speech coverage is 96%. Rates are 4.2 w/s for n1/n4 and 4.0 w/s for n8. The delivery is relentless, with little phrasing.
- Fix (re-time, small re-record): add a 0.25-0.35 s pause before n3 ("But one engineer...") and before n7. Run time is 63.47 s with room up to 65 s. Trim the bed accordingly.

### L1 LOW, 62-63.3 s: bed overtakes the closing line
- Evidence: stem margin for n13 is +7.7 dB. The bed climbs from 48 dB (0 s) to 59 dB (end) while the voice stays flat at about 70 dB. The final word "should" is only +5.2 dB over the bed, and the voice falls to 60.5 dB in the last second.
- Fix (re-mix): hold the bed at or below about 56 dB for the last 2 s, so the cut-off lands on the voice.

### L2 LOW, caption grouping
- Evidence: groups starting on an article or a weak word: "a car with" (0.32 s), "a nose built", "a safer car", "a longer". "THE HARDER / THE HIT" (34.44 / 34.72 s) splits one phrase into 0.28 s plus 0.50 s. "1952" is spoken and captioned as "NINETEEN / FIFTY TWO", but 1959 is captioned in digits ("IN 1959" at 48.59 s). Mixed number styles.
- Fix (Why.tsx caption grouper): treat "the" and "a" as non-ending tokens only. Break on commas and sentence ends. Pick one number style.

### L3 LOW, 1560 px baseline
- Evidence: the caption is at top:1560 on a 1920 canvas. Reels and TikTok overlay UI (username, caption, audio) covers the bottom roughly 20-35% (y > about 1250-1540). Captions in that band may be partly covered.
- UNVERIFIED against the real app. The brief says bottom-centre. If posting to Reels first, consider y about 1380-1440. Owned by Why.tsx.

### L4 LOW, pronunciation
- "W111" (51.3-52.2 s) and "Béla Barényi" (55.3-56.3 s). Whisper transcribed both correctly from the audio, which is a good sign. I cannot confirm the actual stress or intonation by ear (UNVERIFIED).

## UNVERIFIED
- Naturalness, stress and intonation of the voice (not listened).
- Whether n13's cut-off at "should" sounds unresolved, rather than as the end of a sentence (not listened; F0 contour not measured).
- Real-app UI overlap of captions on Reels and TikTok.
- Pronunciation of "W111" as heard.
- Sound-effect completeness for every action. I only checked hits at 23.6 s and 39.3 s (both on-frame), not the whole film.

## Files
Report: /Users/pranjalagarwal/rules-horror/episodes/why/ep01/reviews/audio.md
Fix owners: tools/make_bed_why.py (M1, M2, L1), episodes/why/ep01/lines.json (M3), studio/src/videos/why/Why.tsx (L2, L3).
