# Reading Question Design

Generate original ETS-style items only. Do not copy real test passages.

## Set schema

Save to `materials/sets/<set-id>/questions.json`:

```json
{
  "set_id": "R7-20261215-01",
  "part": 7,
  "topic": "conference registration",
  "difficulty": "medium",
  "passages": [
    {
      "id": "P1",
      "type": "email",
      "text": "..."
    }
  ],
  "items": [
    {
      "id": "R7-001",
      "part": 7,
      "question": "What is the purpose of the email?",
      "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
      "answer": 1,
      "explanation": "...",
      "evidence": "The email confirms ...",
      "trap_tags": ["main-idea", "paraphrase"],
      "vocab": [
        {"word": "registration", "definition": "the act of signing up for an event"}
      ]
    }
  ]
}
```

`answer` is the 1-based index of the correct option.

## Design rules

- Part 5: one sentence, one blank, four options; distractors should test word form, tense, preposition, connector, or collocation.
- Part 6: one passage with 4 blanks; include at least one connector and one sentence-insertion question.
- Part 7: single passage 80–180 words; double/triple passages 120–250 words each. Include detail, inference, main idea, and one NOT/EXCEPT or cross-reference question when appropriate.
- Exactly one defensible correct answer.
- Every explanation must cite the evidence sentence or line.
- No copied text, no real company names, no sensitive personal data.
- Use realistic workplace contexts: schedules, invoices, notices, emails, ads, policies, reviews, and travel.
- Difficulty mix: about 30% easy, 50% medium, 20% hard.

## Quality checks

- [ ] All passages and questions are original.
- [ ] The correct answer is unambiguous.
- [ ] Each distractor has a plausible reason.
- [ ] Evidence is present in the passage.
- [ ] Answer key is separate from the learner-facing prompt.
- [ ] No more than 2 questions rely on the same single sentence.
