---
description: Practice TOEIC Reading Parts 5-7 with evidence-based explanations
agent: toeic-reading
subagent: false
---
Run a TOEIC Reading session. Arguments: `$ARGUMENTS` (part, topic, count).

1. Read `AGENTS.md`, `toeic/learner-profile.md`, `toeic/plan.md`, and run `node scripts/state.mjs report --days 14`.
2. Load the `toeic-reading` skill and choose Part 5, 6, or 7 from the arguments and weakest areas. Default: weakest part, 5 items.
3. Use an existing set in `materials/sets/` or ask `toeic-item-writer` to generate an original set.
4. Present one question at a time. For Part 7, show the passage once and then one question; do not reveal evidence or answers before the attempt.
5. After each answer, give **Answer → Why → Evidence → Trap/Vocabulary → Takeaway**.
6. At the end, log with `node scripts/state.mjs session add ...`, write a session note, and give one next action.

Always respond in English.
