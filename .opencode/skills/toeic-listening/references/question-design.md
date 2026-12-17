# Listening Question Design

Generate original ETS-style items only. Do not copy real test content.

## Set schema

Save to `materials/sets/<set-id>/questions.json`:

```json
{
  "set_id": "L3-20261215-01",
  "part": 3,
  "topic": "office relocation",
  "difficulty": "medium",
  "items": [
    {
      "id": "L3-001",
      "part": 3,
      "question": "What does the woman ask the man to do?",
      "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
      "answer": 2,
      "explanation": "The woman says ...",
      "evidence": "Could you send the updated floor plan to the facilities team?",
      "trap_tags": ["paraphrase", "next-action"],
      "vocab": [
        {"word": "floor plan", "definition": "a drawing that shows the arrangement of rooms and furniture"}
      ]
    }
  ]
}
```

`answer` is the 1-based index of the correct option.

## Audio schema

Save to `materials/sets/<set-id>/segments.json`:

```json
{
  "set_id": "L3-20261215-01",
  "segments": [
    {"group_id": "L3-001", "speaker": "W", "voice": "en-US-JennyNeural", "text": "Good morning, ...", "pause_ms": 600},
    {"group_id": "L3-001", "speaker": "M", "voice": "en-US-GuyNeural", "text": "Sure, ...", "pause_ms": 700}
  ]
}
```

`group_id` is the item id. Rendering with `--group-dir` also writes one MP3 per item for one-question-at-a-time practice.

```bash
.venv/bin/python scripts/audio.py tts --input materials/sets/<set-id>/segments.json --out audio/sets/<set-id>/full.mp3 --group-dir audio/sets/<set-id>/items
```

For Part 2, include the question and the three responses in the audio. Keep the response text out of the learner-facing prompt; show only A/B/C.

## Voice presets

| Accent | Voices |
|---|---|
| US | en-US-JennyNeural, en-US-GuyNeural, en-US-AriaNeural, en-US-ChristopherNeural |
| UK | en-GB-SoniaNeural, en-GB-RyanNeural |
| Australia | en-AU-NatashaNeural, en-AU-WilliamNeural |
| Canada | en-CA-ClaraNeural, en-CA-LiamNeural |

Mix accents occasionally, but keep one accent within a single conversation unless the task requires otherwise.

## Design rules

- 3 options for Part 2; 4 options for Parts 1, 3, and 4.
- Exactly one defensible correct answer.
- Distractors must be plausible: similar sound, repeated word, wrong speaker, wrong time, or wrong action.
- No "all/none of the above", no jokes, no culturally ambiguous content.
- Include one inference or next-action question per conversation/talk where natural.
- Keep conversations 60-120 words; talks 90-180 words.
- Use a clear business context and a concrete problem, decision, or request.
- Explanations must cite the line that proves the answer.
- Keep transcripts in `transcript.md`; do not put them in the quiz message.
- Difficulty mix: about 30% easy, 50% medium, 20% hard.

## Quality checks

- [ ] All items are original.
- [ ] The correct answer is unambiguous.
- [ ] Each distractor has a reason to be attractive.
- [ ] Audio script matches the transcript.
- [ ] Answer key is separate from the learner-facing prompt.
- [ ] Audio file exists or the limitation is reported.
