# SNOW DAY, Part 1 — v3: what changed, point by point

Answers your revision brief in its own order. Everything here is in the code; the file to watch is
`out-shared/SnowDayEp1_preview.mp4` once the render lands.

## 1. The constant white noise — gone

The hiss was mine, not the render. The old sound bed laid a continuous band of filtered noise (200 Hz–5 kHz) under
the whole film at about −36 dB to act as "wind". A steady broadband floor like that *is* hiss, and compression makes
it worse.

What it is now: there is **no noise floor at all**. Air only exists as five shaped gusts, each low-passed below
about 450 Hz, each with a beginning, a peak and an end, placed where the picture asks for one:

| When | What |
|---|---|
| the empty yard | one soft gust |
| under June and Theo talking | one softer gust |
| the run | one gust that climbs about 9 dB as they run |
| after Theo is gone | almost nothing, and very low |
| the porch reveal to the end | one slow swell |

Measured on the new bed: energy above 3 kHz sits at −60 to −100 dB between effects, instead of running flat
underneath. The only high-frequency content left is transient — footsteps, the phone alert, the knocks, the
handle, the final sting.

## 2. Dead air — cut from 7 gaps to 0 unnecessary ones

Speech now covers **62 %** of the film. The longest narration-free stretch is 3.0 s, and each remaining gap is a
beat that is doing work:

| Gap | Length | What fills it |
|---|---|---|
| after "No footprints." | 2.4 s | the phone alert, and June reading it |
| between the two coal eyes | 1.5 s | the two pushes, in close-up |
| after "It's friendly." | 2.1 s | the held face, then the second alert |
| after "Theo didn't." | 1.9 s | silence, then his phone buzzing in the snow |
| before "Four." | 1.2 s | the pan finding the fourth |
| before his voice at the door | 3.0 s | three knocks |
| reading his text | 2.9 s | the message is on screen, in large type |

Two new lines were written specifically to close the two stretches that had nothing: **"She knew that voice."** as
she crosses the hall, and **"So who knocked?"** over the porch reveal. The second one also hands the comments their
question.

## 3. Narrator — no longer deep

The old narrator was Onyx, then Lewis, pitched down 2 semitones: about 110 Hz, bass-heavy, trailer-ish.

New narrator: **George, with no pitch shift at all.** Measured median 124 Hz — a normal man's speaking pitch — with
the widest natural pitch range of the candidates and a 2.8 words/s pace. Nothing is being resampled, so there is no
shift distortion. `cfg` is 0.35, which makes Chatterbox follow the reference's own rhythm rather than flattening
into even stresses.

## 4. Theo (and now June) — a different approach, not another take

The real cause: Chatterbox copies the **rhythm and energy of its reference clip**, not only the timbre. Every
reference so far was the same slow, even, "narrator" paragraph, so every character came out reading a script.

What changed:
- Both children are now cloned from a **casual reference read** — short, overlapping, excited sentences
  ("No way, that's so cool! Come on, hurry up, we're gonna miss it.") generated at 1.12× speed.
- `cfg` dropped to **0.25** (from 0.4). Lower cfg follows the reference's prosody instead of the text's punctuation,
  which is what removes the even, metronomic delivery.
- `exaggeration` now varies **per line**: 0.75 for Theo's shrug, 0.8 for "See, June? It's friendly.", 0.65 behind
  the door; 0.6 for June's warning, 0.85 for her shouting.
- Every line is generated as its own short segment, so nothing is stitched and no line inherits another's pacing.
- Theo is pitched **+2 st** (about 155 Hz — a teenage boy), not +5 st, which was pushing him into a child's range
  and sounding synthetic. June is +3 st.
- Three takes per line are still scored by Whisper, but the pick is now the one closest to a **natural pace for
  that voice**, not the shortest, which used to reward rushed reads.

**If this still isn't enough**, the honest ranking of free, commercially usable options on your Mac:

1. **Record Theo yourself, or a friend.** Four short lines, two minutes, a phone. Nothing synthetic beats it, and
   it costs nothing. This is my recommendation if v3's Theo still doesn't convince you.
2. **Qwen3-TTS** (Apache-2.0, clones from a few seconds of reference, runs on Apple Silicon) — the strongest free
   alternative with cloning, and worth a bake-off against Chatterbox on the same four lines.
3. Stay on Chatterbox. One guide claims its maintainer retired the project in August 2026; the weights and the MIT
   licence are unaffected either way, but it argues for having Qwen3 tested as a fallback.

Fish Audio S2 Pro and Higgs TTS 3 sound good but are research- or non-commercial-licensed, so they are out.

## 5. The story sequence — rebuilt exactly as asked

1. **Hook** — three faceless snowmen, no footprints. (unchanged)
2. **Mum's rule.** The "late from work" message is **deleted**. The first message is the rule itself:
   *NEVER GIVE A SNOWMAN A FACE.* June is on screen holding her phone, its screen lit in her hands, her head
   tipped down, reading it. The phone is a real object in the scene, not just an overlay.
3. **June warns him** — *"Theo, Mum just texted. Don't give the snowmen faces."*
4. **Theo ignores her** — *"Yeah, yeah. It's snow, June."* Then he walks across to the snowman, crouches, picks up
   the coal, pushes in one eye, then the other, and turns to her: *"See, June? It's friendly."*
5. **Mum's second message** — *RUN HOME. LOCK THE DOORS. NOW.* June reads it on the same phone, and shouts:
   *"Theo, we need to run home and lock the doors!"*
6. **They both run.** Real movement: two walk cycles on real paths, footprints appearing behind each of them, the
   light going from noon to dusk across the shot, the streetlights coming on one by one. Three cuts — wide, boots
   at snow level, her door.
7. **He disappears.** She reaches her porch and turns. The street behind her is empty. His prints stop in the
   middle of the road, and his phone is lying face-up in the last one, buzzing. Nothing explains it.

The fourth snowman and the knocking now come **after** the disappearance, counted through her front window once
she is locked in — which makes the fourth one land harder, because by then Theo is already missing.

## 6. Pacing

59 s. 22 shots, average 2.7 s. Nothing is held to fill time.

## 7. Sound design

Added or rebuilt: the phone alert (buzz + two-note tone) on each of Mum's messages; a soft tap on the glass as
June lifts the phone and a click as it locks; two gritty coal pushes; separate footstep trails for Theo (left,
quieter) and June (near, louder) on their real paths and speeds; wind climbing through the run; the dusk pad
building about 10 dB across it; everything dropping away the instant his footsteps stop; and his phone buzzing
**five times**, getting louder, at −13 dB — the loudest sustained effect in the film after the knocks.

Effects now duck 7 dB under speech, as the music already did, so no effect sits on top of a line.

## 8. Checklist

- [x] No constant background white noise
- [x] No unnecessary narration-free stretches
- [x] Narrator less deep (124 Hz, unshifted)
- [x] Theo conversational: casual reference, low cfg, per-line direction
- [x] No unnatural AI pauses (takes picked on natural pace)
- [x] "Late from work" message removed
- [x] June visibly checking her phone, phone visible in scene
- [x] June warns Theo before the face
- [x] Exactly two coal eyes, friendly line after the warning
- [x] Mum's urgent message after the face
- [x] June tells Theo to run and lock the doors
- [x] Both children run
- [x] Theo shown running before he disappears
- [x] His phone left buzzing in the snow
- [x] The disappearance is clear and unexplained
- [x] Continuity kept: Pinewhistle, three snowmen, the fourth, the knock, the clue, the A/B vote
