---
description: Practice a TOEIC Speaking task with recording/transcript feedback and a retry
agent: toeic-speaking
subagent: false
---
Run a TOEIC Speaking session. Arguments: `$ARGUMENTS` (task type, question number, or topic).

1. Read `AGENTS.md`, `toeic/learner-profile.md`, `toeic/plan.md`, and run `node scripts/state.mjs report --days 14`.
2. Load the `toeic-speaking` skill and give exactly one task with realistic preparation and response times.
3. Ask the learner to record audio into `audio/recordings/` and report the file path, or paste a transcript if recording is unavailable.
4. If a recording is provided, transcribe it with `.venv/bin/python scripts/audio.py stt ...`. Never claim to have listened to it.
5. Evaluate with the rubric: task completion/content, pronunciation (proxy), intonation/fluency, grammar, vocabulary, cohesion. Label the score as an estimate.
6. Give two strengths, two highest-impact fixes, one short model response/frame, and a retry of the same task.
7. Log the result with `node scripts/state.mjs session add ...` and give one next action.

Always respond in English.
