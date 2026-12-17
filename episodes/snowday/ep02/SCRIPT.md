# SNOW DAY, Part 2 (B branch: June kept the door locked)

Series: `snowday` · Episode 2 · Target ~55-60 s vertical (Part 1 as posted was 61.6 s) · Interactive (A/B vote)

Part 1's vote: **B, keep it locked.** This script is written to the canon in `OUTLINE.md`, which was fixed before
the vote went out. Format matches Part 1 v4: hook inside 2 s, rules arrive as Mum's texts, one-word captions, no
counters or badges, the last shot is the A/B card.

---

## Logline

June keeps the door locked. The knocking stops, but the shape in the glass doesn't leave until Mum's last rule
arrives. June counts the snowmen, and one is missing. By morning, someone has walked away from her door and gone
home to Theo's bed.

## Cast and voices (unchanged from Part 1: the owner approved these)

| Voice id | Who | Reference | Register |
|---|---|---|---|
| `narrator` | Narrator | `voices/refs/bm_george.wav` | Even, close, not theatrical. |
| `june` | June | `voices/refs/af_sky_kid.wav` (+3 st) | Whispering all night: she is hiding from the door. |
| `theo` | The voice at the door | `voices/refs/am_puck_kid.wav` (+2 st) | Theo's voice exactly as in Part 1. Pleading, never menacing. |

Mum appears only as texts. Pip and Mo stay out: they aren't in Part 1 as posted, and the standards rule out
characters who exist only to be introduced.

## Canon this episode adds (B branch; never state it in public)

Consistent with `OUTLINE.md` ("The truth"):

- The thing at the door is the **fourth snowman**, wearing Theo's voice. While it knocks, its place at the end of the
  drive is empty. That is why Mum's rule works: counting tells you whether the knocker came from the snowmen.
- It leaves when June starts counting, and it walks to Theo's house on Theo's feet. Snowmen leave no prints
  (Part 1: "No footprints. They're just there."), so its trail **starts at the porch**; nothing walked up to it.
- The coal-eyed snowman left on the porch **is Theo**. His blue cap is caught under its stick arm, and at dawn its
  head is turned toward June's window, as it was at the end of Part 1.
- The warning text came from Theo's phone, typed by Theo before he lost his hands. The voice at the door saying
  "I can't feel my hands" is the copy wearing what Theo felt. It's a rewatch clue, never explained.
- "Theo" came home at six, went straight to bed and hasn't spoken. That is the copy.

**Part 3 vote:**
- **A, dig out the porch snowman:** quietly correct in canon.
- **B, go to Theo's house:** walks into the copy.

Both options stay plausible. The bible says a snowman with a face can see and goes looking for whoever gave it one,
and Theo gave this one its face. So the porch snowman reads as the monster that took Theo, with his cap as a trophy,
just as easily as it reads as Theo. And "Theo's home" reads as relief just as easily as dread.

## The script

Durations are estimates at the narrator's natural pace (~2.9 words/s plus air), plus the held beats. They get
replaced by the real takes once `voice_v2.sh` runs.

| # | ~Time | Picture | Line id · voice | Spoken / on screen |
|---|---|---|---|---|
| 1 | 0.0 | **HOOK, dawn.** The porch, low and wide, noon preset desaturated. One line of boot prints starts at June's front door and leads away down the steps. The snow between the gate and the door is untouched. Creep in. | `n1` · narrator | "The footprints started at June's door." |
| 2 | 2.4 | Tilt down the clean snow by the gate: no prints coming in. | `n2` · narrator | "None of them came up to it." |
| 3 | 4.6 | **Hard cut to night.** The hall from behind June, on the bottom stair. The front door's frosted glass is lit blue from the porch lamp, with a dark shape in it at a kid's height. | `n3` · narrator | "Last night, she kept it locked." |
| 4 | 7.0 | Three slow knocks (the Part 1 motif). The shape leans close to the glass. | `k4` `k5` `k6` (sfx) | — |
| 5 | 9.8 | Same shot, pushing in on the glass. | `t1` · theo (door filter, as Part 1 `t3`) | "June, please. I can't feel my hands." |
| 6 | 12.6 | June's hand over her mouth (CU). Silence: the knocks don't come back. The shape stops moving and doesn't leave. Hold and creep 1.2 s. | `n4` · narrator | "It didn't leave." |
| 7 | 15.4 | **Phone buzz** (the Part 1 banner). Mum: *"Sorry, no signal. Last rule: if anyone knocks after dark, count the snowmen first."* Large type, held long enough to read. | — (text on screen) | — |
| 8 | 19.4 | June, lit by the phone, whispering to herself. | `j1` · june | "Count the snowmen first." |
| 9 | 21.0 | She scrolls up. Part 1's warning, *"June. Don't open the door. The real Theo is still outside."*, and the thread header: **Theo**. Push in on the name. | `n5` · narrator | "The warning had come from Theo's phone." |
| 10 | 24.2 | Living-room window, over June's shoulder, her breath fogging the glass. The street at night under the streetlights. Her finger touches the glass at each snowman as she counts. | `j2` · june | "One... two... three..." |
| 11 | 27.4 | Pan to the end of the drive, where the fourth stood in Part 1: an empty ring of packed snow. The drone motif cuts out. | `n6` · narrator | "The fourth was gone." |
| 12 | 29.6 | Whip back to the hall. The frosted glass is empty, just blue lamplight. No line. | — | — |
| 13 | 31.0 | Through the side window onto the porch: the coal-eyed snowman alone beside the door. Theo's **blue cap** is caught under its stick arm. Slow push onto the cap, 1.2 s. No line. | — | — |
| 14 | 32.6 | **Dawn**, June's bedroom window, curtains opening. The porch snowman's head is turned up toward her. One coal eye has slid down its face like a tear. | — | — |
| 15 | 34.2 | Overhead, dawn. The prints from hook (1) run from the porch, out of the gate and down Maple Street, the whole length of it, to Theo's house. His bedroom light is on. | — | — |
| 16 | 35.8 | **Phone buzz.** Mum: *"Theo's home. His mum says he came in at six, went straight to bed and hasn't said a word."* | `readtext2` · narrator | "Theo's home. He came in at six, went straight to bed, and hasn't said a word." |
| 17 | 41.6 | Back to the porch from inside, through the glass: the snowman, the cap, the head turned to the house. | `n9` · narrator | "So who came home?" |
| 18 | 43.4 | **A/B vote card** over the porch (Part 1 style). A: the porch snowman. B: Theo's lit window. | `n10a` · narrator (tempo 1.15) | "Comment A to dig out the snowman on the porch." |
| 19 | 46.6 | Vote card, holding and creeping. | `n10b` · narrator (tempo 1.15) | "Or comment B to go to Theo's house and see who's there. You decide their fate." |
| 20 | ~51.0 | Cut to black with the sting (Part 1 `black`). | — | — |

