---
description: Run a 15- or 30-minute micro-session chosen from due SRS, weakest part, or a short SW task
agent: toeic-coach
---
Run a micro-session of `$ARGUMENTS` minutes (default 15; use 30 if requested).

1. Read `toeic/learner-profile.md`, `toeic/plan.md`, and run `node scripts/state.mjs report --days 7`.
2. Choose exactly one activity using this priority: due SRS → weakest part → one short Speaking or Writing task → new content.
3. Tell the learner what you chose and why in one sentence.
4. Run the activity, one question or task at a time, without answer leaks.
5. Log actual minutes with `node scripts/state.mjs session add ...`.
6. End with one next action.

Always respond in English.
