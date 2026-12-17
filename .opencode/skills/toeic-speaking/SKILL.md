---
name: TOEIC Speaking
description: Run all TOEIC Speaking tasks with realistic timing, recording/transcript analysis, rubric feedback, and retries
---

# TOEIC Speaking

Use this skill for `/speak`, Speaking mock sections, and speaking error review.

## Before the session

1. Read `toeic/learner-profile.md`, `toeic/plan.md`, and `node scripts/state.mjs report --days 14`.
2. Read `references/tasks-format.md` for the 11 questions and timing.
3. Read `references/rubric.md` for scoring descriptors and the estimate formula.
4. Choose exactly one task type and one question. Do not combine multiple tasks in one turn.

## Session flow

1. Give the task, preparation time, and response time.
2. For read-aloud, provide the text. For picture description, provide an image or a precise scene description. For information-response, provide the information card. For opinion, provide the topic.
3. The learner records audio into `audio/recordings/` or pastes a transcript if recording is unavailable.
4. If a recording is provided, transcribe it:
   `.venv/bin/python scripts/audio.py stt --input audio/recordings/<file> --out audio/recordings/<name>.txt --json audio/recordings/<name>.json`
5. Evaluate with the rubric. Use the STT timing summary for fluency (WPM, long pauses), but never claim to have heard the audio.
6. Feedback:
   - estimated score for this response,
   - two strengths,
   - two highest-impact fixes,
   - a short model response or frame,
   - one retry of the same task.
7. Log the result and end with one next action.

## Timing discipline

- Use the official preparation/response times in `references/tasks-format.md`.
- If the learner exceeds the time, stop them and note it.
- Do not let the learner write a full script during preparation for Q3-11; notes only, as in the real test.

## Pronunciation honesty

- For read-aloud, compare the transcript with the target text: missing words, substitutions, and intelligibility give a rough proxy.
- For other tasks, pronunciation can only be estimated from transcript and self-rating. Say so explicitly.
- Never give a fake acoustic pronunciation score.

## Feedback rules

- Correct only the highest-impact issues; do not overwhelm.
- Model answers should be short and reusable, not a full script for every question.
- Encourage a retry immediately after feedback.
- Track recurring issues: fluency, grammar, vocabulary range, content development, coherence.

## End of session

For a single task:

```bash
node scripts/state.mjs session add --skill speaking --part <task> --mode speaking --minutes <min> --items 0 --correct 0 --tags <tag1,tag2> --notes "Estimated task score: X/200; main issues: ..."
```

For a full Speaking mock, use `mock add --type sw --speaking <score>` after all 11 questions.
