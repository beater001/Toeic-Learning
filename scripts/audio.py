#!/usr/bin/env python3
"""Audio helpers for the TOEIC learning system.

Commands:
  doctor  Check dependencies.
  tts     Render a multi-voice MP3 from a segments JSON file.
  stt     Transcribe a recording with faster-whisper.
  play    Play an audio file with ffplay or mpv.
"""

from __future__ import annotations

import argparse
import asyncio
import importlib.util
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

DEFAULT_VOICES = {
    "M": "en-US-GuyNeural",
    "W": "en-US-JennyNeural",
}

VOICE_PRESETS = {
    "US": [
        "en-US-JennyNeural",
        "en-US-GuyNeural",
        "en-US-AriaNeural",
        "en-US-ChristopherNeural",
    ],
    "UK": ["en-GB-SoniaNeural", "en-GB-RyanNeural"],
    "AU": ["en-AU-NatashaNeural", "en-AU-WilliamNeural"],
    "CA": ["en-CA-ClaraNeural", "en-CA-LiamNeural"],
}


def run(command: list[str], capture: bool = False) -> subprocess.CompletedProcess:
    return subprocess.run(
        command,
        check=True,
        text=True,
        capture_output=capture,
    )


def require_ffmpeg() -> None:
    if not shutil.which("ffmpeg"):
        raise SystemExit("ffmpeg is required but was not found on PATH.")


def module_available(name: str) -> bool:
    return importlib.util.find_spec(name) is not None


def doctor(args: argparse.Namespace) -> None:
    checks = {
        "python": sys.version.split()[0],
        "ffmpeg": shutil.which("ffmpeg"),
        "ffprobe": shutil.which("ffprobe"),
        "ffplay": shutil.which("ffplay"),
        "mpv": shutil.which("mpv"),
        "edge_tts": module_available("edge_tts"),
        "faster_whisper": module_available("faster_whisper"),
    }
    print("TOEIC audio doctor")
    print("------------------")
    for name, value in checks.items():
        status = "OK" if value else "MISSING"
        print(f"{name:15} {status:8} {value or ''}")

    required = ["ffmpeg", "edge_tts", "faster_whisper"]
    missing = [name for name in required if not checks[name]]
    if missing:
        print("")
        print("Install the Python dependencies with:")
        print("  python3 -m venv .venv")
        print("  .venv/bin/pip install -r scripts/requirements.txt")
        print("Install ffmpeg with your system package manager if it is missing.")
    if args.strict and missing:
        raise SystemExit(1)


async def _edge_save(text: str, voice: str, rate: str, volume: str, out: Path) -> None:
    import edge_tts

    communicate = edge_tts.Communicate(text, voice, rate=rate, volume=volume)
    await communicate.save(str(out))


def _make_silence(path: Path, seconds: float) -> None:
    run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            f"{max(0.0, seconds):.3f}",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "48k",
            str(path),
        ],
        capture=True,
    )


def _duration(path: Path) -> float | None:
    if not shutil.which("ffprobe"):
        return None
    result = run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture=True,
    )
    try:
        return round(float(result.stdout.strip()), 2)
    except ValueError:
        return None


