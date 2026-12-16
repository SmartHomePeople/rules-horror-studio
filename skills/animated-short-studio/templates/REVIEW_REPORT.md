# <project> — quality control report

**Render reviewed:** `<file>` · `<duration>` · `<resolution>` · `<fps>` · commit `<sha>`
**Date:** <date>
**Review mode:** five independent parallel agents  ·  OR  ·  five sequential passes (state which — never claim agents if they were passes)

## Scoreboard

| Reviewer | Score / 10 | Critical | High | Medium | Low | Verdict |
|---|---:|---:|---:|---:|---:|---|
| 1 Retention |  |  |  |  |  | flag only |
| 2 Storyline |  |  |  |  |  | BLOCK / CLEAR |
| 3 Visual QA |  |  |  |  |  | BLOCK / CLEAR |
| 4 Audio & captions |  |  |  |  |  | BLOCK / CLEAR |
| 5 Creative director |  |  |  |  |  | decision |

**Decision: SHIP / FIX AND RE-REVIEW / BLOCKED**

A high average never cancels an unresolved CRITICAL. The creative director cannot override a block from 2, 3 or 4.

## Prioritised correction list

| # | Sev | Time | Issue | Evidence | Proposed fix | Owner / file | Verification | Status |
|---:|---|---|---|---|---|---|---|---|
| 1 | CRITICAL |  |  |  |  |  |  | identified |
| 2 | HIGH |  |  |  |  |  |  | identified |

Status is one of: `identified` → `in progress` → `fixed` → `re-rendered` → `verified`, plus `accepted exception`.
**Never mark an issue `verified` without re-measuring or re-viewing the newest render.**

## Accepted exceptions

| Sev | Issue | Why it ships unfixed | Agreed by |
|---|---|---|---|

CRITICAL can never be an accepted exception.

## Measurements

| Metric | Value | Target | Pass |
|---|---|---|---|
| Duration |  |  |  |
| Integrated loudness |  | -14 LUFS |  |
| True peak |  | ≤ -1.0 dBTP |  |
| One-frame anomalies |  | 0 |  |
| Frozen runs (unplanned) |  | 0 |  |
| Dead air |  | < 33% |  |
| Longest gap |  | < 1.2 s |  |
| Camera moving |  | — |  |
| Worst line over bed |  | ≥ +9 dB |  |

## Unverified

Everything that could not be checked, and why. An unverified item is not a finding and does not score.

## Known limitations of this review

State plainly what the review could not do — e.g. no audio playback, sampled rather than exhaustive inspection,
review copy rather than deliverable.
