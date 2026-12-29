"""Synthesize one voice line per scene with edge-tts (free Microsoft neural TTS).

Writes <out>/<NN>-<scene-id>.mp3 and <out>/lines.json with word-boundary timings
(offset/duration in seconds, relative to the start of each line).
"""

import argparse
import asyncio
import json
import os

import edge_tts


async def synth_line(text, voice, rate, pitch, out_path):
    last_error = None
    for attempt in range(5):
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
            if words:
                return words
            raise RuntimeError("edge-tts returned no audio")
        except Exception as error:  # the service occasionally drops a connection mid-synthesis
            last_error = error
            await asyncio.sleep(1.5)
    raise RuntimeError(f"edge-tts failed for {out_path}: {last_error}")


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", required=True, help="reel data JSON")
    parser.add_argument("--out", required=True, help="voice output directory")
    args = parser.parse_args()

    with open(args.data, encoding="utf-8") as handle:
        data = json.load(handle)

    voice = data.get("voice", {})
    name = voice.get("name", "en-US-GuyNeural")
    rate = voice.get("rate", "+0%")
    pitch = voice.get("pitch", "+0Hz")

    os.makedirs(args.out, exist_ok=True)
    lines = []
    for index, scene in enumerate(data["scenes"]):
        out_file = os.path.join(args.out, f"{index:02d}-{scene['id']}.mp3")
        words = await synth_line(scene["voice"], name, rate, pitch, out_file)
        lines.append({"id": scene["id"], "file": out_file, "words": words})
        print(f"  voice {scene['id']}: {len(words)} words")

    with open(os.path.join(args.out, "lines.json"), "w", encoding="utf-8") as handle:
        json.dump({"voice": name, "lines": lines}, handle, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    asyncio.run(main())
