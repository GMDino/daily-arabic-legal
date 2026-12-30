"""Extra sound design for Reel D: impact, riser, ding, alarm, womp, shimmer.

All synthesized from scratch (numpy + scipy), no samples. Writes WAV files into
assets/sfx (48 kHz, 16-bit, mono).
"""

import argparse
import os
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000


def write_wav(path, samples):
    samples = np.clip(samples, -1, 1)
    data = (samples * 32767).astype(np.int16)
    with wave.open(path, "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        handle.writeframes(data.tobytes())


def _reverb(sig, seconds=0.9, decay=4.5, seed=3, mix=0.35):
    rng = np.random.default_rng(seed)
    n = int(SR * seconds)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t * decay)
    ir[: int(0.008 * SR)] *= 0.2
    wet = fftconvolve(sig, ir, mode="full")[: len(sig) + n]
    out = np.zeros(len(wet))
    out[: len(sig)] += sig * (1 - mix * 0.5)
    out += wet / (np.max(np.abs(wet)) + 1e-9) * np.max(np.abs(sig)) * mix
    return out


def impact():
    dur = 1.9
    n = int(SR * dur)
    t = np.arange(n) / SR
    sweep = 58 * np.exp(-t * 3.2) + 31
    sub = np.sin(2 * np.pi * np.cumsum(sweep) / SR) * np.exp(-t * 2.7) * np.minimum(t / 0.004, 1.0)
    rng = np.random.default_rng(2)
    noise = rng.standard_normal(n)
    sos = butter(2, 420, "low", fs=SR, output="sos")
    noise = sosfilt(sos, noise) * np.exp(-t * 9) * 0.8
    click = np.sin(2 * np.pi * 1400 * t) * np.exp(-t * 160) * 0.25
    sig = sub * 0.95 + noise * 0.45 + click
    sig = _reverb(sig, 1.1, 4.0, seed=4, mix=0.28)
    return sig / np.max(np.abs(sig)) * 0.92


def riser():
    dur = 1.25
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = t / dur
    rng = np.random.default_rng(6)
    noise = rng.standard_normal(n)
    # open the filter as it rises: blend dark and bright noise
    sos_lo = butter(2, 900, "low", fs=SR, output="sos")
    sos_hi = butter(2, 5200, "high", fs=SR, output="sos")
    lo = sosfilt(sos_lo, noise)
    hi = sosfilt(sos_hi, noise)
    noise = lo * (1 - x) + hi * x
    pitch = 140 * (2 ** (x * 2.6))
    tone = np.sin(2 * np.pi * np.cumsum(pitch) / SR) * 0.35
    trem = 1 + 0.35 * np.sin(2 * np.pi * (4 + 14 * x) * t)
    env = x ** 2.4
    sig = (noise * 0.8 + tone) * env * trem
    sig[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))
    sig[-int(0.012 * SR):] *= np.linspace(1, 0, int(0.012 * SR))
    return sig / np.max(np.abs(sig)) * 0.85


def ding():
    dur = 1.5
    n = int(SR * dur)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for freq, at, amp, decay in ((1318.5, 0.0, 0.55, 5.5), (1760.0, 0.11, 0.5, 5.0), (2637.0, 0.11, 0.15, 8.0)):
        tt = np.clip(t - at, 0, None)
        on = (t >= at).astype(float)
        out += on * amp * np.sin(2 * np.pi * freq * tt) * np.exp(-tt * decay) * (1 - np.exp(-tt * 700))
    out = _reverb(out, 0.8, 6.0, seed=8, mix=0.22)
    return out / np.max(np.abs(out)) * 0.8


def alarm():
    # a phone alarm: four quick rising two-note rings, then a breath
    dur = 1.9
    n = int(SR * dur)
    out = np.zeros(n)
    for ring in range(4):
        for j, freq in enumerate((880, 1174.7)):
            at = 0.08 + ring * 0.44 + j * 0.105
            dur_b = 0.1
            nb = int(SR * dur_b)
            tb = np.arange(nb) / SR
            env = np.minimum(tb / 0.004, 1.0) * np.minimum((dur_b - tb) / 0.012, 1.0)
            tone = np.sin(2 * np.pi * freq * tb) + 0.25 * np.sin(2 * np.pi * 2 * freq * tb)
            tone *= 0.75 + 0.25 * np.sin(2 * np.pi * 38 * tb)
            s = int(SR * at)
            out[s : s + nb] += amp_fix(tone * env * 0.5)
    return out / np.max(np.abs(out)) * 0.72


def amp_fix(x):
    return x


def womp():
    # sad trombone-ish two-note drop, soft and low
    dur = 1.25
    n = int(SR * dur)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for freq, at, length, bend in ((196.0, 0.0, 0.46, 0.98), (164.8, 0.42, 0.72, 0.86)):
        nb = int(SR * length)
        tb = np.arange(nb) / SR
        x = tb / length
        f = freq * (1 - (1 - bend) * x ** 1.6) * (1 + 0.008 * np.sin(2 * np.pi * 5.5 * tb))
        phase = 2 * np.pi * np.cumsum(f) / SR
        tone = np.zeros(nb)
        for k in range(1, 13):
            tone += np.sin(k * phase) / k * (0.6 ** (k - 1))
        sos = butter(2, 900, "low", fs=SR, output="sos")
        tone = sosfilt(sos, tone)
        env = np.minimum(tb / 0.03, 1.0) * np.exp(-tb * 2.2)
        s = int(SR * at)
        out[s : s + nb] += tone * env * 0.25
    out = _reverb(out, 0.6, 6.0, seed=12, mix=0.18)
    return out / np.max(np.abs(out)) * 0.8


def shimmer():
    dur = 1.7
    n = int(SR * dur)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k, freq in enumerate((1046.5, 1318.5, 1568.0, 1975.5, 2637.0)):
        at = k * 0.055
        tt = np.clip(t - at, 0, None)
        on = (t >= at).astype(float)
        out += on * (0.28 - k * 0.03) * np.sin(2 * np.pi * freq * tt) * np.exp(-tt * (3.2 + k * 0.5)) * (1 - np.exp(-tt * 800))
    out = _reverb(out, 1.0, 4.5, seed=14, mix=0.3)
    return out / np.max(np.abs(out)) * 0.7


SOUNDS = {
    "impact": impact,
    "riser": riser,
    "ding": ding,
    "alarm": alarm,
    "womp": womp,
    "shimmer": shimmer,
}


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
