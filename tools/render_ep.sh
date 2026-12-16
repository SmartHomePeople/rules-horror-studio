#!/usr/bin/env bash
# Full render of an episode on the Mac, plus small review files for the cloud session.
# Usage: tools/render_ep.sh episodes/snowday/ep01 snowday SnowDayEp1 [--frames=0-299]
set -euo pipefail
EP="$1"; COMP_DIR="$2"; COMP="$3"; EXTRA="${4:-}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
mkdir -p "studio/public/$COMP_DIR" out-shared
cp "$EP/voice/voice.wav" "studio/public/$COMP_DIR/voice.wav"
if [ -f "tools/make_bed_$COMP_DIR.py" ]; then  # per-series bed script
  .venv/bin/python "tools/make_bed_$COMP_DIR.py" "studio/src/videos/$COMP_DIR/timing.json" "studio/public/$COMP_DIR/bed.wav"
elif [ -f "$EP/timeline.json" ]; then  # v2 episodes: sound to the timeline cues (timing.json is synced by voice_v2.sh)
  .venv/bin/python tools/make_bed2.py "studio/src/videos/$COMP_DIR/timing.json" "studio/public/$COMP_DIR/bed.wav"
else
  .venv/bin/python tools/make_bed.py "$EP" "studio/public/$COMP_DIR/bed.wav"
fi
cd studio
export TMPDIR="$PWD/.remotion-tmp"; mkdir -p "$TMPDIR"
START=$(date +%s)
npx remotion render src/index.ts "$COMP" "out/$COMP.mp4" --gl=angle --props='{"audio":true}' --crf=18 --concurrency=6 $EXTRA
echo "render took $(( $(date +%s) - START )) s"
cd "$ROOT"
# loudness for Reels/Shorts: -14 LUFS integrated; the ceiling is set to -2.5 dBTP because the AAC encode after
# normalising adds about 0.7 dB back, which landed the last render at -1.3 dBFS. Video stream copied untouched.
# two passes: a single loudnorm pass lands about 1.3 LU short of the target
MEAS=$(ffmpeg -hide_banner -nostats -i "studio/out/$COMP.mp4" -af loudnorm=I=-14:TP=${TP:--2.5}:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
MI=$(printf '%s' "$MEAS" | sed -n 's/.*"input_i" *: *"\([^"]*\)".*/\1/p')
MT=$(printf '%s' "$MEAS" | sed -n 's/.*"input_tp" *: *"\([^"]*\)".*/\1/p')
ML=$(printf '%s' "$MEAS" | sed -n 's/.*"input_lra" *: *"\([^"]*\)".*/\1/p')
MX=$(printf '%s' "$MEAS" | sed -n 's/.*"input_thresh" *: *"\([^"]*\)".*/\1/p')
MO=$(printf '%s' "$MEAS" | sed -n 's/.*"target_offset" *: *"\([^"]*\)".*/\1/p')
if [ -n "$MI" ]; then
  AF="loudnorm=I=-14:TP=${TP:--2.5}:LRA=11:measured_I=$MI:measured_TP=$MT:measured_LRA=$ML:measured_thresh=$MX:offset=$MO:linear=true"
else
  AF="loudnorm=I=-14:TP=${TP:--2.5}:LRA=11"
fi
ffmpeg -y -loglevel error -i "studio/out/$COMP.mp4" -c:v copy -af "$AF" -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$EP/final.mp4"
ffmpeg -hide_banner -i "$EP/final.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I:|Peak:)" | tail -2
# review copies: 540p preview + one frame every 3 s as a contact sheet
ffmpeg -y -loglevel error -i "$EP/final.mp4" -vf scale=540:-2 -c:v libx264 -crf 30 -preset veryfast -c:a aac -b:a 64k "out-shared/${COMP}_preview.mp4"
ffmpeg -y -loglevel error -i "$EP/final.mp4" -vf "fps=1/3,scale=270:-2,tile=8x4" -frames:v 1 "out-shared/${COMP}_sheet.jpg"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact "$EP/final.mp4"
git add -f "out-shared/${COMP}_preview.mp4" "out-shared/${COMP}_sheet.jpg"
git commit -qm "Render $COMP (review copies)" && git push -q origin main
echo "DONE $COMP"
