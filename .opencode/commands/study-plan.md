---
description: Create or adjust the weekly TOEIC study plan from real progress data
agent: toeic-coach
---
Create or adjust the study plan. Arguments: `$ARGUMENTS`.

1. Read `toeic/learner-profile.md`, `toeic/plan.md`, and run `node scripts/state.mjs report --days 21`.
2. Check the deadline, daily minutes, latest mock results, weakest parts, due vocabulary, and missed work.
3. Produce a realistic 7-day plan in `toeic/plan.md` with:
   - one core task (35–40 min) and one optional task (20–25 min) per day,
   - one longer weekend block if available,
   - Speaking and Writing slots that do not disappear under LR pressure,
   - a due-SRS slot every day.
4. Roll unfinished high-value work forward; drop low-value busywork.
5. If the data shows the target is at risk, state it plainly and propose options. Never silently lower the target.
6. End with the single most important task for tomorrow.

Always respond in English.
