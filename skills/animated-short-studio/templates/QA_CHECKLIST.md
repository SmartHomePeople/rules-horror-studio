# QA checklist

Run before any review. Every line is either a measured number or an inspected frame.

## Automated — run all of these

- [ ] `qa_video.py <render> qa/ --sheets` — every frame
- [ ] `qa_audio.py <render> qa/ --timing voice/lines_timed.json [--voice v.wav --bed b.wav]`
- [ ] `qa_captions.py voice/words.json voice/lines_timed.json` — **only if the project has captions**
- [ ] `continuity_map.py continuity.json --timing voice/lines_timed.json`

## Structure

- [ ] Duration within the brief
- [ ] Resolution, fps and aspect as specified
- [ ] No unplanned hard cuts
- [ ] No frozen run ≥12 frames that is not a deliberate hold to black
- [ ] Zero one-frame anomalies
- [ ] No near-black or blown frames outside the planned ones

## Camera

- [ ] No static hold ≥8 frames with a dead camera (read the zoom figure before judging)
- [ ] No unexplained camera jump >12 px/frame
- [ ] Every hold creeps

## Image

- [ ] No shadow crush, no highlight clipping outside intent
- [ ] No luma flicker
- [ ] Colour and light consistent within each scene

## Audio

- [ ] Integrated loudness on target (-14 LUFS), true peak under ceiling
- [ ] Zero clipped samples **on the deliverable**, not the preview
- [ ] No digital-silence hole ≥0.2 s
- [ ] Hiss margin healthy — quiet passages are low-frequency room, not noise
- [ ] Every line clears the bed by ≥9 dB (stems required for a real figure)
- [ ] Dead air under a third; no gap ≥1.2 s that is not dramatic on purpose

## Captions (only if present)

- [ ] Spelling matches the script exactly
- [ ] Every scripted word captioned, except deliberate suppressions
- [ ] No word on screen under ~4 frames
- [ ] No overlap between consecutive words
- [ ] Nothing collides with a banner or the vote card

## Story

- [ ] Event map built
- [ ] No character acts on information that has not reached them
- [ ] Every payoff has a setup; every setup is used or deliberately held for a sequel
- [ ] Mystery and plot hole distinguished explicitly

## Interactive

- [ ] Both options plausible
- [ ] The resolving clue is present and findable
- [ ] The question is clear without a rewatch
- [ ] The canon truth is written down before publication
