# ep01

Isolated project. Nothing here is shared with any other project.

```
BRIEF.md         the brief, and the canon truth
SCRIPT.md        beats and lines
continuity.json  what each beat delivers and requires  -> scripts/continuity_map.py
timeline.json    voices and event timing
voice/           takes, words.json, lines_timed.json
audio/           score, effects, stems
render/          the three.js + Remotion source for this project
qa/              measurement output -- never edited by hand
reviews/         the five reviewer reports and the consolidated decision
out/             renders and review copies
```

## The loop

```bash
python <skill>/scripts/continuity_map.py continuity.json --timing voice/lines_timed.json
python <skill>/scripts/qa_video.py out/final.mp4 qa/ --sheets
python <skill>/scripts/qa_audio.py out/final.mp4 qa/ --timing voice/lines_timed.json
python <skill>/scripts/qa_captions.py voice/words.json voice/lines_timed.json   # only if captioned
```

Then the five reviewers — see references/REVIEW_PROTOCOL.md.
