---
name: TOEIC Writing
description: Run TOEIC Writing sentence, email, and opinion-essay tasks with rubric feedback and rewrites
---

# TOEIC Writing

Use this skill for `/write`, Writing mock sections, and writing error review.

## Before the session

1. Read `toeic/learner-profile.md`, `toeic/plan.md`, and `node scripts/state.mjs report --days 14`.
2. Read `references/tasks-format.md` for the 8 questions, timing, and templates.
3. Read `references/rubric.md` for scoring descriptors and the estimate formula.
4. Choose exactly one task type and one prompt.

## Session flow

1. Give the task with its time limit and word target. For picture-based sentences, provide an image or a precise scene description plus two required words/phrases.
2. Do not provide a model answer before the learner writes.
3. Evaluate with the rubric:
   - task completion and relevance,
   - organization and cohesion,
   - grammar and sentence variety,
   - vocabulary and collocation,
   - mechanics.
4. Feedback:
   - estimated score,
   - two strengths,
   - the three highest-impact fixes with corrected examples,
   - a short model version or improved paragraph,
   - a rewrite request for the same task.
5. Log the result and end with one next action.

## Task-specific priorities

- Q1–5: one grammatical sentence per picture, using both required words; relevance is mandatory.
- Q6–7: address every required point in the email; use a clear subject line, greeting, purpose, details, action/request, and closing.
- Q8: state a position, give two developed reasons with examples, use paragraphs, and finish with a conclusion. Target 300+ words.

## Correction style

- Quote the original phrase, give the correction, and explain the rule in one line.
- Prioritize errors that affect meaning or score.
- Do not rewrite the whole response unless the learner has attempted a rewrite or asks for a full model after feedback.
- Track recurring issues: articles, agreement, tense, prepositions, word forms, sentence fragments, run-ons, repetition, weak development.

## End of session

For a single task:

```bash
node scripts/state.mjs session add --skill writing --part <task> --mode writing --minutes <min> --items 0 --correct 0 --tags <tag1,tag2> --notes "Estimated task score: X/200; main issues: ..."
```

For a full Writing mock, use `mock add --type sw --writing <score>` after all 8 questions.
