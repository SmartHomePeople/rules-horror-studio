# Using this skill on a Windows machine

There are two ways. Claude Code (the CLI or desktop Code tab) can run the whole pipeline. Claude on the web/desktop chat
can only use the review half (the measurement scripts), because it does not render video.

## A. Claude Code on Windows (full pipeline)

1. Install the tools (PowerShell):
   ```powershell
   winget install Git.Git OpenJS.NodeJS.LTS Python.Python.3.11 Gyan.FFmpeg
   pip install numpy pillow
   npm install -g @anthropic-ai/claude-code
   ```
   Open a new terminal afterwards so PATH updates. Check: `ffmpeg -version`, `node -v`, `python --version`.
2. Put the skill where Claude Code reads skills. Unzip `animated-short-studio.zip` into:
   ```
   %USERPROFILE%\.claude\skills\animated-short-studio\
   ```
   (so that `SKILL.md` is directly inside that folder). For one project only, use `<project>\.claude\skills\` instead.
3. Create a project folder with the Remotion studio (copy `studio/` from the repo, then `npm install` inside it).
4. Start Claude in that folder and ask:
   > Use the animated-short-studio skill. Make episode 1 of <idea>. Follow PRODUCTION_STANDARDS and REALISM_STANDARDS.
5. Windows specifics:
   - Shell scripts (`tools/render_ep.sh`) need **Git Bash** or **WSL**: run them from "Git Bash". The Python QA scripts run
     in plain PowerShell.
   - Use `python`, not `python3`, in commands.
   - Software GL for stills: `$env:STILLS_GL = "angle"` (PowerShell) or `set STILLS_GL=angle` (cmd).
   - Voice: Kokoro (`pip install kokoro soundfile`) runs on CPU. The word-timing step uses `mlx-whisper`, which is
     **Apple-silicon only**; on Windows use `faster-whisper` (`pip install faster-whisper`) and ask Claude to swap that one call
     in `tools/make_voice.py` for you. Rendering on a CPU-only PC is slower than on an M3 Max: use 0.5-scale stills and `--concurrency`
     to taste.
   - Long paths: enable them (`git config --system core.longpaths true`) if `npm install` complains.
6. If ffmpeg reports a missing DLL after an update, reinstall it (`winget upgrade Gyan.FFmpeg`).

## B. claude.ai / Claude Desktop chat (review only)

Settings → Capabilities → Skills → upload `animated-short-studio.zip`. In a chat with code execution enabled you can attach a render
and say "Use the animated-short-studio skill and run the five reviewers on this video". It measures and reviews; it will not render.

## Moving the repository to the Windows PC

`git clone https://github.com/SmartHomePeople/rules-horror-studio` (needs access) gives you the studio, tools, episodes and this skill in
`skills/animated-short-studio/`. Do not commit the `references/frames` stills from the upstream skill (private study only).
