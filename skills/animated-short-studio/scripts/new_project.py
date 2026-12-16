# Create an isolated project folder for a new short.
#
# Project isolation is a hard rule: characters, places, props and plot never leak between projects. Only the
# production standards and the QA machinery are shared, and those live in the skill, not in the project.
#
# Usage:
#   python new_project.py <name> [--root .] [--series <series>] [--episode 1] [--renderer]
#
# --renderer also copies the vendored three.js/Remotion source into <project>/render/ as a starting point.
import json, os, shutil, sys

args = sys.argv[1:]
if not args or args[0].startswith("--"):
    raise SystemExit("usage: new_project.py <name> [--root .] [--series s] [--episode 1] [--renderer]")
name = args[0]
root = args[args.index("--root") + 1] if "--root" in args else "."
series = args[args.index("--series") + 1] if "--series" in args else name
ep = args[args.index("--episode") + 1] if "--episode" in args else "1"
want_renderer = "--renderer" in args

SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
proj = os.path.join(root, name)
if os.path.exists(proj):
    raise SystemExit(f"{proj} already exists -- refusing to overwrite an existing project")

for d in ("voice", "audio", "qa", "render", "reviews", "out"):
    os.makedirs(os.path.join(proj, d), exist_ok=True)

open(os.path.join(proj, "BRIEF.md"), "w").write(f"""# {name} — brief

- **Series:** {series}
- **Episode:** {ep}
- **Format:** vertical 1080x1920, 30 fps
- **Target length:** 75-95 s
- **Genre:**
- **Premise:**
- **Setting:**
- **Characters:**
- **The rule:**
- **Interactive:** A/B vote on the final card — yes / no
- **Visual mode:** cartoon-3D (see references/LOOK_BIBLE.md)
- **Audience:**

## References supplied

(List any reference videos. Measure them with scripts/reference_study.py before matching a look.)

## Canon

Write the truth of the story here BEFORE the vote is published, so the winning branch is written to a truth
that already existed. Never state it in the video.
""")

open(os.path.join(proj, "SCRIPT.md"), "w").write(f"""# {name} — script

## Beats

1. **Hook** (0-2 s) — the paradox or wrong detail, stated flat.
2. **Setup** —
3. **Escalation** —
4. **Pivot** —
5. **Payoff / twist** —
6. **Vote** — A: ... / B: ...

## Lines

| id | voice | text |
|---|---|---|
| n1 | narrator |  |
""")

json.dump({"facts": {}, "events": []}, open(os.path.join(proj, "continuity.json"), "w"), indent=1)
json.dump({"voices": {}, "events": []}, open(os.path.join(proj, "timeline.json"), "w"), indent=1)

open(os.path.join(proj, "README.md"), "w").write(f"""# {name}

Isolated project. Nothing here is shared with any other project.

```
BRIEF.md         the brief, and the canon truth
SCRIPT.md        beats and lines
continuity.json  what each beat delivers and requires  -> scripts/continuity_map.py
timeline.json    voices and event timing
voice/           takes, words.json, lines_timed.json
audio/           score, effects, stems
render/          the three.js + Remotion source for this project
qa/              measurement output -- never edited by hand
reviews/         the five reviewer reports and the consolidated decision
out/             renders and review copies
```

## The loop

```bash
python <skill>/scripts/continuity_map.py continuity.json --timing voice/lines_timed.json
python <skill>/scripts/qa_video.py out/final.mp4 qa/ --sheets
python <skill>/scripts/qa_audio.py out/final.mp4 qa/ --timing voice/lines_timed.json
python <skill>/scripts/qa_captions.py voice/words.json voice/lines_timed.json   # only if captioned
```

Then the five reviewers — see references/REVIEW_PROTOCOL.md.
""")

if want_renderer:
    src = os.path.join(SKILL, "vendor", "upstream", "templates", "bridge")
    if os.path.isdir(src):
        for f in os.listdir(src):
            shutil.copy2(os.path.join(src, f), os.path.join(proj, "render", f))
        print(f"renderer source copied into {proj}/render/ ({len(os.listdir(src))} files)")

print(f"created {proj}")
for d in sorted(os.listdir(proj)):
    print("  ", d)
