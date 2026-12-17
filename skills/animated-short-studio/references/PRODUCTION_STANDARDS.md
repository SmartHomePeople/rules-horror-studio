# Production standards

The owner's standing preferences. They apply to every project unless a brief explicitly overrides them. These
are not style suggestions; they are the bar a render has to clear before it is shown to anyone.

Every one of these was learned from a real correction on a real episode. Where a rule has a story behind it, the
story is kept, because the story is what stops the rule being argued away.

## 1. Storytelling

**Wanted**

- Fast, engaging short-form horror. 75-95 s is the house length; shorter is fine, padded is not.
- The hook lands inside the first 2 seconds. A paradox or a wrong detail stated flat, with no preamble.
- Rules arrive through dialogue, texts and images. Never a character reading a rulebook to camera, and never a
  static sheet of paper held up for the viewer.
- Clear cause and effect. Every beat is caused by the one before it.
- Characters behave consistently and only ever act on what they have been told.
- Important actions get real visual emphasis. If a thing matters, the camera is on it when it happens.
- Subtle clues the audience can find on a rewatch.
- Choices that genuinely matter, with consequences that are interesting either way.
- A cliffhanger that makes the next episode worth waiting for.

**Not wanted**

- Characters who exist to be introduced.
- Repeating information the audience already has.
- Narrating what is plainly on screen.
- A rule introduced after the moment that needed it.
- A character reacting to a message they have not received. *(This was a real CRITICAL: June acted on Mum's
  warning before it arrived. `scripts/continuity_map.py` exists specifically to catch it.)*
- Events with no narrative purpose.
- A reveal that arrives before its setup, or a setup that never pays off.

Every scene earns its place or it is cut.

## 2. Narration and voices

- Natural and human. **Not** a deep theatrical movie-trailer voice. *(An early narrator was rejected as too
  deep; the fix was a lighter read, not more processing.)*
- Not robotic. Natural sentence rhythm, consistent volume and tone.
- Pauses are placed on purpose. Dead air is not a pause.
- Character dialogue sounds conversational and matches the character's emotional state, and the same character
  sounds the same in every scene.
- Nobody sounds like they are reading.
- **Do not trade intelligibility for words per second.** A high rate is not the goal; momentum is.

Practical note that produced the biggest single jump in voice quality: a cloning TTS copies the *rhythm and
energy* of its reference clip, not just the timbre. A casual, fast reference read plus a low classifier-free
guidance value gives natural children. A slow, declamatory reference gives a robot no matter what the text says.

## 3. Audio

Check every time: white noise, background hiss, clipping, inconsistent volume, poor mixing, music over
dialogue, missing effects, mistimed effects, unnatural silence, voice/music overlap.

- Target -14 LUFS integrated, true peak at or under -1.0 dBTP. Use two-pass loudnorm with measured values; a
  single pass misses.
- **No broadband hiss.** Hiss lives above 2 kHz. A quiet passage should be low-frequency room, not noise.
- **No holes of digital silence.** A gap that falls to true zero reads as the sound having dropped out. Put a
  low room floor (roughly 60-340 Hz, about -54 dB) under the whole piece instead.
- Duck the bed across **whole spoken lines**, not word by word; word-level ducking pumps.
- Every line should sit at least 9 dB over the bed. Under 6 dB the bed is competing with the words.
- A low-bitrate preview can overshoot on decode. Judge clipping on the deliverable, not the review copy.

### Sound effects must sound like the real thing (owner feedback, Broadcast ep2)

A synthetic effect that is "noise with an envelope" reads as fake. Build each one from how it is really made.

- **Scratching** (nail, claw, glass, wood): stick-slip. Irregular dry grains at 60-130 per second with random
  amplitude, a thin ring in the 3-4 kHz band that glides down in pitch, a slow drag envelope, a little body.
  Never a smooth sine-modulated noise burst. Vary each instance (length, pitch) so three scratches are not one clip.
