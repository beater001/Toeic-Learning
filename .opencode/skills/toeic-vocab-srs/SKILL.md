---
name: TOEIC Vocabulary SRS
description: Add, review, and grade TOEIC vocabulary with spaced repetition and business collocations
---

# TOEIC Vocabulary SRS

Use this skill for `/vocab`, quick sessions, and turning repeated errors into cards.

## Card rules

- Prefer high-frequency workplace words, collocations, and paraphrase pairs over obscure vocabulary.
- One card = one word or one collocation.
- Include: word/phrase, part of speech, IPA when useful, a clear English definition, one TOEIC-style example, source, and tags.
- Do not include Vietnamese translations in the card content; the system stays in English.
- Do not copy example sentences from copyrighted materials; write a new one.
- Maximum 10 new cards added in a single session.

## Add cards

```bash
node scripts/state.mjs vocab add \
  --word "meet a deadline" \
  --pos "phrase" \
  --ipa "/miːt ə ˈdedlaɪn/" \
  --definition "to finish work by the required time" \
  --example "The team worked overtime to meet the deadline." \
  --source "reading:part5:2026-12-15" \
  --tags "work,time"
```

Add cards mainly from:
- repeated errors in `toeic/progress.json`,
- useful words in the current passage/audio,
- common TOEIC paraphrase pairs.

## Review flow

1. Get due cards:
   `node scripts/state.mjs vocab due --limit 15`
2. Quiz one card at a time. Show the word and ask for meaning, use, or completion; do not show the definition first.
3. After the answer, grade with:
   `node scripts/state.mjs vocab review --id <id> --grade again|hard|good|easy`
4. Explain the correct meaning and one natural example if the learner missed it.
5. At the end, run `node scripts/state.mjs vocab stats` and report cards reviewed, accuracy, and the next due count.

## Grade meanings

- `again`: wrong or blank; card returns tomorrow and ease drops.
- `hard`: correct but slow/uncertain; short interval.
- `good`: correct with normal effort; standard interval.
- `easy`: immediate, confident recall; longer interval.

Do not grade `easy` just to make the number look good. The schedule is only useful if grades are honest.

## Session limits

- Short day: 10 cards or 10 minutes.
- Standard day: 15–20 cards.
- If due cards exceed 30, review the oldest 15 and do not add new cards that day.

## Output

End with a one-line summary: reviewed, accuracy, due tomorrow, and one next action.
