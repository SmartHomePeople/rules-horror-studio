# Round 3 audio review (Reviewer 4) - why/ep01 v3

Method: read qa4/audio_qa.txt and captions_qa.txt, script, lines_timed.json, words.json; re-transcribed the deliverable audio with mlx-whisper large-v3-turbo; re-measured loudness with ffmpeg ebur128. I cannot listen. Anything that needs ears is marked UNVERIFIED.

## Scores
- Narration and clarity: 8/10
- Mix (loudness, voice vs bed, SFX): 7/10
- Captions: 6/10 (see C1/C2 for what is real versus checker noise)
- Overall audio: 7/10. No block.

## Verified
- Intelligibility: the independent whisper transcript matches the script word for word. Only deviations: "kilometers" (spelling), "Bela Barani" for "Barenyi", and a trailing period on "should". No dropped words.
- Loudness: -14.9 LUFS integrated (target -14, 0.9 LU under, acceptable), LRA 1.8 LU, true peak -2.7 dBTP, 0 clipped samples, 0 digital-silence and 0 near-silence runs. Re-measured: matches (-14.9 LUFS, LRA 1.8).
- Hiss: low band +29 dB over high band, so room tone, not hiss.
- Pace: 195 words in 60.9 s is about 3.2 w/s. Speech covers 95% of the running time. Inter-line gaps are 0.1-0.45 s, so the delivery is brisk and nearly continuous.
- Ending: the voice stops mid-phrase on "should" at 60.76 s, as designed. The word is intelligible in the transcript. Whether the cut sounds clean or clipped is UNVERIFIED (no ear check).
- Single narrator (af_heart) throughout. No character voices to compare.

## Mercedes pronunciation
- The script uses IPA /mɚsˈeɪdiz/ (mer-SAY-diz), with stress on the second syllable. This is the standard English pronunciation, and not the German "mer-TSAY-dess".
- Whisper large-v3-turbo transcribes "Mercedes" cleanly at 48.02-48.44 s, so the word is recognisable. Whisper does not reflect stress or the vowel. The stress and the final vowel ("-deez" vs "-diz") are UNVERIFIED by ear.
- The word is 0.42 s long, which fits a 3-syllable word with a secondary stress. No sign of mispronunciation as spoken.

## Findings

### MEDIUM
- A1 (46.6-50.5 s, "In 1959, Mercedes introduced the W111"): there is a roughly 1 s gap inside n11. Whisper has "1959" at 46.72-47.4 and "Mercedes" at 48.02, with a 0.6 s hole. "W111" runs 49.28-50.28, which is 1.0 s for one token, so the TTS is spelling it out slowly. It may read as a stumble or a dramatic beat; UNVERIFIED by ear. Fix if it sounds like a stumble: re-time the line or write "W one eleven".
- A2 (28.0-52.3 s, voice over bed): the stem-based margin is 6.8-8.8 dB on 8 of 13 lines (worst n10 at 43.9 s, +6.8 dB; median +8.7 dB). The tool's guide wants 9 dB or more for comfort. None is under 6 dB, so no line is buried, but the middle section is thinner than the opening (+9.7 to +11.7 dB). Fix: duck the bed 1.5-2 dB more under n6-n12, or lower the bed in that region. Needs a re-mix, not a re-record.
- A3 (53.4 s, "Béla Barényi"): whisper heard "Bela Barani". A name this important should be pronounced reliably. Real pronunciation is roughly "BAY-la BAH-ray-nyee". The Kokoro rendering is UNVERIFIED by ear. If it is wrong, add an IPA override as was done for Mercedes.
- A4 (SFX): I could not verify SFX timing against on-screen action. There is no SFX stem report, and I cannot listen. The impact (rigid car vs wall around 21-28 s) and the crush (0.8-4.5 s) are the key spots. UNVERIFIED.

### LOW
- A5: the deliverable is mono (1 channel, 48 kHz AAC at about 206 kbps). Fine for phones but not stereo. Informational.
- A6 (captions_qa, n13): "line ends without punctuation" is intentional (mid-sentence ending). Not a defect.

## Captions
Captions are ON (one word at a time), so the caption check applies. 195 caption words across 13 lines.

- C1 (HIGH per checker, I rate it a false positive): the 10 "word on screen but not in script" HIGHs are all spoken-number normalisation. Examples: "1952" shown as "nineteen / fifty / -two", "50" as "fifty", "5" as "five", "20" as "twenty", "one-tenth" as "one / tenth", and "Mercedes" with the IPA markup in the script (the caption itself reads "Mercedes", correct). I confirmed these are the words actually spoken. The checker is comparing digits to spelled-out words. No spelling or sync defect. Not scored.
- C2 (MEDIUM, real): 27 caption words are shown under 4 frames. Shortest are "the" 40 ms at 22.37 s, "Thick" 60 ms at 8.04 s, "the" 60 ms at 33.16 s, "half" 100 ms, "Give" 80 ms at 39.76 s, "He" 80 ms at 54.54 s and 58.10 s. Most are function words, but "Thick" (1.8 frames) and "Give" (2.4 frames) are content words and will flash. One-word-at-a-time captions at this speech rate cannot give every word 4 frames, so the practical fix is to merge short function words with their neighbour ("the crush", "Give it") or hold each caption a few frames longer into the following gap. This needs a re-time of captions, no re-record.
- C3 (MEDIUM, tied to C1): the number lines are captioned as three or four fragments ("nineteen" 100 ms at 3.94 s, then "fifty", "-two,"). A viewer sees fragments of "1952" for about 0.1 s each. Consider a single caption "1952" held for the span. Needs a caption re-time.
- Placement and collision with the 1952 calendar and 1959 banner: not checked here (visual reviewer's domain). UNVERIFIED by me.

## Verdict
No CRITICAL and no HIGH. The audio is intelligible, correctly loud, clean, and the mix is serviceable. Do not block. Recommended before release, in order: (1) A2 mix margin in the 28-52 s stretch, (2) C2/C3 caption durations, (3) have a human listen to "Mercedes" stress, "W111", "Barényi" and the final cut on "should" (A1, A3, A4). Verdict: SHIP-WITH-FIXES (MEDIUM only), pending one human listen for the UNVERIFIED items.
