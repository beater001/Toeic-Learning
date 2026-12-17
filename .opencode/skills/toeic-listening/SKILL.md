---
name: TOEIC Listening
description: Run TOEIC Listening practice for Parts 1-4 with audio, dictation, shadowing, and answer analysis
---

# TOEIC Listening

Use this skill for `/listen`, Listening mock sections, and listening error review.

## Before the session

1. Read `toeic/learner-profile.md`, `toeic/plan.md`, and the latest `node scripts/state.mjs report --days 14`.
2. Read `references/format.md` for the test format and trap types.
3. Read `references/question-design.md` before generating or requesting a new set.
4. Choose one target part, a small item count (5 by default), and a clear goal, such as "connected speech" or "next-action questions".

## Audio-first workflow

1. Prefer an existing set in `materials/sets/`. Otherwise ask `toeic-item-writer` to create an original set, or generate one yourself following the schema.
2. Render audio before the first question. Segments tagged with `group_id` also produce per-item files:
   `.venv/bin/python scripts/audio.py tts --input materials/sets/<set-id>/segments.json --out audio/sets/<set-id>/full.mp3 --group-dir audio/sets/<set-id>/items`
3. Play the audio with:
   `.venv/bin/python scripts/audio.py play --file audio/sets/<set-id>/full.mp3`
   If playback is unavailable, give the learner the file path to play.
4. For one-question-at-a-time practice, play `audio/sets/<set-id>/items/<item-id>.mp3`. Do not play the whole set at once unless the learner is doing a timed section.
5. If TTS is unavailable, switch to text-only mode and say so. Do not pretend the learner heard audio.

## Presenting items

- Part 1: photo description. Only if an image is available. Show the image, play four statements, learner chooses A-D.
- Part 2: question/statement plus three spoken responses. Show only A/B/C; the response text stays hidden until after the answer.
- Parts 3-4: show the question(s) and options, then play the conversation/talk once. Offer one replay only if asked; log it.
- Never show the transcript, answer key, or explanation before the learner answers.

## Feedback

After each answer:

1. **Answer**: correct letter and short reason.
2. **Why**: paraphrase the key line.
3. **Evidence**: quote only the relevant transcript excerpt.
4. **Trap/Vocabulary**: name the distractor type and 1-2 useful words/collocations.
5. **Takeaway**: one listening habit to apply next time.

## Dictation

- Play one sentence up to three times.
- Learner types what they hear.
- Compare word by word; mark missing endings, contractions, numbers, connected speech, and spelling.
- Replay the sentence once at normal speed after correction.
- Log mode `dictation`, items = sentences, correct = accurate sentences, minutes.

## Shadowing

- Choose a 20-40 second segment.
- Learner listens once, then repeats aloud while the audio plays.
- Self-rate intelligibility (1-5) and rhythm (1-5). You cannot hear the learner, so do not fake a pronunciation score.
- Log mode `shadowing`, minutes, and notes.

## End of session

Log with:

```bash
node scripts/state.mjs session add --skill listening --part <part> --mode drill --minutes <min> --items <n> --correct <n> --tags <tag1,tag2> --notes "<short note>"
```

Then write `toeic/sessions/YYYY-MM-DD-listening.md` with the set id, part, score, top two errors, and one next action.
