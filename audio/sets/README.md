# Generated Audio

TTS output lives here, grouped by set:

```text
audio/sets/<set-id>/
├── full.mp3
├── q01.mp3
└── ...
```

Render from a Listening `segments.json`:

```bash
.venv/bin/python scripts/audio.py tts --input materials/sets/<set-id>/segments.json --out audio/sets/<set-id>/full.mp3
```

Play:

```bash
.venv/bin/python scripts/audio.py play --file audio/sets/<set-id>/full.mp3
```

Audio is cached; keep it so you can review without regenerating.
