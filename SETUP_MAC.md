# One-time Mac setup (run top to bottom, tick off as you go)

Machine: MacBook Pro M3 Max, 36 GB. Remotion renders through headless Chrome with GPU (ANGLE/Metal).

## 0. Check what's there
```bash
xcode-select -p; brew -v; node -v; python3 -V; ffmpeg -version | head -1; gh auth status; df -h ~
```

## 1. Install what's missing
- Homebrew: its installer asks for the Mac password once. **This is the only step that needs the owner.**
- Then:
  ```bash
  brew install node ffmpeg espeak-ng gh python@3.12
  ```
- `gh auth login`: only if `gh` is not logged in yet, as SmartHomePeople.

## 2. Repo
- The private repo is `SmartHomePeople/rules-horror-studio`.
- If it doesn't exist yet: `gh repo create SmartHomePeople/rules-horror-studio --private`.
- Clone it as the working folder.

## 3. Install the style skill
```bash
git clone https://github.com/mromidev/claude-animated-shorts ~/.claude/skills/cartoon-3d-short
```

## 4. Remotion project in `studio/`
- Scaffold a blank Remotion project in `studio/` (`npx create-video@latest`, blank template).
- Pin the stack the skill was proven on:
  ```bash
  npm i remotion@4.0.290 @remotion/cli@4.0.290 @remotion/bundler@4.0.290 @remotion/renderer@4.0.290 \
    @remotion/three@4.0.290 three@0.175.0 @react-three/fiber@9.1.2 @react-three/postprocessing@3.0.4 \
    postprocessing@6.37.2
  npm i -D @types/three@0.175.0
  ```
- Copy the skill's `templates/bridge/` to `studio/src/videos/bridge/`.
- Register the composition `BridgeShort` (1080x1920, 30 fps) in `src/Root.tsx`.
- The skill does NOT include `scripts/bridge-stills.mjs`. Write it: bundle once with `@remotion/bundler`, then use
  `renderStill` from `@remotion/renderer` for a comma-separated frame list at a given scale. Set
  `TMPDIR=<project>/.remotion-tmp` (git-ignored) and clean old `remotion-webpack-bundle-*` folders after each project.
- Download the Kenney CC0 kits (Nature Kit, Fantasy Town Kit, Holiday Kit) and put the GLBs the code names in
  `studio/public/bridge/kenney/`.
  - The bridge code loads: tree_oak, tree_default, tree_detailed, tree_fat, tree_cone, tree-high-round, tree,
    plant_bushLarge, plant_bushDetailed, plant_bush, hedge, flower_redA, flower_yellowA, flower_purpleA,
    grass_large, grass, lily_large, lantern, cart, stall-red, stall-green, stall-bench, banner-red, banner-green,
    windmill, canoe.
  - Missing ones are skipped silently.

## 5. Benchmark (go/no-go)
- Render stills of the bridge short at frames 100 and 400, scale 0.5. Look at them.
- Render frames 0-299 at 1080x1920:
  ```bash
  npx remotion render src/index.ts BridgeShort out/test.mp4 --frames=0-299 --gl=angle
  ```
- Note the fps.

## 6. Voice
```bash
python3.12 -m venv .venv && . .venv/bin/activate && pip install kokoro soundfile mlx-whisper
```
- Render one test line with 2-3 Kokoro voices and pick a narrator.
- Make `words.json` (word timings) with mlx-whisper.

## 7. Then
- Look development for SNOW DAY: snowy noon, pink dusk and night-blue presets, faceless snowmen, the 4 kids.
- Then Episode 1 from `SERIES_BIBLE.md`.
