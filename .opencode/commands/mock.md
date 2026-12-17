---
description: Run a timed TOEIC mock test (Listening/Reading, Speaking/Writing, or diagnostic)
agent: toeic-coach
subagent: false
model: deepseek/deepseek-flash
---
Run a timed TOEIC mock test. Arguments: `$ARGUMENTS` (listening, reading, lr, sw, full, diagnostic).

1. Read `AGENTS.md`, `toeic/learner-profile.md`, `toeic/plan.md`, and run `node scripts/state.mjs report --days 21`.
2. Load the `toeic-mock` skill.
3. Choose the test type and material. For a diagnostic, prefer official ETS sample material in `materials/official/`; otherwise generate an original set with `toeic-item-writer`.
4. Before starting, state the sections, time limits, rules, and how the learner will submit answers.
5. During the test: no hints, no corrections, no answer reveals, and no extra practice. One section at a time.
6. After submission, score with `node scripts/state.mjs mock add ...` for LR, or the Speaking/Writing examiners for SW. Label all scores as estimates.
7. Review only after the test: classify errors, identify the top three causes, and update the plan/next action.

Always respond in English.
