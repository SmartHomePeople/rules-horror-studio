# Round 2 - Reviewer 4 (audio, narration, captions)
SCORE 7.5/10. Counts: CRITICAL 0, HIGH 0, MEDIUM 2, LOW 2. BLOCK: no.

## FIX VERIFICATION
| Item | Status | Evidence |
|---|---|---|
| (a) impact on "stops" / elephant thud crowding voice | FIXED (by measurement; ear UNVERIFIED) | make_bed_why.py now ducks sfx -17 dB across whole lines. Windowed stem RMS, voice vs bed: 23.78-24.30 s (stops) +10.2 dB; 39.66-40.40 s (three) +14.3 dB; whole n6 +14.6 dB. qa_audio reports n6 +6.1 dB, but it is the line's worst-case figure and still "thin" (<+6 guide is the threshold, so it passes marginally). |
| (b) line gaps 0.10-0.14 s | PARTLY | lines_timed gaps now: 0.12, 0.34, 0.10, 0.14, 0.35, 0.32, 0.10, 0.12, 0.14, 0.45, 0.10, 0.45. Seven gaps are still 0.10-0.14 s (n1-n2, n3-n4, n4-n5, n7-n8, n8-n9, n9-n10, n11-n12). Longer gaps added only at n2-n3, n5-n6, n6-n7, n10-n11, n12-n13. Dense but continuous; the gaps are in joins that are mid-thought, so tolerable. |
| (c) caption words under 0.12 s | FIXED | Captions are now phrase groups (80 groups). Replicating the GROUPS logic from Why.tsx on words.json: shortest visible time 0.28 s (about 8.4 frames), none under 0.2 s. qa_captions "too brief" MEDIUMs are per-word artefacts and do not apply to phrase captions. |
| (d) BÉLA BARÉNYI accents | FIXED | Decoded 56.2 s: caption reads "BÉLA BARÉNYI" with both accents, bold white with dark outline. Decoded 55.4 s: "THE ENGINEER WAS". |
| (e) caption baseline y=1560 under Reels UI | PARTLY | Decoded 55.4/56.2/63.45 s: text spans about y 1497-1540 (was 1560). Moved only about 20 px up. Bottom margin about 380 px, inside the common ~340-450 px Reels UI band edge, so it is borderline: likely clear of the like/share column but may touch the caption/username block. UNVERIFIED on a real Reels overlay. |
| (f) closing line margin vs rising bed | FIXED | n13 stem margin +8.5 dB per qa_audio (still flagged "thin" under +9). Windowed RMS 61-62 s +13.2/+12.8 dB, 62-63 s +10.0 dB. Bed (drone rises, u factor) is the lowest-margin part but the line stays above +8.5 dB. |

## Level and noise (qa/audio_qa.txt, newest)
-14.3 LUFS (target -14), true peak -3.3 dBTP, 0 clipped samples, no digital or near silence, hiss margin +30.9 dB (room, not hiss), speech coverage 95 %. Clean.

## New findings
1. MEDIUM, 23.8 s and 28.5 s (n6 "stops" x2): qa_audio still lists n6 at +6.1 dB and n7 at +7.6 dB as "thin". The mix-wide minimum is acceptable, but n6 is the line with the main impact SFX plus the crunch at "stops" and the second sfx at n7 (tk = n7 + 0.5 s, crunch 1.9 s). Fix: pull the n6 and n7 sfx down 2-3 dB or shorten the crunch tail. File: tools/make_bed_why.py. Needs a re-mix only.
2. MEDIUM, effect audibility (UNVERIFIED by ear): the sfx are ducked -17 dB under every line, so the elephant thuds (-17 dB then another -17 dB effective) and the n1 wing crunch land at roughly -26 to -34 dB effective and may be inaudible, hurting the "colour carries data" payoff of "three elephants". Cannot confirm without listening. Fix: raise the elephant thuds so they sit in the voice gaps (the words.json gap after "three") rather than under the word. File: make_bed_why.py.
3. LOW, 60.9-63.55 s: the final phrase "EXACTLY HOW THEY" then "SHOULD" splits a 4-word end into 3+1; the last caption is a single word on a busy yellow prop (decoded 63.45 s) but readable thanks to the outline. Matches the mid-sentence ending. No action required.
4. LOW, qa_captions.txt: 9 HIGH and most MEDIUM entries are known tool artefacts (digits vs spelled-out numbers, per-word assumption). Judged against decoded frames: no spelling or number errors seen. Captions show "50", "5" etc. per script. Not defects.

## Narration vs script
Spoken line text in lines_timed.json is identical to SCRIPT-form lines.json (192 words in lines; owner kept narration). No ear checks. 13 lines, one voice (af_heart) only, confirmed in lines_timed.json. Delivery naturalness, pitch (not too deep) and robotic read are UNVERIFIED (cannot listen).

## UNVERIFIED
Naturalness, pitch, intelligibility of "Barényi" pronunciation, audibility of the SFX, whether the 0.10-0.14 s gaps sound rushed, Reels overlay clearance, pumping from the ducking (0.12 s smoothing in code).

## Verified
Decoded final.mp4 frames at 3.0, 23.9, 39.8, 55.4, 56.2, 63.45 s (caption look, position, accents; 3.0/23.9/39.8 decoded but only caption position confirmed). Read audio_qa.txt, audio_stdout.txt, captions_qa.txt, lines.json, lines_timed.json, words.json, make_bed_why.py, Why.tsx caption code. Computed gaps, caption durations, and windowed voice/bed margins from studio/public/why voice.wav and bed.wav.
