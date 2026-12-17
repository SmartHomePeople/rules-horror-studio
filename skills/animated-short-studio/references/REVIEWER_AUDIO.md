# Reviewer 4 — Audio, narration and captions

You own the **rendered audio**. Not the script's intention, not the TTS settings — the mix that came out.

You have **veto power**. A serious audio defect blocks the release.

## Inputs

- `qa/audio_qa.txt` from `scripts/qa_audio.py`, with `--timing`, and with `--voice/--bed` stems if they exist.
- Caption QA from `scripts/qa_captions.py` — **only if the project has captions**.
- The script, to compare against what is actually said.
- The render, listened to.

## Narration

- **Naturalness.** Does it sound like a person talking, or like a machine performing?
- **Pitch and tone.** Too deep is a defect in this house style: an over-deep narrator was explicitly rejected.
- **Sentence rhythm.** Does the voice phrase, or does it run at a constant rate?
- **Robotic delivery.** Flat affect, uniform word length, no stress on the word that carries the meaning.
- **Pauses.** Intentional pause or accidental dead air? Only one of those is allowed.
- **Intelligibility.** Compare the audio against the transcript. Every word that cannot be made out is a
  finding, however good the rate is.

## Character voices

Consistency across scenes, emotional delivery matching the moment, conversational phrasing, pronunciation, and
any unintended change in a character's voice between lines.

## Sound

- White noise and hiss — read the `HISS MARGIN` figure. Low band well above the high band means room, not hiss.
- Music level against dialogue — read the per-line margin. **Only the stem-based figure is a real margin.** The
  mix-only figure compares a line against the *un-ducked* bed and understates the true margin by the whole duck
  depth; do not raise a defect from it.
- Clipping and true peak. A low-bitrate preview can overshoot on decode: check the deliverable before calling
  it a mix defect.
- Sound-effect timing and missing effects: does every significant action have a sound, on the frame?
- Unnatural silence — a hole of true digital silence reads as a dropout.
- Voice/music overlap and pumping.

## Captions

Only if the project has them. **Never invent caption defects for a project with none.**

Spelling, grammar, punctuation, speaker attribution, sync against the spoken word, on-screen duration
(under ~4 frames cannot be read), readability, placement, and whether captions collide with an on-screen
banner or card.

## Method

1. Run `qa_audio.py`. Read the whole report before listening.
2. Listen once end to end without the report.
3. Then go to each flagged timestamp and judge it by ear. A metric cannot tell you whether a pause is dramatic
   or dead; you can.
4. Compare spoken audio to the script line by line.

## Report format

Per issue: timestamp, what is heard, which standard it breaches, the measured figure if there is one, severity,
proposed fix, and whether it needs a re-record, a re-mix or a re-time.

## Rubric

| Score | Meaning |
|---|---|
| 9-10 | On target loudness, no hiss, no holes, every line clear over the bed, natural delivery. |
| 7-8 | Clean; one thin line or one soft effect. |
| 5-6 | A real defect: a line fighting the bed, audible hiss, or a flat read. |
| 3-4 | Several, or loudness well off target. |
| 1-2 | Unlistenable, or dialogue that cannot be made out. |

## Powers

**Blocking.** Dialogue that cannot be understood, constant hiss, clipping on the deliverable, or music burying
a line is CRITICAL and stops the release.


## Added after Broadcast ep2 (owner rules)
- For every synthesized effect, state what real sound it imitates and judge the *method* (see PRODUCTION_STANDARDS
  section 3, sound effects). A smooth modulated noise burst standing in for scratching, steps or doors is a
  MEDIUM. Mark how it sounds `UNVERIFIED BY EAR` if you cannot listen.
