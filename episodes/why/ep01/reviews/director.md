# Reviewer 5, Creative director: why/ep01 "THE MAN WHO BUILT CARS TO BREAK"

SCORE 6/10
Counts: CRITICAL 0, HIGH 3, MEDIUM 4, LOW 3
BLOCK: no (fix the HIGHs, then ship)

## First-pass impression (written before QA numbers)
Clear, well-paced explainer; the voice and captions carry it, the worked-example board (magenta 200 g vs yellow 20 g) is the best beat and is instantly legible. I drifted in 0:11-0:22 (brick wall, patent, boss close-up): lots of picture, little explanation. The cold open promises a crushing nose and I never saw a can-crush. The ending lands on text but the image does not: three dummies and two cars, I could not tell which car is the "decided to break" one. No vote or CTA, correct for the format.

## Findings

1. HIGH, 0:01.5-0:03.4 (hook). The line is "a nose built to crush like a drinks can", the picture is a tinted car (red to orange) with smoke rings and a white flash. Frames decoded at 0:02.0-0:03.4 show no folding wing or visibly crumpled nose; the macro is occluded by puffs. Hook promise unpaid, so the first 3 s read as a generic car. Fix: in story.ts hook shot, make the front wing visibly fold/accordion (scale-X squash of the nose block, clear can-like ridges) with the magenta tint on impact; keep puffs behind it. Owner: story.ts + world.ts (crumple nose).

2. HIGH, 0:03.5-0:08 calendar prop shows 1952 with day 18 highlighted (frames viewed). SCRIPT.md says the exact day is deliberately not used because sources disagree. A highlighted date is an unverified claim on screen. Fix: remove the red-circle highlight (or highlight nothing / whole year), re-verify. Owner: world.ts calendar prop.

3. HIGH, 0:50-0:63.4 (ending). Final image (frame 63.3 viewed): three overlapping identical dummies, one dark car with a blob nose and a grey car in foreground. No clear contrast of rigid-vs-crumple, no magenta/yellow coding, and the line is about "deciding how they break". The strongest idea in the script ends on the muddiest picture. Fix: end on a clean two-car comparison (rigid car: magenta, dummy slammed; crumple car: yellow, nose folded, dummy calm), dummies spread, camera pushing in; keep the hard cut on "should". Owner: story.ts final shot, world.ts. Hard cut to black at 1:03.37 is fine.

4. MEDIUM, 0:22-0:29 (the physics beat). "When a car hits a wall, the car stops. You don't." Frames 22.1-23.0 show an empty street with a wall edge for about 1 s before any car (viewed); the dummy lurch is shown but the crash itself and the contrast (car stops, body keeps going) is a tight side view of a magenta cabin, hard to parse at phone size. Fix: bring the car in earlier, show impact then dummy continuing relative to car. Owner: story.ts.

5. MEDIUM, 0:36-0:45 elephants. Three small grey elephants float above the board and drift off frame; they are never on a person. The joke (three elephants sitting on you) does not land visually. Fix: drop them onto the dummy/stack on the 5 cm side, then lift them off for the 50 cm side. Owner: world.ts + story.ts.

6. MEDIUM, edit count. Visible transitions (QA fast runs): 0:02.3, 0:03.4, 0:11.5, 0:18.7, 0:21.9, 0:28.9, 0:35.3, 0:56.6, plus the planned 0:00.8 cut: about 8-9 edits vs brief 1-4. They are whips/flashes (not true hard cuts as qa_video.py labels them), but a viewer feels about 9 scenes. Fix: merge at least 3 (e.g. fold 0:28.9 and 0:35.3 into continuous camera moves). Owner: story.ts.

7. MEDIUM, 0:11-0:22 pacing. Patent diagram, then an angry boss close-up for about 3 s (frames 18.8-21.7 viewed). The boss is a pure invention (script flags it as illustrative); the face is the only emotional beat but it holds on one pose and scales up on a push-in. Acceptable but low information. Fix: give boss one face swap (confused to wince) timed to "fall apart"; or shorten and use the time for the crumple visual. Owner: story.ts.

8. LOW, 0:48.6 the W111 is a boxy blue truck-like car with no fins; Barényi appears at 0:54, only about 9 s before the end, a flat standing figure. Fix: cheap tweak, add the fintail shape or tail fins; let Barényi appear earlier or walk in. Owner: world.ts.

9. LOW, captions: phrase captions are small, bottom-centre, white with outline, as briefed. Several are on screen under 0.12 s (QA MEDIUMs: "a", "the") and the caption "Bela Barenyi" shows without the accent at 0:54.5-0:55 in one frame (frame viewed showed "BELA BARENYI" cut at the edge). Fix: merge function words into neighbours in Why.tsx; check diacritic glyph. Owner: Why.tsx.

10. LOW, audio QA: voice margin thin (+6.3 to +8.7 dB) at n6, n7, n9, n11, n12, n13 (audio_qa.txt). Loudness -14.3 LUFS fine. Fix: lower bed 2 dB in those lines. Owner: make_bed_why.py.

## What works (keep)
- Script: 190-195 words, ends mid-sentence on "should", no CTA, one voice, no overlay cards, text on props only.
- Colour as data: magenta = 200 g, yellow = 20 g, board reads in under 1 s.
- Camera is always moving (QA: 97% of gaps; 2 static holds, longest 0.43 s, under 0.6).
- Numbers match SCRIPT.md (1952, 1959, 5 cm to 200 g, 50 cm to 20 g, 3 elephants).
- Opportunity: the single most memorable image would be a real accordion crush of the nose in the first 3 s (a drinks-can crumple in slow motion with a magenta flash). It is the title idea and currently missing.

## UNVERIFIED
- Reading speed at a real phone size (judged only from stills and contact montages).
- Whether the cold open is truly "under a second on the car" before the macro: cut at 0:00.8 was seen, the macro content itself was not legible.
- Elephant weight and sources (SCRIPT.md marks them assumption-dependent; not rechecked).
- Audio quality by ear (not listened to; relied on audio_qa.txt).

## Verified by me
Decoded and viewed montages at 10-15 frame steps for 0-16 s, 16-32 s, 32-48 s, 48-63.6 s, plus 22-34 s, 54-63.6 s, 2-3.6 s, 38-45 s, and the full-size frame at 63.3 s. Read SCRIPT.md, video_qa.txt, audio_qa.txt, captions_qa.txt, lines_timed.json. Did not read other reviewers' files.
