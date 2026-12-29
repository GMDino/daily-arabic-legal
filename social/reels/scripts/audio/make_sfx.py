"""Generate the in-house SFX kit: tick, pop, chime, whoosh (no external assets)."""

import argparse
import os
import wave

import numpy as np

SR = 44100


def write_wav(path, samples, channels=1):
    samples = np.clip(samples, -1, 1)
    data = (samples * 32767).astype(np.int16)
    with wave.open(path, "wb") as handle:
        handle.setnchannels(channels)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        handle.writeframes(data.tobytes())


def tick():
    n = int(SR * 0.07)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 95)
    noise = np.random.default_rng(1).standard_normal(n) * np.exp(-t * 140) * 0.35
    return 0.5 * (tone + noise)


def pop():
    n = int(SR * 0.14)
    t = np.arange(n) / SR
    freq = 300 + 700 * np.minimum(t / 0.07, 1.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 26) * np.minimum(t / 0.004, 1.0)
    return 0.55 * env * np.sin(phase)


def chime():
    n = int(SR * 1.1)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for freq, amp, decay in ((1318.5, 0.42, 4.2), (1975.5, 0.28, 5.0), (2637.0, 0.18, 6.5)):
        out += amp * np.sin(2 * np.pi * freq * t) * np.exp(-t * decay)
    out += 0.15 * np.sin(2 * np.pi * 659.25 * t) * np.exp(-t * 3.0)
    return 0.6 * out * np.minimum(t / 0.003, 1.0)


def whoosh():
    n = int(SR * 0.42)
    t = np.arange(n) / SR
    rng = np.random.default_rng(3)
    noise = rng.standard_normal(n)
    # moving-average low-pass, low-passed more at the edges (psh-shhh sweep feel)
    window = np.hanning(61)
    window = window / window.sum()
    smooth = np.convolve(noise, window, mode="same")
    env = np.sin(np.pi * t / (n / SR)) ** 2.2
    sweep = np.sin(2 * np.pi * np.cumsum(180 + 520 * (t / (n / SR))) / SR) * 0.12
    return 0.7 * env * (smooth * 2.4 + sweep)


SOUNDS = {"tick": tick, "pop": pop, "chime": chime, "whoosh": whoosh}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default=os.path.join("assets", "sfx"))
    args = parser.parse_args()
    os.makedirs(args.out, exist_ok=True)
    for name, fn in SOUNDS.items():
        path = os.path.join(args.out, f"{name}.wav")
        write_wav(path, fn())
        print(f"sfx -> {path}")


if __name__ == "__main__":
    main()
