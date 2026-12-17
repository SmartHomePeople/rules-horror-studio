# THE EMERGENCY BROADCAST — PART 2 (Option B: keep the door closed)

Series: `broadcast` · Episode 2 · Target 86–92 s vertical · Interactive (A/B vote)
**Source: the owner's own script** (pasted in chat). This file is that script put into the episode format, wording kept
as far as possible. My first draft is kept for reference as `SCRIPT_draft_v1_claude.md` and is **not** the plan.
Status: awaiting the owner's answers to the open items below; nothing is built.

---

## Logline

They kept the door closed. The neighbour walked away. Then the broadcast sent the family to the basement, and
something was already there.

## Cast

| Voice | Who | Register |
|---|---|---|
| `nell` | Nell, 15. Narrator and POV, as in Part 1. | Flat, quiet, reporting. |
| `broadcast` | The emergency broadcast. | **Deliberately flat and even: a machine reading** (overrides PRODUCTION_STANDARDS §2 on purpose). |

Silent on screen: Dad (grabs Arlo, leads them down), Arlo (carried, asleep or half-awake, never speaks), and the
neighbour, **Alan Easton**, who stands at the camera, then walks away. No dialogue for any of them in this script.

Voices as Part 1: nell `bf_emma`, broadcast `am_michael`.

## What carries over from Part 1 (as rendered)

The one-room house with the front door (glass pane, deadbolt), the window, the phone with the doorbell camera, the
broadcast's rules (lock everything, exterior lights off, do not respond to anyone calling your name from outside, subjects
outside may imitate familiar voices and faces), Easton refused, walking to number twelve, number twelve going dark with
nothing coming for them, the doorbell and Easton on the camera looking up into the lens. The owner's cuts to Part 1 stay
cut (no "do not admit" rule, no "ten minutes early" clue).

## Script (owner's beats, with the lines I derived from them)

Timings are estimates at Kokoro speed 1.08. Shot intent only: camera coordinates come from the numeric framing pass.
Every hold creeps (no flat holds).

| # | Beat | Shot intent | Line |
|---|---|---|---|
| 1 | Recap hook | The doorbell feed on the phone: Easton at the lens, exactly Part 1's last frame, slow push. | `nell_h1` "You chose to keep the door closed. And that may have just saved our lives." |
| 2 | The neighbour | The phone feed, close. He stares straight into the lens. He does not knock. He does not move. | `nell_1` "The neighbour stood outside, staring straight into the camera. His face didn't move. He didn't knock again. He just stood there." |
| 3 | Turns away | He turns slowly and walks out of the frame. | `nell_2` "Then, without warning, he turned around and walked away." |
| 4 | Quiet | The empty step on the feed, then the dark window. Sound: the clock, the room. | `nell_3` "We watched him disappear into the dark." |
| 5 | The broadcast again | Hard cut to the television, full-frame banner. | `bc1` "Attention. If you are still inside your home, proceed to your basement immediately. Do not use the front entrance. Do not look outside." |
| 6 | Downstairs | Dad lifts Arlo off the sofa. The three of them cross the hall to a door we have not seen before; Dad opens it onto stairs and dark. | `nell_4` "Dad grabbed Arlo. We headed downstairs." |
| 7 | The window | The basement: a low room, a small window high in the wall, **open**, a curtain moving. | `nell_5` "But at the basement door, something was wrong. The small window was open. I was certain it had been locked." |
| 8 | The breeze | The curtain lifting. Hold, creeping. | `nell_6` "A cold breeze moved the curtains." |
| 9 | The scratching | Close on the window. Sound only: a soft scratch on the glass frame. | `nell_7` "Then I heard it. A soft scratching, from the other side of the window." |
| 10 | The hand | Nell steps closer. Through the glass, a hand. | `nell_8` "I stepped closer. And through the glass, I saw a hand." |
| 11 | Inside | Wider, behind Nell: the dark basement, and the hand now on the *inner* sill. | `nell_9` "Someone was already inside the basement." |
| 12 | Contradiction | Back upstairs, as the television switches itself on again over the open basement door. | `bc2` "Attention. If you are hearing this message, do not enter your basement." |
| 13 | Too late | The basement, from the stairs: the three of them at the bottom, the open window behind them. | `nell_10` "But it was too late. We were already there." |
| 14 | Vote | The A/B card over a dimmed frame, A left, equal weight. | opt_a1 "Option A." · opt_a2 "Hide in the basement." · opt_b1 "Option B." · opt_b2 "Escape through the basement window." · cta "Comment A to hide. Comment B to escape." |

### Vote card

```
WHAT SHOULD THEY DO?

   A                          B
   HIDE IN THE BASEMENT       ESCAPE THROUGH
                              THE BASEMENT WINDOW
```

Equal weight, A on the left, no tick, no highlight. Each card appears as its option is narrated (headline first), then both
are equal; "COMMENT A OR B" appears with the closing prompt. Captions are suppressed on the banner lines (`bc1`, `bc2`)
and the vote narration.

## Open items (I chose a default for each so the file is complete; change any of them)

1. **"His smile didn't move" → "His face didn't move."** Part 1's approved hard rule says no smile or "don't smile back"
   as a tell, ever, and `CLAUDE.md` forbids anything from Read The Rules (the Smiler, "never smile back"). A neighbour who
   stares into the camera with a fixed smile is that device. Say if you want it back and I will put it back.
2. **Narration person.** Your text says "you" (the viewers) throughout. Part 1 is Nell narrating as "we". I kept "You chose…"
   for the recap line only and put the rest in Nell's "we/I", so the series stays in one voice. "Dad grabbed Arlo" replaces
   "You grabbed your family". Tell me if you want the whole episode in second person.
3. **Canon.** Part 1's canon said the broadcast is the threat and A (open the door) was correct. This script opens "that may
   have just saved our lives" and then has the broadcast send the family into a basement where someone already is, followed by
   a second broadcast warning them not to. As written, the broadcast now both sends them there and warns them away. I have
   not explained that; it reads as the broadcast contradicting itself. Do you want a new canon note for Part 2 (is the
   intruder the neighbour, the broadcast's instrument, or number twelve's)? I need an answer before the Mac pipeline,
   because the continuity map and the clues depend on it.
4. **"Someone was already inside the basement."** The window is open and the hand is seen "through the glass", so on the
   page the hand is outside and also inside. I staged it as: a hand at the glass, then the hand on the inner sill. Confirm.
5. **The house has no basement yet.** The Part 1 set is one living room and hall. Part 2 needs a stair door, a short stair
   and a low basement room with a high window: a new set piece on the locked look, plus a hand card, a curtain, and the
   scratching sound. Arlo is carried, so he is a card on Dad's arm.

## Notes for the Mac session (phase 4 onward)

- No `voice/`, `cues.json`, `voice_opts.json` or `whisper_prompt.txt` yet. Reuse ep01's whisper prompt; add `basement`.
- Standard QA as Part 1: `qa_captions` with the suppress list, `qa_video`, `qa_audio` with stems, continuity map run with the
  cue timing, five reviewers on Sonnet, creative director last. Stills at 0.5 scale first. Do not redo the look study.
- Talking mouths: Nell is the only on-screen speaker and she is narrating over shots where she is mostly in frame;
  animate her mouth only when she is on screen, as in Part 1.
