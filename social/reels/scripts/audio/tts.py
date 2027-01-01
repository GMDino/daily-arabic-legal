"""Synthesize one voice line per scene with edge-tts (free Microsoft neural TTS).

Arabic words inside a scene's `voice` text are wrapped in square brackets, e.g.
    "First, find the root hiding inside: [عين، ميم، لام]."
Plain text is spoken by `voice.name` (multilingual English narrator); bracketed text
is spoken by `voice.arabicName` (native Arabic neural voice) so Arabic is pronounced
correctly. Segments are concatenated into one line WAV per scene.

Writes <out>/<NN>-<scene-id>.wav and <out>/lines.json with word-boundary timings
(seconds, relative to the start of the concatenated line).
"""

import argparse
import asyncio
import json
import os
import re
import subprocess
import tempfile

import edge_tts

ARABIC_SPAN = re.compile(r"\[([^\[\]]+)\]")


EDGE_PUNCTUATION = " \t\n.,;:!?—–-"


def clean(text):
    return text.strip().strip(EDGE_PUNCTUATION).strip()


def split_segments(text):
    segments = []
    pos = 0
    for match in ARABIC_SPAN.finditer(text):
        if match.start() > pos:
            chunk = clean(text[pos : match.start()])
            if chunk:
                segments.append({"text": chunk, "arabic": False})
        segments.append({"text": clean(match.group(1)), "arabic": True})
        pos = match.end()
    if pos < len(text):
        chunk = clean(text[pos:])
        if chunk:
            segments.append({"text": chunk, "arabic": False})
    return segments


async def synth(text, voice, rate, pitch, out_path):
    last_error = None
    for attempt in range(7):
        try:
            communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
            words = []
            with open(out_path, "wb") as handle:
                async for chunk in communicate.stream():
                    if chunk["type"] == "audio":
                        handle.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        words.append(
                            {
                                "w": chunk["text"],
                                "t": round(chunk["offset"] / 10_000_000, 3),
                                "d": round(chunk["duration"] / 10_000_000, 3),
                            }
                        )
            if os.path.getsize(out_path) == 0:
                raise RuntimeError("empty audio")
            return words
        except Exception as error:  # noqa: BLE001 - edge-tts raises several network errors
            last_error = error
            await asyncio.sleep(2.0 * (attempt + 1))
    raise RuntimeError(f"edge-tts failed for {voice} ({text!r}): {last_error}")


def duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path],
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    return float(out.strip())


def trim_to_wav(raw_path, words, out_path):
    """Cut leading/trailing silence from a segment using its word boundaries; return shifted words."""
    total = duration(raw_path)
    if not words:
        return words
    start = max(0.0, words[0]["t"] - 0.03)
    end = min(total, max(w["t"] + w["d"] for w in words) + 0.16)
    if end - start < 0.1:
        start, end = 0.0, total
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-ss", f"{start:.3f}", "-t", f"{end - start:.3f}", "-i", raw_path, "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", out_path],
        check=True,
    )
    os.unlink(raw_path)
    return [{"w": w["w"], "t": round(max(0.0, w["t"] - start), 3), "d": w["d"]} for w in words]


def concat_wav(parts, out_path):
    inputs = []
    for part in parts:
        inputs += ["-i", part]
    chains = [f"[{i}:a]aresample=48000,pan=stereo|c0=c0|c1=c0[a{i}]" for i in range(len(parts))]
    joined = "".join(f"[a{i}]" for i in range(len(parts)))
    graph = ";".join(chains) + f";{joined}concat=n={len(parts)}:v=0:a=1[out]"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", graph, "-map", "[out]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", out_path],
        check=True,
    )


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", required=True, help="reel data JSON")
    parser.add_argument("--out", required=True, help="voice output directory")
    args = parser.parse_args()

    with open(args.data, encoding="utf-8") as handle:
        data = json.load(handle)

    voice = data.get("voice", {})
    name = voice.get("name", "en-US-AndrewMultilingualNeural")
    rate = voice.get("rate", "+0%")
    pitch = voice.get("pitch", "+0Hz")
    arabic_name = voice.get("arabicName", "ar-SA-HamedNeural")
    arabic_rate = voice.get("arabicRate", "+0%")
    arabic_pitch = voice.get("arabicPitch", "+0Hz")

    os.makedirs(args.out, exist_ok=True)
    lines = []
    for index, scene in enumerate(data["scenes"]):
        # per-scene voice overrides so a reel can carry a cast (narrator, kid, shopkeeper, ...)
        name = scene.get("voiceName", name)
        rate = scene.get("voiceRate", rate)
        pitch = scene.get("voicePitch", pitch)
        arabic_name = scene.get("arabicName", arabic_name)
        arabic_rate = scene.get("arabicRate", arabic_rate)
        arabic_pitch = scene.get("arabicPitch", arabic_pitch)
        segments = split_segments(scene["voice"])
        parts = []
        words = []
        offset = 0.0
        for k, segment in enumerate(segments):
            seg_path = os.path.join(args.out, f"{index:02d}-{scene['id']}-{k}.mp3")
            seg_wav = os.path.join(args.out, f"{index:02d}-{scene['id']}-{k}.wav")
            seg_voice = arabic_name if segment["arabic"] else name
            seg_rate = arabic_rate if segment["arabic"] else rate
            seg_pitch = arabic_pitch if segment["arabic"] else pitch
            seg_words = await synth(segment["text"], seg_voice, seg_rate, seg_pitch, seg_path)
            await asyncio.sleep(0.4)
            seg_words = trim_to_wav(seg_path, seg_words, seg_wav)
            words.extend({"w": w["w"], "t": round(offset + w["t"], 3), "d": w["d"]} for w in seg_words)
            parts.append(seg_wav)
            offset += duration(seg_wav)
        line_path = os.path.join(args.out, f"{index:02d}-{scene['id']}.wav")
        concat_wav(parts, line_path)
        for part in parts:
            os.unlink(part)
        lines.append({"id": scene["id"], "file": line_path, "words": words})
        print(f"  voice {scene['id']}: {len(segments)} segment(s), {len(words)} words, {duration(line_path):.2f}s")

    with open(os.path.join(args.out, "lines.json"), "w", encoding="utf-8") as handle:
        json.dump({"voice": name, "arabicVoice": arabic_name, "lines": lines}, handle, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    asyncio.run(main())
