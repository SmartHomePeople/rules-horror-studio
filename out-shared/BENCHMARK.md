# Mac benchmark (2026-12-15, M3 Max 36 GB)
- Stack: remotion/@remotion/* 4.0.290, three 0.175.0, R3F 9.1.2, @react-three/postprocessing 3.0.4, postprocessing 6.37.2, React 19.1.0.
- Stills (`node scripts/bridge-stills.mjs out/bench/x_ 100,400 0.5`): ~40 s bundle, then ~2.5 s per still.
- `npx remotion render src/index.ts BridgeShort out/test.mp4 --frames=0-299 --gl=angle`: 300 frames 1080x1920 in 58 s
  wall time including bundling, ~5.2 fps.
- Kenney kits: not installed (the download needs a browser save dialog). The bridge renders without them.
- Voice: Kokoro 0.9.4 + mlx-whisper 0.4.3 (whisper-small.en-mlx; large-v3-turbo download stalled twice).
  Test line: af_heart 3.70 w/s (narrator pick), bf_emma 3.61, am_michael 3.25. Whisper splits "Pinewhistle" into
  "Pine Whistle": merge it when building words.json.
