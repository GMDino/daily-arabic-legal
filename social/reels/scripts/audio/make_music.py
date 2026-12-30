"""Generate the original Daily Arabic music bed (no samples, no third-party audio).

Warm D-minor loop at 84 BPM: soft pad, plucked arpeggio, bass and a light shaker.
Writes assets/music/daily-arabic-bed.mp3 (needs ffmpeg for the mp3 encode).
"""

import argparse
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
BPM = 84
BEAT = 60.0 / BPM
BAR = 4 * BEAT

# 2 bars per chord, 8 chords = 16 bars ≈ 45.7 s
CHORDS = [
    ("Dm", 50, [50, 53, 57, 62]),
    ("Bb", 46, [46, 50, 53, 58]),
    ("Gm", 43, [43, 50, 55, 58]),
    ("A", 45, [45, 52, 57, 61]),
    ("Dm", 50, [50, 53, 57, 62]),
    ("Bb", 46, [46, 50, 53, 58]),
    ("Gm", 43, [43, 50, 55, 58]),
    ("A", 45, [45, 52, 57, 61]),
]


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def pad_chord(notes, duration, amp=0.10):
    n = int(SR * duration)
    t = np.arange(n) / SR
    attack = np.minimum(t / 0.9, 1.0)
    release = np.minimum((duration - t) / 0.9, 1.0)
    env = np.clip(attack, 0, 1) * np.clip(release, 0, 1)
    tremolo = 0.85 + 0.15 * np.sin(2 * np.pi * 0.35 * t)
    out = np.zeros(n)
    for midi in notes:
        f = hz(midi)
        out += np.sin(2 * np.pi * f * t)
        out += 0.55 * np.sin(2 * np.pi * f * 1.004 * t + 0.6)
        out += 0.22 * np.sin(2 * np.pi * 2 * f * t + 1.1)
    out = out / len(notes) * amp * env * tremolo
    # one-pole low-pass for a softer, warmer pad
    smoothed = np.copy(out)
    alpha = 0.08
    for i in range(1, n):
        smoothed[i] = smoothed[i - 1] + alpha * (out[i] - smoothed[i - 1])
    return smoothed


def pluck(midi, duration, amp=0.16):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.exp(-t * 4.2) * (1 - np.exp(-t * 260))
    tone = (
        np.sin(2 * np.pi * f * t)
        + 0.5 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 7)
        + 0.25 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 12)
    )
    return amp * env * tone


def bass_note(midi, duration, amp=0.16):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.minimum(t / 0.02, 1.0) * np.exp(-t * 2.2)
    return amp * env * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t))


def dum(duration=0.22, amp=0.18):
    n = int(SR * duration)
    t = np.arange(n) / SR
    sweep = 52 - 16 * np.minimum(t / 0.09, 1.0)
    env = np.exp(-t * 16)
    return amp * env * np.sin(2 * np.pi * np.cumsum(sweep) / SR)


def shaker(duration=0.05, amp=0.035, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = np.convolve(noise, np.ones(6) / 6, mode="same")
    env = np.exp(-t * 70) * np.minimum(t / 0.002, 1.0)
    return amp * env * noise


def build():
    rng = np.random.default_rng(7)
    total = int(SR * BAR * len(CHORDS) * 2)
    left = np.zeros(total)
    right = np.zeros(total)

    chord_len = 2 * BAR
    for index, (_name, root, notes) in enumerate(CHORDS):
        start = int(index * chord_len * SR)
        pad = pad_chord(notes, chord_len)
        end = min(total, start + len(pad))
        left[start:end] += pad[: end - start] * 0.95
        right[start:end] += np.roll(pad, 180)[: end - start] * 0.95

        # bass on beats 1 and 3 of each bar
        for bar in range(2):
            for beat in (0, 2):
                t0 = start + int((bar * BAR + beat * BEAT) * SR)
                note = bass_note(root - 12, BEAT * 1.6)
                e = min(total, t0 + len(note))
                left[t0:e] += note[: e - t0]
                right[t0:e] += note[: e - t0]

        # plucked arpeggio: 16 eighth-notes over the two bars
        pattern = [1, 2, 3, 2, 1, 3, 2, 0, 1, 2, 3, 2, 0, 1, 2, 3]
        for step in range(16):
            if step in (7, 13) and index % 2 == 0:
                continue
            midi = notes[pattern[step]] + 12
            t0 = start + int(step * BEAT / 2 * SR)
            note = pluck(midi, 1.1, amp=0.13 if step % 4 else 0.16)
            pan = 0.5 + 0.28 * (1 if step % 2 == 0 else -1)
            e = min(total, t0 + len(note))
            left[t0:e] += note[: e - t0] * (1 - pan)
            right[t0:e] += note[: e - t0] * pan

        # percussion: soft dum on 1 and 3, shaker on each eighth
        for bar in range(2):
            for beat in (0, 2):
                t0 = start + int((bar * BAR + beat * BEAT) * SR)
                hit = dum()
                e = min(total, t0 + len(hit))
                left[t0:e] += hit[: e - t0] * 0.8
                right[t0:e] += hit[: e - t0] * 0.8
            for step in range(8):
                t0 = start + int((bar * BAR + step * BEAT / 2) * SR)
                hit = shaker(amp=0.05 if step % 2 else 0.03, rng=rng)
                e = min(total, t0 + len(hit))
                left[t0:e] += hit[: e - t0]
                right[t0:e] += hit[: e - t0]

    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    stereo = stereo / peak * 0.7
    fade_in = int(0.5 * SR)
    fade_out = int(1.2 * SR)
    env = np.ones(total)
    env[:fade_in] = np.linspace(0, 1, fade_in)
    env[-fade_out:] = np.linspace(1, 0, fade_out)
    stereo *= env[:, None]
    return (np.clip(stereo, -1, 1) * 32767).astype(np.int16)


def write_wav(path, samples):
    with wave.open(path, "wb") as handle:
        handle.setnchannels(2)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        handle.writeframes(samples.tobytes())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default=os.path.join("assets", "music", "daily-arabic-bed.mp3"))
    args = parser.parse_args()
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    samples = build()
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = tmp.name
    write_wav(tmp_path, samples)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", tmp_path, "-codec:a", "libmp3lame", "-b:a", "160k", args.out],
        check=True,
    )
    os.unlink(tmp_path)
    print(f"music bed -> {args.out} ({len(samples) / SR:.1f}s)")


if __name__ == "__main__":
    main()
