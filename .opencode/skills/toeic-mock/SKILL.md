---
name: TOEIC Mock Test
description: Assemble and run timed TOEIC Listening/Reading and Speaking/Writing mock tests, then score and review
---

# TOEIC Mock Test

Use this skill for `/mock` and two-week checkpoints.

## Test types

| Type | Sections | Time |
|---|---|---|
| `diagnostic` | Listening + Reading; short Speaking + Writing sample | 120 min + 25 min |
| `listening` | Listening only | 45 min |
| `reading` | Reading only | 75 min |
| `lr` | Listening + Reading | 120 min |
| `sw` | Speaking + Writing | ~80 min |
| `full` | LR + SW (schedule a break) | ~200 min |

## Material

- For the first diagnostic, prefer the official ETS sample test in `materials/official/ets/`. If it is shorter than a full test, say so and interpret the result as a partial diagnostic.
- For repeated mocks, generate original sets with `toeic-item-writer`. Use a new set id for each attempt.
- Never reuse the same questions immediately after reviewing them; wait at least two weeks.

## Before the test

1. Read the learner profile and plan.
2. State the sections, exact time limits, submission format, and rules.
3. Confirm the learner is ready and has a timer.
4. For LR, use no hints or corrections. For SW, use the examiner agents only after the response is submitted.

## During the test

- One section at a time. Do not mix practice and testing.
- No answer reveals, grammar corrections, vocabulary help, or extra examples.
- If the learner pauses or leaves, record the interruption and mark the result as `interrupted` in the notes.
- For Reading, collect answers as a simple list: `1 A, 2 C, ...`.
- For Listening, play audio at test speed; do not replay unless the test format allows it.

## Scoring

### Listening / Reading

```bash
node scripts/state.mjs mock add --type lr \
  --listening-correct 78 --reading-correct 72 \
  --notes "Set L-2026-12-20; interrupted: no"
```

The script computes an **estimated** scaled score. Do not present it as an official ETS score.

### Speaking / Writing

- Have `toeic-speaking` score all 11 questions.
- Have `toeic-writing` score all 8 questions.
- Record:

```bash
node scripts/state.mjs mock add --type sw --speaking 135 --writing 120 --notes "Full SW mock"
```

## Review

Review only after the test is submitted:

1. Score and show the result.
2. Classify errors by skill, part, and root cause.
3. Choose the top three causes, not every mistake.
4. Add repeated vocabulary to the deck.
5. Update the weekly plan and give one next action.

## Integrity

- A mock is a measurement, not a lesson. Do not "help" during the test.
- If the result is much lower because of fatigue or interruption, note it and do not overreact.
- If the result is much higher than recent practice, check whether the test was too easy or whether answers were reviewed early.
