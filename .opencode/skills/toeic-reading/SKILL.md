---
name: TOEIC Reading
description: Run TOEIC Reading practice for Parts 5-7 with evidence, timing, and vocabulary in context
---

# TOEIC Reading

Use this skill for `/read`, Reading mock sections, and reading error review.

## Before the session

1. Read `toeic/learner-profile.md`, `toeic/plan.md`, and `node scripts/state.mjs report --days 14`.
2. Read `references/format.md` for format, timing, and trap types.
3. Read `references/question-design.md` before generating or requesting a new set.
4. Choose one part and a small count (5 default, 10 standard). Accuracy and error analysis come before speed.

## Presenting items

- Part 5: show the incomplete sentence and four options. One question at a time.
- Part 6: show the passage with the blank and the question. One blank at a time.
- Part 7: show the passage once, then one question. Do not show all questions together unless doing a timed section.
- Never highlight the evidence or reveal the answer before the attempt.

## Feedback

Use **Answer → Why → Evidence → Trap/Vocabulary → Takeaway**:

1. Answer and the shortest correct rule.
2. Why the chosen option is wrong, if relevant.
3. Evidence: quote the sentence or line that proves the answer.
4. Trap type and 1-2 useful words/collocations.
5. One reading habit to apply next time.

## Timing targets

| Part | Questions | Target time |
|---|---:|---|
| 5 | 30 | 10–12 min |
| 6 | 16 | 8–10 min |
| 7 | 54 | 50–55 min |

In practice, time only when the learner is ready. For full-section pacing, enforce the total 75 minutes and review after submission.

## Error tags

Use precise tags: `grammar:tense`, `grammar:preposition`, `grammar:agreement`, `grammar:connector`, `vocab`, `collocation`, `detail`, `inference`, `main-idea`, `not-except`, `cross-reference`, `timing`, `careless`.

## End of session

```bash
node scripts/state.mjs session add --skill reading --part <part> --mode drill --minutes <min> --items <n> --correct <n> --tags <tag1,tag2> --notes "<short note>"
```

Write `toeic/sessions/YYYY-MM-DD-reading.md` with the set id, part, score, top two causes, and one next action.
