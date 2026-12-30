"""Whisper word-level timings for every synthesized voice line (faster-whisper, CPU).

Reads <vo>/lines.json and writes a JSON map scene-id -> [{w, t, d}], times relative
to the start of the line. Used as the independent timing source in the reel timing JSON.
"""

import argparse
import json
import os
import subprocess

import numpy as np
from faster_whisper import WhisperModel

SAMPLE_RATE = 16000


def load_audio(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SAMPLE_RATE), "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--vo", required=True, help="voice directory containing lines.json")
    parser.add_argument("--out", required=True, help="output whisper.json path")
    parser.add_argument("--model", default="base.en")
    args = parser.parse_args()

    with open(os.path.join(args.vo, "lines.json"), encoding="utf-8") as handle:
        lines = json.load(handle)["lines"]

    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    result = {}
    for line in lines:
        segments, _ = model.transcribe(load_audio(line["file"]), word_timestamps=True, language="en")
        words = []
        for segment in segments:
            for word in segment.words:
                words.append(
                    {
                        "w": word.word.strip(),
                        "t": round(float(word.start), 3),
                        "d": round(float(word.end - word.start), 3),
                    }
                )
        result[line["id"]] = words
        print(f"  whisper {line['id']}: {' '.join(w['w'] for w in words)}")

    with open(args.out, "w", encoding="utf-8") as handle:
        json.dump(result, handle, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
