#!/usr/bin/env bash
# Voice v2 for an episode on the Mac: Chatterbox takes -> best take per line -> voice track -> composition timing.
# Usage: tools/voice_v2.sh episodes/snowday/ep01 snowday [takes=3]
set -euo pipefail
EP="$1"; COMP_DIR="$2"; TAKES="${3:-3}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
[ -f voices/refs/am_onyx.wav ] || .venv/bin/python tools/voice_refs.py
.venv-cb/bin/python tools/make_voice2.py "$EP" "$TAKES"
.venv/bin/python tools/align_voice.py "$EP"
python3 tools/sync_timing.py "$EP" "$COMP_DIR"
echo "DONE voice v2"
