"""Synthesize one voice line per scene with edge-tts (free Microsoft neural TTS).

Writes <out>/<NN>-<scene-id>.mp3 and <out>/lines.json with word-boundary timings
(offset/duration in seconds, relative to the start of each line).

A scene's `voice` may be a plain string (spoken with the reel's default voice) or a
list of segments `{text, name?, rate?, pitch?}` that are synthesized separately,
trimmed and stitched together — e.g. an Arabic neural voice for an Arabic word
followed by the English narrator.
"""

import argparse
import asyncio
import json
import os
import subprocess

import edge_tts

SEGMENT_GAP = 0.16
TRIM_TAIL = 0.14


async def synth_line(text, voice, rate, pitch, out_path):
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
    return words


def probe_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path],
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    return float(out.strip())


def stitch(segment_files, word_lists, out_path):
    """Trim each segment to its last word + tail, join with a gap, re-base word timings."""
    inputs = []
    filters = []
    parts = []
    words = []
    offset = 0.0
    for k, (path, seg_words) in enumerate(zip(segment_files, word_lists)):
        duration = probe_duration(path)
        speech_end = max((w["t"] + w["d"] for w in seg_words), default=duration)
        keep = min(duration, speech_end + TRIM_TAIL)
        inputs += ["-i", path]
        filters.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=mono,atrim=0:{keep:.3f},asetpts=PTS-STARTPTS[a{k}]")
        parts.append(f"[a{k}]")
        words += [{"w": w["w"], "t": round(offset + w["t"], 3), "d": w["d"]} for w in seg_words]
        offset += keep
        if k < len(segment_files) - 1:
            filters.append(f"anullsrc=r=48000:cl=mono,atrim=0:{SEGMENT_GAP:.3f}[g{k}]")
            parts.append(f"[g{k}]")
            offset += SEGMENT_GAP
    filters.append(f"{''.join(parts)}concat=n={len(parts)}:v=0:a=1[out]")
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", *inputs,
            "-filter_complex", ";".join(filters),
            "-map", "[out]", "-ar", "48000", "-ac", "1", "-c:a", "libmp3lame", "-q:a", "2", out_path,
        ],
        check=True,
    )
    return words


def scene_segments(scene, default):
    voice = scene["voice"]
    if isinstance(voice, str):
        return [{"text": voice, "name": default["name"], "rate": default["rate"], "pitch": default["pitch"]}]
    return [
        {
            "text": seg["text"],
            "name": seg.get("name", default["name"]),
            "rate": seg.get("rate", default["rate"]),
            "pitch": seg.get("pitch", default["pitch"]),
        }
        for seg in voice
    ]


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", required=True, help="reel data JSON")
    parser.add_argument("--out", required=True, help="voice output directory")
    args = parser.parse_args()

    with open(args.data, encoding="utf-8") as handle:
        data = json.load(handle)

    voice = data.get("voice", {})
    default = {
        "name": voice.get("name", "en-US-GuyNeural"),
        "rate": voice.get("rate", "+0%"),
        "pitch": voice.get("pitch", "+0Hz"),
    }

    os.makedirs(args.out, exist_ok=True)
    lines = []
    for index, scene in enumerate(data["scenes"]):
        out_file = os.path.join(args.out, f"{index:02d}-{scene['id']}.mp3")
        segments = scene_segments(scene, default)
        seg_files = []
        seg_words = []
        for k, seg in enumerate(segments):
            if len(segments) == 1:
                seg_file = out_file
            else:
                seg_file = os.path.join(args.out, f"{index:02d}-{scene['id']}-seg{k}.mp3")
            seg_files.append(seg_file)
            seg_words.append(await synth_line(seg["text"], seg["name"], seg["rate"], seg["pitch"], seg_file))
        if len(segments) == 1:
            words = seg_words[0]
            voices_used = [segments[0]["name"]]
        else:
            words = stitch(seg_files, seg_words, out_file)
            voices_used = [seg["name"] for seg in segments]
        lines.append({"id": scene["id"], "file": out_file, "words": words})
        print(f"  voice {scene['id']}: {len(words)} words ({', '.join(voices_used)})")

    with open(os.path.join(args.out, "lines.json"), "w", encoding="utf-8") as handle:
        json.dump({"voice": default["name"], "lines": lines}, handle, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    asyncio.run(main())
