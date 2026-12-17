---
description: Add, review, or quiz TOEIC vocabulary with spaced repetition
agent: toeic-coach
---
Run a vocabulary session. Arguments: `$ARGUMENTS` (new, review, quiz, or a count).

1. Read `toeic/learner-profile.md`, `toeic/plan.md`, and run `node scripts/state.mjs report --days 14`.
2. Load the `toeic-vocab-srs` skill.
3. If the argument is `new`, add a small set of useful TOEIC words from recent errors or the current topic (maximum 10). Use `node scripts/state.mjs vocab add ...`.
4. If the argument is `review` or `quiz`, get due cards with `node scripts/state.mjs vocab due --limit 15` and quiz one card at a time.
5. Do not reveal the definition before the attempt. After each answer, grade with `node scripts/state.mjs vocab review --id ... --grade again|hard|good|easy`.
6. At the end, report cards reviewed, accuracy, and the next due date.
7. End with one next action.

Always respond in English.