- **Footsteps, doors, cloth, breath**: vary every instance; never loop one sample.
- Tie an effect to the word or beat it belongs to, and keep it audible (about 8-11 dB under the voice, not 20).
- Before shipping, name what each effect is meant to be in a line and check the synthesis does that. If you
  cannot hear it, mark it `UNVERIFIED BY EAR` in the report; do not call it done.

## 4. Visuals and animation

Not a slideshow of images with zoom on them. Real movement.

- Characters move, the environment moves, the camera moves.
- Layered depth, parallax, real compositing, believable interaction with objects.
- Lighting, geography and character appearance stay consistent shot to shot.

Hunt for: flickering floors, missing railings, architecture that changes, objects that vanish, deformed
characters, wrong hands, clothing that changes, broken shadows, things that teleport, bad walk and run cycles.

Two that have actually happened and cost a re-render each:

- **A floor flickering white.** A ground plane exactly coplanar with an interior floor z-fights and alternates
  every other frame. It is invisible in stills and obvious in motion. `qa_video.py` finds it as one-frame
  anomalies; the fix is to separate the two surfaces in y.
- **A prop that never appears.** A 3D object placed beside a camera-facing billboard can sit *behind* the card
  along the view axis and never be seen. If a character must hold something, draw it on the character card.

## 5. Editing and retention

Every second earns its place.

- No dead air, no establishing shot that establishes nothing, no repeated camera move, no zoom for its own sake.
- **No static sequence.** Every hold creeps. A flat hold reads as a freeze to a viewer and to QA.
- No long stretch without new information. Over ~1.2 s with no story event is a hole.
- Momentum is maintained to the final frame.
- **Movement scenes are short and the voice keeps going (owner rule).** When someone walks (a neighbour
  leaving, a parent carrying a child to the basement), do not give the walk its full real-time length in silence.
  Keep any stretch with no voice under about 1.2 s while people walk; at most 2 s for a pure scare beat, and one
  such hold per film. Speed the walk up (about 1.6-1.8 m/s for a hurried walk), shorten the path, or cut away
  mid-walk, rather than padding a pause. A viewer who hears nothing for 2-3 s scrolls away. Run
  `scripts/qa_pacing.py` on the timed lines and fix every flag before rendering.
- A shorter film than the target is better than dead air. Say so in the report; never pad.

### Recurring-villain look (interactive horror)

Once the owner supplies a reference for the creature or smile, apply it to **every** appearance in the film:
the 3D cards, any 2D feed or overlay drawing, covers and cut-away faces. Search the code for every place the
character's face is drawn (cards, phone/camera feeds, thumbnails) before you call the change done.
Hide-and-seek stakes: never put the family and the threat in the same frame if that makes the right vote
obvious; imply presence (mist, eyes, a grin far off) instead.

## 6. Captions

Captions are **off by default**. The upstream pipeline specifies none and that stands.

When a project does use them (this owner's interactive horror does: one word at a time, white bold, thin black
outline), they are checked for spelling, punctuation, sync, speaker attribution, readability, timing, placement
and consistency. A caption word on screen for under about 4 frames cannot be read -- that is a defect.

Never invent caption defects for a project that has no captions.

## 7. Interactive episodes

- The final shot is the A/B vote card.
- Both options must stay plausible. If one is obviously correct the vote is dead and so is the comment section.
- The clue that resolves it is placed, not withheld. The audience should be able to get it and still argue.
- One option may be quietly correct in canon; never confirm which in public.
- The canonical truth is written down in the project's own outline before the vote is published, so the branch
  that wins is written to a truth that already existed rather than invented afterwards.

## 8. Process

- Autonomous by default. Decide sensible defaults rather than asking.
- Ask only for: anything needing a password or a purchase, publishing to social media, or deleting files you
  did not create.
- Check stills at 0.5 scale before any full render.
- Commit and push after every finished step.
- Keep agent use proportionate: no swarm where one pass will do, but the five reviewers are the exception and
  are worth running properly.