def _render_segments(
    segments: list[dict],
    output: Path,
    rate: str,
    volume: str,
) -> None:
    require_ffmpeg()
    output.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="toeic-tts-") as temp_dir:
        temp = Path(temp_dir)
        parts: list[Path] = []
        for index, segment in enumerate(segments):
            text = str(segment.get("text", "")).strip()
            if not text:
                continue
            voice = segment.get("voice")
            if not voice:
                speaker = str(segment.get("speaker", "W")).upper()
                voice = DEFAULT_VOICES.get(speaker, DEFAULT_VOICES["W"])
            part = temp / f"seg-{index:03d}.mp3"
            asyncio.run(
                _edge_save(
                    text,
                    voice,
                    str(segment.get("rate", rate)),
                    str(segment.get("volume", volume)),
                    part,
                )
            )
            parts.append(part)
            pause_ms = float(segment.get("pause_ms", 600))
            if pause_ms > 0:
                silence = temp / f"sil-{index:03d}.mp3"
                _make_silence(silence, pause_ms / 1000)
                parts.append(silence)

        if not parts:
            raise SystemExit("No non-empty segments to render.")

        concat_file = temp / "concat.txt"
        concat_file.write_text(
            "".join(f"file '{part.as_posix()}'\n" for part in parts),
            encoding="utf-8",
        )
        run(
            [
                "ffmpeg",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(concat_file),
                "-c:a",
                "libmp3lame",
                "-b:a",
                "48k",
                "-ar",
                "24000",
                "-ac",
                "1",
                str(output),
            ],
            capture=True,
        )


def tts(args: argparse.Namespace) -> None:
    require_ffmpeg()
    if not module_available("edge_tts"):
        raise SystemExit(
            "edge-tts is not installed. Run: .venv/bin/pip install -r scripts/requirements.txt"
        )

    source = Path(args.input).expanduser()
    output = Path(args.out).expanduser()
    data = json.loads(source.read_text(encoding="utf-8"))
    segments = data.get("segments", data) if isinstance(data, dict) else data
    if not isinstance(segments, list) or not segments:
        raise SystemExit("Input must contain a non-empty 'segments' list.")

    _render_segments(segments, output, args.rate, args.volume)

    group_files = []
    if args.group_dir:
        group_dir = Path(args.group_dir).expanduser()
        groups: dict[str, list[dict]] = {}
        for segment in segments:
            group_id = segment.get("group_id")
            if group_id:
                groups.setdefault(str(group_id), []).append(segment)
        for group_id, group_segments in groups.items():
            group_out = group_dir / f"{group_id}.mp3"
            _render_segments(group_segments, group_out, args.rate, args.volume)
            group_files.append(
                {
                    "group_id": group_id,
                    "out": str(group_out),
                    "duration_sec": _duration(group_out),
                }
            )

    summary = {
        "status": "ok",
        "out": str(output),
        "segments": len([s for s in segments if str(s.get("text", "")).strip()]),
        "duration_sec": _duration(output),
        "groups": group_files,
    }
    print(json.dumps(summary, indent=2))


def _decode_to_float32(source: Path) -> object:
    """Decode any audio file to 16 kHz mono float32 via ffmpeg.

    This bypasses PyAV version differences in faster-whisper's decoder.
    """
    require_ffmpeg()
    import wave

    import numpy as np

    with tempfile.TemporaryDirectory(prefix="toeic-stt-") as temp_dir:
        wav_path = Path(temp_dir) / "audio.wav"
        run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(source),
                "-ar",
                "16000",
                "-ac",
                "1",
                "-f",
                "wav",
                str(wav_path),
            ],
            capture=True,
        )
        with wave.open(str(wav_path), "rb") as wav_file:
            frames = wav_file.readframes(wav_file.getnframes())
            samples = np.frombuffer(frames, dtype=np.int16).astype(np.float32)
            return samples / 32768.0