**Estimate:** about 51 s with these beats: 93 spoken words (~37 s of speech) plus ~14 s of picture-only beats. It lands short of Part 1's 61.6 s on purpose: the
standards say shorter is fine and padded is not. If the takes come in fast, beats 6, 13 and 15 are where to hold
longer. Don't add lines there.

### Line list for `timeline.json`

| id | voice | text |
|---|---|---|
| `n1` | narrator | The footprints started at June's door. |
| `n2` | narrator | None of them came up to it. |
| `n3` | narrator | Last night, she kept it locked. |
| `t1` | theo (door) | June, please. I can't feel my hands. |
| `n4` | narrator | It didn't leave. |
| `j1` | june | Count the snowmen first. |
| `n5` | narrator | The warning had come from Theo's phone. |
| `j2` | june | One... two... three... |
| `n6` | narrator | The fourth was gone. |
| `readtext2` | narrator | Theo's home. He came in at six, went straight to bed, and hasn't said a word. |
| `n9` | narrator | So who came home? |
| `n10a` | narrator, tempo 1.15 | Comment A to dig out the snowman on the porch. |
| `n10b` | narrator, tempo 1.15 | Or comment B to go to Theo's house and see who's there. You decide their fate. |

Non-voice cues: `k4` `k5` `k6` (knocks), `mom3` (rule text), `scroll` (Theo thread), `glassempty`, `cap`, `dawn`,
`headturn2`, `mom4` (Theo's home text), `vote`, `black`.

## Continuity checks (the standards' CRITICALs)

- **June only acts on what she's been told.** She counts only after Mum's rule arrives (beat 7, then 8, then 10). She
  read the warning text in Part 1, so scrolling back to it is legitimate.
- **Every setup pays off.** Part 1's caption question ("look at who sent it") is answered in beat 9. The hook's
  paradox (prints with none coming in) is paid off by Part 1's "No footprints", followed in beat 15. The empty glass
  in beat 12 follows from the count in beat 11.
- **No narration of what's plainly on screen.** The cap, the turned head, the coal-eye tear and the light in Theo's
  window are picture only. Narration carries only what the picture can't: the time skip (`n3`), the stillness
  (`n4`), the sender (`n5`) and the count result (`n6`).
- **Caption spelling:** "Mum", "six" (in words, as in Part 1's fix), "Theo's". `j2` must caption as One / two /
  three.
- **Consistent characters.** Theo's door voice uses the same voice settings and door filter as Part 1 `t3`. June
  whispers throughout; she never speaks at normal volume in this episode.

## Clues for a rewatch

- The porch snowman is exactly Theo's height (match June-to-Theo scale from Part 1).
- `t1` "I can't feel my hands" from something with no hands of its own.
- In the hook, the prints are Theo's trainer tread. Look closely at Part 1's run: it's the same tread.
- The head turn in beat 14 matches the Part 1 ending, toward June both times.

## Production notes

- **Reuse:** world.ts street and houses, the hall set and frosted-glass door, the porch stage, the phone banner and
  vote card, the knock, drone and sting motifs (`make_bed2.py` cues).
- **New:**
  - `dawn` light preset: the noon preset, desaturated and cooler, with long low shadows.
  - Footprint trail decal from porch to Theo's house, with untouched snow between the gate and the door.
  - Empty ring of packed snow at the end of the drive.
  - Theo's blue cap prop on the porch snowman (S1).
  - Second head-turn pose with a slipped coal eye.
  - Thread-header view on the phone showing **Theo**.
  - Light on in Theo's bedroom window at dawn.
- **Sound:** silence after the knocks is the scare, so leave it empty: no room tone swell. The drone runs from the
  knocks to the count and cuts dead on "gone". Dawn gets one thin gust and nothing else until the second phone buzz.
- **Voice:** run `tools/voice_v2.sh` with the existing refs. Theo's and June's settings are approved, so don't
  re-tune them.
