# Part 2 (Option B) consolidated review

Render: episodes/broadcast/ep02/final.mp4, 74.2 s (git-ignored). Five reviewers were run as separate Sonnet subagents (four in parallel, then the creative director with the four reports). None heard the audio. Reviewers saw the render before the round-1 fixes; only the fixes marked "verified" were re-checked, by me, on frames.

Scores: R1 retention 7, R2 story 8, R3 visual 7, R4 audio 8, R5 creative director 7.5. No CRITICAL, no block. Decision: SHIP WITH EXCEPTIONS.

Measured: -14.2 LUFS, -2.4 dBTP (qa_audio's clipped-sample flag is the mono-downmix false positive; ffmpeg astats on the file confirms), worst voice margin +11.6 dB, no digital silence, captions clean, continuity map 0/0/0, 2 hard cuts (the planned turn swap at 12.7 s), 5 frozen runs of 0.4-2.3 s.

Fixed after review: red door-bar block artifact (depth-of-field off on that shot, verified in a full-size crop), reveal camera pushes in (partly), vote cards 10 % smaller, card B text matches the voice ("basement window"), scratches +4 dB, he fades from the feed faster.

Accepted exceptions (owner to agree): 74.2 s vs 75-95 s; 8.6 s static first bulletin banner; the 12.7 s front-to-side card swap; feed opens on a smile (owner's choice, Part 1's last frame was flat-mouthed); lip-sync UNVERIFIED (Nell is only seen from behind); reveal figure still small (R1 HIGH, partly addressed); frozen 2.3 s hold at 52.2 s.
Not verified by anyone: how it sounds; the post-fix render by the reviewers; no cover/title card exists.
