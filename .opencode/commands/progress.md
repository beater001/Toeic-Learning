---
description: Show a TOEIC progress report, trends, risks, and the next priority
agent: toeic-coach
---
Produce a progress report. Arguments: `$ARGUMENTS` (number of days; default 14).

1. Read `toeic/learner-profile.md` and `toeic/plan.md`.
2. Run `node scripts/state.mjs report --days $ARGUMENTS` (if no argument is given, use 14).
3. Summarize in English:
   - study minutes versus plan and active days,
   - accuracy by skill/part,
   - latest mock scores versus target,
   - top error tags and due vocabulary,
   - risk flags and one recommended priority for the next 7 days.
4. Be honest about estimates and gaps. Do not change the target silently.
5. End with one concrete next action.

Always respond in English.
