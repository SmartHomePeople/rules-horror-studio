# Reviewer reports, round 1 (render before the review fixes). Four independent Sonnet subagents, run in parallel.
Frames are 2 fps; t = (N-1)/2 s for f_N.

## R1 Retention: 7/10, flag only. 0 CRITICAL, 0 HIGH, 2 MEDIUM, 2 LOW
- MEDIUM 0:00-3.3 ceiling hook was a blurred blue gradient with no subject (first frame/thumbnail empty).
- MEDIUM 1:17.8-1:26 vote card holds 8 s, no new audio, no spoken prompt; suggest sting / trim hold.
- LOW five near-identical full-screen banner shots (bc1,5,6,7,8), bc7 holds 5.6 s; suggest insert cut-away.
- LOW 52.7-56.1 s 3.4 s silence while Easton walks (SFX presence UNVERIFIED by this reviewer).
Works: hook at 0.30 s, gaps all under a moving camera, escalation clear, reveal pushes in, vote readable.

## R2 Storyline: 6/10, no block. 0 CRITICAL, 2 HIGH, 2 MEDIUM
- HIGH 76.0-76.5 s feed face at `appear` is SMILING (hard rule: no smile ever), and has no cap/moustache unlike the Easton seen through the glass; smile tells viewer he is an imitator = confirms the broadcast.
- HIGH 62.9-64.5 and 67.5-69 s clue 3: number twelve's windows/door never visibly change; "floor by floor then all at once" illegible, dark-house hold shows a house that did not change.
- MEDIUM 56.1-58.3 number twelve's warm light weak. MEDIUM 15-17 s porch light going out not visible at thumbnail size.
- LOW gap at foot of door: no clear shadow of Easton. LOW vote card fair (equal size, A left, no glow/tick), B title wraps to 3 lines vs A's 2.
Clues 1 and 2 delivered. Continuity map 0 ordering problems.

## R3 Visual QA: 7/10, no block. 1 HIGH, 1 MEDIUM, 5 LOW
- HIGH 22-24.6 s screen_bc6: "INCLUDING PERSONS KNOWN TO YOU" overflows the white panel; "KNOWN TO YOU" cut by the footer strip; card left edge cropped.
- MEDIUM 52.8 s midknock: Easton swaps front card to side card in ONE frame (raised arm vanishes); reads as a pop.
- LOW 1:13-1:16 hard cuts are deliberate (dismissed). LOW captions at ~77% height may collide with Reels UI (UNVERIFIED). LOW reveal face on feed is hood-like with a smile (flag as decision). LOW vote shot lower 40% empty. LOW sweat drop over Nell's fringe; window reflection is only a faint sheen (disclosed).
Cross-check: DEAD CAMERA on 2D overlays = false positive by eye; 35 luma flicker frames harmless. Outfits, vote card A/B equality, one-word captions PASS.

## R4 Audio: 8/10, no block. 0 CRITICAL, 0 HIGH, 1 MEDIUM, 3 LOW
- qa_audio "CLIPPED SAMPLES / sample peak +1.4" is a FALSE POSITIVE (tool's mono downmix); deliverable peak -1.74/-1.45 dBFS per channel, true peak -1.5 dBTP, -14.6 LUFS, LRA 6.6.
- Voice margin from stems: worst bc8 +12.6 dB, median +16.7; no digital silence; low band +45 dB over high band (room tone, not hiss).
- MEDIUM final 9.4 s is vote card + heartbeat only, no spoken prompt. LOW 52.7-56.1 s gap intentional (footsteps present, -26/-28 dB RMS). LOW bc6 banner overflow (same as R3 HIGH).
Captions clean (188 words, min 0.145 s); how it SOUNDS to a human is UNVERIFIED.
