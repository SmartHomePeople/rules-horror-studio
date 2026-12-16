# Review protocol

How the five reviewers run, how they score, and who can stop a release.

## Independence

Each reviewer examines the render against its own criteria and **writes its findings before reading any other
reviewer's report**. Where the harness provides subagents, run the five in parallel, each given only:

- its own `REVIEWER_*.md`
- `references/PRODUCTION_STANDARDS.md`
- the QA output it needs (see each file's "Inputs")
- the render itself, and the script/timeline

Do not give a reviewer another reviewer's findings during its first pass. Consolidation happens afterwards and
is the creative director's job.

If genuine subagents are unavailable, run five separate passes with separate instructions, and state plainly in
the final report: **"five sequential passes, not independent agents"**. Never describe sequential passes as
independent agents.

## Severity

| Level | Meaning |
|---|---|
| **CRITICAL** | Breaks the story, or seriously damages the viewing experience. Blocks release. |
| **HIGH** | Significantly reduces immersion, retention or production quality. Blocks unless explicitly accepted in writing. |
| **MEDIUM** | Noticeable; should be fixed. |
| **LOW** | Polish, or an optional improvement. |

## Evidence

Every finding carries evidence: a timestamp, and either a measured figure from `scripts/` or a frame that was
actually decoded and looked at.

- **Do not invent issues to fill a report.** An empty section is a valid result.
- If something could not be checked, mark it `UNVERIFIED` and say why. An unverified item is not a finding and
  does not score.
- Do not report a defect that a measurement flagged but inspection disproved. Say the measurement produced a
  false positive and move on.

## Veto

| Reviewer | Power |
|---|---|
| 1 Retention | Flags engagement problems. No block. A HIGH here is advisory but must be answered. |
| 2 Storyline | **Blocks** on a narrative contradiction or an ordering defect. |
| 3 Visual QA | **Blocks** on a visual continuity defect. |
| 4 Audio | **Blocks** on a serious audio defect. |
| 5 Creative director | Makes the final integrated decision. **Cannot override a block from 2, 3 or 4.** |

The creative director may record an **accepted exception**: a HIGH that ships unfixed, with a written reason and
the owner's agreement. A CRITICAL cannot be accepted as an exception. Exceptions are disclosed in the final
report.

A high average score never cancels an unresolved CRITICAL. Scores and blocks are separate axes: report both.

## Scoring rubric

Each reviewer scores out of 10 against its own rubric (in its own file). The shared anchors:

| Score | Meaning |
|---|---|
| 9-10 | Nothing to fix in this domain. Would ship as is. |
| 7-8 | Solid. MEDIUM/LOW findings only. |
| 5-6 | Works but is visibly compromised. At least one HIGH. |
| 3-4 | Significant problems; a viewer would notice without being told. |
| 1-2 | A CRITICAL defect in this domain. |

A reviewer that issues a block cannot score above 5 in its own domain.

## Consolidation

The creative director produces:

1. The scoreboard (all five, with counts by severity).
2. A prioritised correction list, CRITICAL first, each mapped to: evidence, timestamp, explanation, proposed
   fix, responsible production agent/file, and verification method.
3. The release decision: **SHIP**, **FIX AND RE-REVIEW**, or **BLOCKED**.

## Issue lifecycle

Every issue carries exactly one status:

`identified` -> `in progress` -> `fixed` -> `re-rendered` -> `verified`

plus `accepted exception` as a terminal state for a HIGH that ships unfixed.

**An issue is never marked `fixed` on the strength of a code change.** It becomes `verified` only when the
newest render has been measured or looked at again and the defect is gone. If a re-render has not happened, the
status is `fixed`, not `verified`, and the report says so.

## Re-review

- A targeted fix: re-run the reviewer that raised it, plus reviewer 3 if any frame changed.
- A change to story order, timing or the mix: re-run all five.
- Stop when the stopping criteria in `SKILL.md` are met. Do not loop indefinitely; if two rounds fail to clear
  the same HIGH, escalate it to the owner as a decision rather than continuing to grind.
