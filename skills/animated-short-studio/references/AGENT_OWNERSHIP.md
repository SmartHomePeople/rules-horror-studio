# Multi-agent production and file ownership

Use agents where parallelism buys something real. A single pass is cheaper and usually enough; the five
reviewers are the standing exception, because independence is the point of them.

## The rule

**Split the files, not just the jobs.** Two agents editing one file will silently destroy each other's work.
Each agent gets its own working copy and owns a disjoint set of files. Nobody writes to a file they do not own.

This is inherited from the upstream pipeline and it is not optional.

## Production roles and default ownership

For the three.js + Remotion renderer, the ownership that is already proven:

| Agent | Owns | Concerns |
|---|---|---|
| `cam` | `story.ts` | camera keys, cuts, shot list, DOF table, foreground props |
| `world` | `world.ts`, `lights.ts`, `shade.ts`, `grade.ts` | sun, sky, fog, geometry, colour, grade |
| `mat` | `paint.ts`, `build.ts` | painted textures, buildings, props |
| `char` | `toon.ts`, `cast.ts`, `cardshade.ts` | character drawing, posing, card lighting, fx cards |
| `post` | `ink.ts`, `<Comp>.tsx`, `lensblur.ts` | outline pass, composer, lens blur, bloom |
| `sound` | the project's `audio/` and voice tools | narration, score, effects, mix |
| `story` | `SCRIPT.md`, `timeline.json`, `continuity.json` | script, beats, event order |
| `qa` | `qa/` only | measurement; writes no production file |

Other useful roles when a project needs them: environment construction, animation, post/VFX. Not every project
needs every agent — most need two or three.

## Sandboxes

Copy the project folder per agent (`src/videos/<name>_<role>/`) with its own entry point, let each agent render
its own stills from its own copy, then merge **by owned file only**.

The upstream merge tool does this: `vendor/upstream/templates/scripts/bridge_merge.py`. It backs up main first
and copies only the files each sandbox owns.

## The merge sequence

Do not skip steps; this order exists because skipping produced broken builds.

1. Review each agent's output and its completion report.
2. Merge **only the files it owns**.
3. Check the dependencies — did anything change a shared contract?
4. Run the TypeScript and build checks.
5. **Re-sync every sandbox from main** before the next round, or the next round starts from stale code.
6. Render test stills.
7. Run independent verification.

## Contracts

Anything one agent exports and another imports is a contract: a layer name, a shot table, a light preset, a
timing constant. Changing a contract means telling every agent that reads it, in the same round. A contract
change that is not announced is the most common cause of a broken merge.

## Completion reports

Each agent finishes with a short report: what it changed, which files, what it verified, and what it could not.
Some harnesses do not let a subagent write files — in that case ask for a short final message and save it
yourself.

## Honesty

If a job ran as one pass rather than as parallel agents, say so. Never describe sequential work as independent
agents; the whole value of the structure is that the independence was real.