def stt(args: argparse.Namespace) -> None:
    if not module_available("faster_whisper"):
        raise SystemExit(
            "faster-whisper is not installed. Run: .venv/bin/pip install -r scripts/requirements.txt"
        )
    from faster_whisper import WhisperModel

    source = Path(args.input).expanduser()
    if not source.exists():
        raise SystemExit(f"Recording not found: {source}")

    audio = _decode_to_float32(source)
    model = WhisperModel(
        args.model,
        device=args.device,
        compute_type=args.compute_type,
    )
    segments, info = model.transcribe(
        audio,
        language=args.language,
        vad_filter=True,
        beam_size=5,
        word_timestamps=True,
    )

    text_parts: list[str] = []
    words: list[dict] = []
    for segment in segments:
        text_parts.append(segment.text.strip())
        for word in segment.words or []:
            words.append(
                {
                    "word": word.word,
                    "start": round(float(word.start), 3),
                    "end": round(float(word.end), 3),
                    "probability": round(float(word.probability), 3),
                }
            )

    transcript = " ".join(part for part in text_parts if part).strip()
    speaking_seconds = 0.0
    if words:
        speaking_seconds = max(0.0, words[-1]["end"] - words[0]["start"])
    if speaking_seconds <= 0:
        speaking_seconds = float(info.duration or 0)
    word_count = len(words) if words else len(transcript.split())
    wpm = round(word_count / (speaking_seconds / 60), 1) if speaking_seconds > 0 else None

    pauses = []
    for before, after in zip(words, words[1:]):
        gap = round(after["start"] - before["end"], 3)
        if gap >= 0.8:
            pauses.append(
                {
                    "after": before["word"],
                    "before": after["word"],
                    "start": before["end"],
                    "duration": gap,
                }
            )

    out_path = Path(args.out).expanduser() if args.out else None
    if out_path:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(transcript + "\n", encoding="utf-8")

    payload = {
        "status": "ok",
        "input": str(source),
        "language": info.language,
        "duration_sec": round(float(info.duration or 0), 2),
        "word_count": word_count,
        "wpm": wpm,
        "pauses_over_0_8s": pauses,
        "transcript": transcript,
    }

    if args.json:
        json_path = Path(args.json).expanduser()
        json_path.parent.mkdir(parents=True, exist_ok=True)
        json_path.write_text(
            json.dumps({**payload, "words": words}, indent=2) + "\n",
            encoding="utf-8",
        )
        payload["json"] = str(json_path)
    if out_path:
        payload["out"] = str(out_path)

    print(json.dumps(payload, indent=2))


def play(args: argparse.Namespace) -> None:
    source = Path(args.file).expanduser()
    if not source.exists():
        raise SystemExit(f"Audio not found: {source}")
    if shutil.which("ffplay"):
        run(
            [
                "ffplay",
                "-nodisp",
                "-autoexit",
                "-loglevel",
                "error",
                str(source),
            ]
        )
        return
    if shutil.which("mpv"):
        run(["mpv", "--no-video", "--really-quiet", str(source)])
        return
    raise SystemExit(
        f"No player found. Open the file manually: {source}\n"
        "Install ffmpeg (ffplay) or mpv."
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    subparsers = parser.add_subparsers(dest="command", required=True)

    doctor_parser = subparsers.add_parser("doctor", help="Check audio dependencies")
    doctor_parser.add_argument("--strict", action="store_true")
    doctor_parser.set_defaults(func=doctor)

    tts_parser = subparsers.add_parser("tts", help="Render segments JSON to MP3")
    tts_parser.add_argument("--input", required=True, help="segments.json path")
    tts_parser.add_argument("--out", required=True, help="Output MP3 path")
    tts_parser.add_argument(
        "--group-dir",
        help="Optional directory for per-group MP3s (segments need group_id)",
    )
    tts_parser.add_argument("--rate", default="+0%")
    tts_parser.add_argument("--volume", default="+0%")
    tts_parser.set_defaults(func=tts)

    stt_parser = subparsers.add_parser("stt", help="Transcribe a recording")
    stt_parser.add_argument("--input", required=True, help="Recording path")
    stt_parser.add_argument("--out", help="Transcript text path")
    stt_parser.add_argument("--json", help="Detailed JSON output path")
    stt_parser.add_argument("--model", default="small")
    stt_parser.add_argument("--language", default="en")
    stt_parser.add_argument("--device", default="cpu")
    stt_parser.add_argument("--compute-type", default="int8")
    stt_parser.set_defaults(func=stt)

    play_parser = subparsers.add_parser("play", help="Play an audio file")
    play_parser.add_argument("--file", required=True)
    play_parser.set_defaults(func=play)

    return parser


def main() -> None:
    parser = build_parser()
    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
