"""Pick a reel cover frame by scoring candidate frames (Thumbnail Studio rules).

Score = 45% sharpness (Laplacian variance) + 35% brightness near a well-lit middle
+ 20% contrast. Near-black frames are skipped. Prints the best timestamp and the
score table as JSON.
"""

import argparse
import json
import subprocess

import numpy as np

W, H = 216, 384


def read_frames(video, fps):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps={fps},scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"],
        capture_output=True,
        check=True,
    ).stdout
    count = len(raw) // (W * H)
    return np.frombuffer(raw, dtype=np.uint8)[: count * W * H].reshape(count, H, W).astype(np.float32) / 255.0


def scores(frames):
    lap = 4 * frames[:, 1:-1, 1:-1] - frames[:, :-2, 1:-1] - frames[:, 2:, 1:-1] - frames[:, 1:-1, :-2] - frames[:, 1:-1, 2:]
    sharp = lap.var(axis=(1, 2))
    mean = frames.mean(axis=(1, 2))
    contrast = frames.std(axis=(1, 2))
    sharp_norm = sharp / max(float(sharp.max()), 1e-6)
    contrast_norm = np.clip(contrast / 0.22, 0, 1)
    brightness = np.clip(1 - np.abs(mean - 0.55) / 0.55, 0, 1)
    total = 0.45 * sharp_norm + 0.35 * brightness + 0.20 * contrast_norm
    total = np.where(mean < 0.08, -1.0, total)
    return total, mean, contrast, sharp


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--video", required=True)
    parser.add_argument("--fps", type=float, default=6.0, help="candidate sampling rate")
    parser.add_argument("--start", type=float, default=0.0)
    parser.add_argument("--end", type=float, default=None)
    args = parser.parse_args()

    frames = read_frames(args.video, args.fps)
    total, mean, contrast, sharp = scores(frames)
    times = np.arange(len(frames)) / args.fps
    mask = (times >= args.start) & ((times <= args.end) if args.end is not None else True)
    if not mask.any():
        raise SystemExit("no candidate frames in window")
    idx = int(np.argmax(np.where(mask, total, -2.0)))
    table = [
        {
            "t": round(float(times[i]), 2),
            "score": round(float(total[i]), 3),
            "brightness": round(float(mean[i]), 3),
            "contrast": round(float(contrast[i]), 3),
            "sharpness": round(float(sharp[i]) * 1000, 3),
        }
        for i in range(len(frames))
        if mask[i]
    ]
    print(json.dumps({"best": table[idx - int(np.argmax(mask))], "candidates": table}, ensure_ascii=False))


if __name__ == "__main__":
    main()
