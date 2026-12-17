---
name: TOEIC Logging
description: Log sessions, mocks, errors, checkpoints, and session notes in the shared TOEIC state
---

# TOEIC Logging

Use this skill at the end of every meaningful session and when interpreting reports.

## Golden rules

- `toeic/progress.json` and `toeic/vocab/deck.json` are machine state. Update them only through `node scripts/state.mjs`.
- Never invent results. If a command fails, report it and leave the state unchanged.
- Log actual minutes, not planned minutes.
- Use one clear skill name: `listening`, `reading`, `speaking`, `writing`, or `vocab`.
- Keep notes short: what was practiced, the main error, and the next action.

## Session log

```bash
node scripts/state.mjs session add \
  --skill reading --part 7 --mode drill \
  --minutes 35 --items 5 --correct 3 \
  --tags inference,vocab \
  --notes "Double passage; missed cross-reference questions"
```

Fields:
- `--skill`: listening, reading, speaking, writing, vocab.
- `--part`: 1–7, or a task name for Speaking/Writing.
- `--mode`: drill, dictation, shadowing, speaking, writing, review, mock, vocab.
- `--minutes`: actual focused minutes.
- `--items` and `--correct`: for objective practice; for productive tasks use 1 and 0 and put the score in notes.
- `--tags`: comma-separated error or focus tags.
- `--notes`: one or two sentences.

## Mock log

```bash
node scripts/state.mjs mock add --type lr \
  --listening-correct 78 --reading-correct 72 \
  --notes "Set L-2026-12-20"

node scripts/state.mjs mock add --type sw --speaking 135 --writing 120 \
  --notes "Full SW mock"
```

## Error log

```bash
node scripts/state.mjs error add \
  --skill reading --part 7 --tag cross-reference \
  --detail "Chose the detail from the first document when the question asked about the second"
```

Use precise tags:
`vocab`, `collocation`, `grammar:tense`, `grammar:preposition`, `grammar:agreement`, `grammar:connector`, `detail`, `inference`, `main-idea`, `not-except`, `cross-reference`, `timing`, `careless`, `audio:connected-speech`, `audio:numbers`, `trap:similar-sound`, `trap:paraphrase`, `task:incomplete`, `organization`, `mechanics`, `fluency`, `pronunciation`.

## Checkpoint

At the end of each two-week block:

```bash
node scripts/state.mjs checkpoint add --lr 720 --sw 210 --note "Week 4 checkpoint"
```

Include the latest mock scores, main remaining weakness, and whether the plan changed.

## Session note

Create `toeic/sessions/YYYY-MM-DD-<skill>.md`:

```markdown
# 2026-12-15 — Reading Part 7

- Set: R7-20261215-01
- Score: 3/5 (60%)
- Minutes: 35
- Main errors: cross-reference; inference
- What worked: located detail questions quickly
- Next action: 10 inference questions with evidence marking
```

## Report interpretation

Run `node scripts/state.mjs report --days 14`. Look at:
- actual minutes versus plan,
- accuracy by skill/part,
- latest mock versus target,
- top error tags,
- due vocabulary,
- risk flags.

Report estimates as estimates. Do not compare a 5-item drill score directly with a 100-item mock scaled score.

## Plan ownership

Only `toeic-coach` edits `toeic/plan.md` and `toeic/learner-profile.md`. Specialists log their sessions and return a short summary; they do not rewrite the plan.
