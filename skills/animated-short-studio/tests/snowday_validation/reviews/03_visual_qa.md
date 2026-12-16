# Reviewer 3 — Visual consistency and animation QA — SNOW DAY Part 1 (61.6 s, 1849 f)

*Independent parallel subagent. Model: sonnet. First pass, written without sight of any other report.*

**VERDICT: CLEAR. Score 7.5/10. Counts: 0 CRITICAL, 0 HIGH, 3 MINOR.**

## Inspection method (precise)
- Metrics: `video_qa.txt` only (`video_qa.json` not opened). The metrics are the net, not the verdict.
- Contact sheets **viewed (7)**: 004 (8-10 s), 006 (12-14 s), 008 (16-18 s), 012 (24-26 s), 018 (36-38 s),
  024 (48-50 s), 030 (60-61.6 s).
- Frames **decoded at full size (3)**: f600 (20.0 s), f1400 (46.7 s), f1534 (51.1 s).
- **UNVERIFIED:** all other sheets (24 of 31, including the 34.4 s and 35.1 s camera jumps and the 46.37 s
  hold), and all frames not listed. Anything outside those rests on metrics alone.

## Claim 1 — floor flicker: VERIFIED FIXED (one residual UNVERIFIED)
The 6 luma-flicker frames, triaged:
- **f360/f361 (12.00 s, amp 0.0805)** — cut from the green-sweater kid close-up to the wide (sheet 006). The
  amplitude is the content change; snow is stable across f362-391. **False positive.**
- **f529 (17.63 s, amp 0.006)** — cut to June's shocked reaction with the Mum banner popping in (sheet 008).
  Intentional story beat. **False positive.**
- **f768/f774/f777 (25.6-25.9 s)** — a street camera sweep where orange houses give way to purple lit-window
  houses at f768, plus a one-off bright shadow-stripe pass on the snow around f775-777 (sheet 012). One
  transition pulse, not every-other-frame alternation. Not decoded at full size, so strict z-fight cannot be
  ruled out. Treated as a likely lighting sweep, **UNVERIFIED**.
- **One-frame anomalies = 0**, which is the z-fight signature, so none present.

## Claim 2 — phone prop: CONFIRMED 7-21 s; NOT VISIBLE 46-52 s
- **7-21 s:** June (yellow cap, red sweater) holds a white phone in the same place on chest/hand at f240-244
  (8 s, sheet 004), f518-539 (17-18 s, sheet 008) and f600 (decoded, 20 s). **Verified.**
- **46-52 s:** f1400 decoded shows June as a cropped shocked face at the frame edge, no phone and no hand
  holding one. f1534 decoded and sheet 024 show only the door with a Messages banner from "Theo". In everything
  viewed, the text is delivered by the banner overlay alone. f1366-1399 and f1500-1533 not viewed. A banner is a
  standard device, so this is a gap, not a continuity break.

## Findings
1. **MINOR — 46.0-52.2 s (f1381-1566), door sequence.** June's phone is not visible while she reads Theo's
   text; the banner carries the beat. *Inspected:* f1400, f1534 decoded; sheet 024. *Correction:* show the phone
   in her hand, or accept the banner. *Method:* shot reframe or edit.
2. **MINOR — 51.13-51.53 s (f1534-1546), door close-up.** The 0.4 s frozen run is a pure flat-colour crop of
   the door (red, cream, blue) with no character and no creep; it reads as a freeze or abstraction (standards:
   every hold creeps). *Inspected:* f1534 decoded; sheet 024 neighbours. *Correction:* add a slow push or drift,
   or shorten the hold. *Method:* re-time or re-render.
3. **MINOR, UNVERIFIED — 25.6-25.93 s (f768-777), street sweep.** Abrupt colour/brightness shift (orange houses
   to purple, snow highlight pulse) looks like a lighting pop rather than an eased move. *Inspected:* sheet 012
   only. *Correction:* ease the light change across the pan; only if a re-render is happening anyway.

## False positives / dismissed flags
- **Camera jumps at 36.27-36.60 s (f1088-1098, peak 85.8 px/f)** — a deliberate swish pan from the lamp-lit
  house to the red house and snowman, with motion blur and no pop (sheet 018). Coincides with the planned
  36.33-36.73 s transition run.
- **Frozen runs at 60.33 s and 61.07 s** — the A/B card hold and fade to black (sheet 030). Deliberate.
  Near-black frames and shadow crush (18 frames, f1831-1848) are the same fade.
- **Highlight clip (87 frames)** — bright snow shots, within the stylised look.
- **Hard cuts on sheets 006 and 008** (f361, f386, f392, f498, f518, f529) — clean story cuts. Other hard cuts
  not viewed (UNVERIFIED).
- **Static holds** — the 0.87 s hold at 18.37 s shows June with changing expression, so not dead. The 3.03 s
  hold at 48.50 s is the door with banner and gradient texture. The 2.10 s hold at 46.37 s not inspected in full.

## Sweep for what metrics miss (within viewed sheets)
- **Characters:** the blue-cap green-sweater kid and yellow-cap red-sweater June keep the same colours,
  proportions and face style across every shot viewed. No deformed figures, wrong hands or clothing change.
- **Architecture and props:** houses, lamp posts, trees and snowmen consistent between shots. No vanishing
  railings, no floor texture change. No banister or balcony shot appeared in the viewed sheets.
- **Motion:** the kid's walk toward the door (sheet 012, f725-757) shows a stable gait. Foot planting not
  checked at full size — UNVERIFIED.
- **Lighting and shadows:** consistent per scene in the frames viewed, except the unverified 25.6 s sweep.

**Caveat:** this CLEAR covers only what was inspected. About 24 of 31 sheets and all undecoded frames rest on
metrics alone.
