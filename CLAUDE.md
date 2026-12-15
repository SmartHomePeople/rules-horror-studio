# Rules-horror cartoon shorts studio

Goal: an autonomous pipeline that makes an original interactive rules-horror series as 75-95 s vertical shorts for
Instagram Reels first, then TikTok and YouTube Shorts. Characters are flat 2D cartoons in a colourful, ink-outlined
3D world, rendered with three.js inside Remotion on the owner's MacBook Pro (M3 Max, 36 GB). No AI video
generators and no paid tools.

Read `SERIES_BIBLE.md` first: format, stakes mechanic, pilot concepts, episode template. Then read `SETUP_MAC.md`.

## Working rules
- The owner wants this autonomous, with minimal check-ins. Decide sensible defaults yourself.
- Ask only for:
  - anything that needs their password or a purchase;
  - publishing to social media;
  - deleting files you did not create.
- Keep Claude usage low:
  - No multi-agent swarms unless a single pass clearly fails.
  - Check stills at 0.5 scale before any full render.
  - Reuse the locked look for every episode; do not redo the look study.
- Originality:
  - World, rules, characters, villain, scripts and voices are always our own.
  - Never use anything from Read The Rules (the bus, the Smiler, "never smile back", mimic moms).
  - The skill's `references/` frames come from another creator. They are for private style study only: never
    publish, upload or commit them.
- Commit and push after every finished step.

## Pipeline
- **Style engine:** the free MIT skill https://github.com/mromidev/claude-animated-shorts, installed at
  `~/.claude/skills/cartoon-3d-short/`. Its `SKILL.md` holds the full pipeline and the measured look values.
- **Our changes to the skill's defaults:**
  - Captions ON: one word at a time, white bold, thin black outline.
  - Night/dusk horror lighting presets on top of day/golden.
  - Tense, quiet score instead of a march.
  - Final shot is always the A/B vote card.
- **Voice:** Kokoro TTS (free, local). Word timings from mlx-whisper.
- **Sound:** synthesized with the skill's `templates/audio` scripts.
- **3D props:** built in code (no downloads): see `studio/src/videos/snowday/world.ts` (houses, pines, lamps, snowmen).
- **Tools:** `tools/make_voice.py` (Kokoro + whisper from `lines.json`), `tools/sync_timing.py` (timings into the
  composition), `tools/make_bed.py` (synth music + SFX), `tools/render_ep.sh` (full Mac render + review copies).
  Test stills: `STILLS_GL=swangle node studio/scripts/bridge-stills.mjs out/x_ 100,200 0.5 SnowDayEp1` (cloud).
- **Licences:** Remotion is free for individuals and companies of up to 3 people.

## Layout
- `SERIES_BIBLE.md`: the series.
- `SETUP_MAC.md`: the one-time setup checklist.
- `episodes/<series>/<epNN>/`: SCRIPT.md, voice/, audio/, shots.json, final.mp4 (mp4s are git-ignored).
- `studio/`: the Remotion project.
