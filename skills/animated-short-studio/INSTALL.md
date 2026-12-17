# Install and invoke

## Install

The skill is self-contained. Copy it to wherever your Claude reads skills from:

```bash
# personal, available in every conversation
cp -r skills/animated-short-studio ~/.claude/skills/

# or per-project
cp -r skills/animated-short-studio <your-repo>/.claude/skills/
```

Nothing else to configure. It is already installed in this repository at `skills/animated-short-studio/`.

## Requirements

| Need | Why | Check |
|---|---|---|
| `ffmpeg` + `ffprobe` on PATH | all measurement | `ffmpeg -version` |
| Python 3.9+ with `numpy` and `Pillow` | all measurement | `python3 -c "import numpy, PIL"` |
| Node + Remotion project | rendering only | see `vendor/upstream/SKILL.md.orig` |

Deliberately **no** OpenCV and **no** scipy. Phase correlation runs on numpy's FFT, so the QA half works in a
bare container with nothing but ffmpeg and numpy. You can review a render anywhere, including a machine that
cannot render one.

## Invoke in a fresh conversation

The skill needs no prior conversation. Any of these will pull it in:

> Use the animated-short-studio skill. Make episode 1 of a new interactive rules-horror series about <idea>.

> Use the animated-short-studio skill and review this render: <path to mp4>.

> Run the five reviewers on <render>.

> Measure these reference videos and build me a style rulebook: <paths>.

> Make episode 2 of <series> from the winning branch.

For a brand-new project, start it isolated:

```bash
python ~/.claude/skills/animated-short-studio/scripts/new_project.py <name> --renderer
```

## Review an existing render without producing anything

This is the cheapest useful thing the skill does, and it needs no Remotion:

```bash
S=~/.claude/skills/animated-short-studio/scripts
python $S/qa_video.py render.mp4 qa/ --sheets
python $S/qa_audio.py render.mp4 qa/ --timing voice/lines_timed.json
python $S/qa_captions.py voice/words.json voice/lines_timed.json    # only if captioned
python $S/continuity_map.py continuity.json --timing voice/lines_timed.json
```

Then ask for the five reviewers.

## What travels between projects, and what does not

**Travels:** the production standards, the QA scripts, the reviewer definitions, the look bible.

**Never travels:** characters, places, props, plot, dialogue, rules, episode events. Each project is its own
folder and starts empty. For a sequel, read the previous episode's outline deliberately — that is the one
sanctioned exception, and it is a read, not a default.


## Windows
See `WINDOWS.md` (install steps, Git Bash/WSL for the shell scripts, `faster-whisper` instead of `mlx-whisper`, review-only use in chat).
