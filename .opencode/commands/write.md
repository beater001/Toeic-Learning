---
description: Practice a TOEIC Writing task with rubric feedback, corrections, and a rewrite
agent: toeic-writing
subagent: false
---
Run a TOEIC Writing session. Arguments: `$ARGUMENTS` (sentence, email, essay, or a topic).

1. Read `AGENTS.md`, `toeic/learner-profile.md`, `toeic/plan.md`, and run `node scripts/state.mjs report --days 14`.
2. Load the `toeic-writing` skill and give exactly one task with its time limit and word target.
3. Do not provide a model answer before the learner writes.
4. Evaluate with the rubric: task completion/relevance, organization/cohesion, grammar, vocabulary, mechanics. Label the score as an estimate.
5. Give two strengths, the three highest-impact fixes with corrected examples, a short model version/improved paragraph, and a rewrite request.
6. Log with `node scripts/state.mjs session add ...` and give one next action.

Always respond in English.
