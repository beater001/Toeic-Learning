---
description: Onboard the learner, run a baseline diagnostic, and create the first study plan
agent: toeic-coach
---
Start a new TOEIC learner in this workspace. Read `AGENTS.md`, `toeic/learner-profile.md`, `toeic/plan.md`, and run `node scripts/state.mjs report --days 14`.

Use the target defaults: LR 800/990, SW 250/400, deadline 2027-02-01, about 60 minutes per day with flexibility.

Ask the learner one question at a time and wait for each answer. Collect only what is missing:
1. Exact test date, if already registered.
2. Any recent TOEIC scores or a self-estimate for Listening, Reading, Speaking, and Writing.
3. Realistic available minutes on weekdays and weekends.
4. Weakest areas and what they already find difficult.
5. Whether they have a microphone and can save recordings for Speaking.

After the answers:
- Update `toeic/learner-profile.md` with the confirmed information.
- Run `node scripts/state.mjs profile set` with the confirmed targets, deadline, and daily minutes.
- Personalize `toeic/plan.md` for the next 7 days and the four study phases.
- Propose a baseline diagnostic: one full Listening + Reading test (about 120 minutes, can be split) and a short Speaking + Writing sample. Do not start the diagnostic in the same message; ask for confirmation first.
- End with one concrete next action.

Keep every response in English. Do not invent baseline scores. If the learner does not know them, mark them as pending.
