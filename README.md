# TOEIC 4-Skill Learning System for OpenCode

A local, agent-driven TOEIC study system: Listening, Reading, Speaking, and Writing.

## Quick start

```bash
cd /home/beater2k7/Documents/English
opencode
```

In the TUI:

1. Select the `toeic-coach` agent (or it is the default).
2. Run `/start` to set your baseline and schedule.
3. Use the daily commands:

| Command | Purpose |
|---|---|
| `/start` | Onboarding and baseline diagnostic |
| `/quick [15\|30]` | Micro-session for busy days |
| `/study-plan` | Create or adjust the weekly plan |
| `/listen [part] [topic] [n]` | Listening practice |
| `/read [part] [topic] [n]` | Reading practice |
| `/speak [task] [topic]` | Speaking practice and feedback |
| `/write [task] [topic]` | Writing practice and feedback |
| `/mock [type]` | Timed mock test |
| `/vocab [new\|review\|quiz] [n]` | Vocabulary and SRS |
| `/mistakes` | Review error log |
| `/progress` | Progress report |

The learning system always replies in **English**, by design.

## Audio setup

```bash
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements.txt
.venv/bin/python scripts/audio.py doctor
```

Requires `ffmpeg` (and ideally `ffplay`) on the system. `edge-tts` needs internet while generating audio; `faster-whisper` downloads its model on first use.

Render a practice set (per-item MP3s are written when segments carry `group_id`):

```bash
.venv/bin/python scripts/audio.py tts --input materials/sets/<set-id>/segments.json --out audio/sets/<set-id>/full.mp3 --group-dir audio/sets/<set-id>/items
.venv/bin/python scripts/audio.py play --file audio/sets/<set-id>/items/<item-id>.mp3
```

Transcribe a speaking recording:

```bash
.venv/bin/python scripts/audio.py stt --input audio/recordings/<file>.m4a --out audio/recordings/<file>.txt --json audio/recordings/<file>.json
```

## State

- `toeic/learner-profile.md` — goals and preferences
- `toeic/plan.md` — weekly plan
- `toeic/progress.json` — sessions, mocks, errors, checkpoints
- `toeic/vocab/deck.json` — SRS deck
- `toeic/sessions/` — qualitative session notes
- `materials/official/` — official ETS reference PDFs and sources
- `materials/sets/` — generated practice sets
- `audio/` — generated audio and learner recordings

Use `node scripts/state.mjs report` to inspect progress. Do not edit the JSON files by hand.
