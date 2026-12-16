#!/usr/bin/env bash
# Download reference shorts and measure them. Mac only -- a cloud session cannot reach YouTube.
#
# Usage:  bash tools/fetch_refs.sh <url> [<url> ...]
#
# Another creator's frames never get committed. Videos and contact sheets go to refs/ which is
# git-ignored; only the numeric reports under study/ are tracked. Sheets are for private study.
set -euo pipefail
cd "$(dirname "$0")/.."
S=skills/animated-short-studio/scripts
mkdir -p refs/video refs/sheets study

command -v yt-dlp >/dev/null || { echo "yt-dlp missing: brew install yt-dlp"; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg missing: brew install ffmpeg"; exit 1; }

i=0
for url in "$@"; do
  i=$((i+1))
  if ls refs/video/v${i}.* >/dev/null 2>&1; then
    echo "== v${i} already downloaded, skipping"
  else
    echo "== downloading v${i}: $url"
    yt-dlp -f 'bv*[height<=1280]+ba/b' --merge-output-format mp4 -o "refs/video/v${i}.%(ext)s" "$url"
    yt-dlp --skip-download --print '%(id)s\t%(title)s\t%(duration)s\t%(channel)s' "$url" >> study/sources.tsv
  fi
done

VIDS=$(ls refs/video/v*.mp4 | sort -V)
echo "== measuring all: $VIDS"
python3 $S/reference_study.py study/all $VIDS --width 240 --sheets

echo "== every-frame pass on v1"
python3 $S/qa_video.py refs/video/v1.mp4 study/v1 --sheets --width 200

# sheets out of the tracked tree, zipped for easy upload.
# Keep each source's sheets in its own folder -- a flat move collides on identical
# filenames and silently loses every set but the last.
for d in study/*/; do
  n=$(basename "$d")
  if ls "$d"*sheet*.jpg >/dev/null 2>&1; then
    mkdir -p "refs/sheets/$n"
    mv "$d"*sheet*.jpg "refs/sheets/$n/"
  fi
done
rm -f refs/sheets.zip && (cd refs && zip -qr sheets.zip sheets)

echo
echo "DONE."
echo "  reports (tracked):  study/"
echo "  frames  (ignored):  refs/sheets/   and refs/sheets.zip"
echo
git add -A study tools/fetch_refs.sh .gitignore
git commit -q -m "refs: measurements for three reference shorts

Numeric study only. The videos and every extracted frame stay in the
git-ignored refs/ tree -- they are another creator's work, kept for
private style study and never committed.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_0179urYd9TVZ29qthF7DJqTi" || echo "(nothing new to commit)"
git pull --rebase --autostash -q && git push -q origin HEAD && echo "pushed."
