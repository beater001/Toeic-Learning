---
description: Practice TOEIC Listening Parts 1-4 with audio, one question at a time
agent: toeic-listening
subagent: false
---
Run a TOEIC Listening session. Arguments: `$ARGUMENTS` (part, topic, count, or `dictation`/`shadowing`).

1. Read `AGENTS.md`, `toeic/learner-profile.md`, `toeic/plan.md`, and run `node scripts/state.mjs report --days 14`.
2. Load the `toeic-listening` skill and choose the part and item count from the arguments and weakest areas. Default: weakest part, 5 items.
3. Prepare the audio before asking the first question. Use existing `materials/sets/` or ask `toeic-item-writer` to generate an original set. Render with `.venv/bin/python scripts/audio.py tts ...` if needed.
4. Present one item at a time. For Part 2, show only A/B/C labels. For Parts 3-4, show the question and options. Do not show transcripts or answers before the attempt.
5. After each answer, give **Answer → Why → Evidence → Trap/Vocabulary → Takeaway**, then move to the next item.
6. At the end, log with `node scripts/state.mjs session add ...`, write a session note, and give one next action.

Always respond in English.
