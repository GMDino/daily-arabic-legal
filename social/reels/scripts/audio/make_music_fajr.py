"""Generate the original "Fajr Dawn" music bed for the allahu-akbar-greater reel.

No samples, no vocals, no third-party audio. 92 BPM cinematic dawn groove in
maqam Bayati on D: a low drone pad, a plucked oud arpeggio and melody, a soft
ney-style lead, a sub bass and hand percussion (doum, tak, claps, shaker,
finger cymbal). A cymbal shimmer and low boom land inside the first 0.55 s so
the track lifts before the first word.

Writes assets/music/fajr-dawn-bed.mp3 (needs ffmpeg for the mp3 encode).
"""

import argparse
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
BPM = 92
BEAT = 60.0 / BPM
BAR = 4 * BEAT

# Maqam Bayati on D: D Eb(quarter) F G A Bb C D -> approximated D Eb F G A Bb C
SCALE = {"D": 50, "Eb": 51, "F": 53, "G": 55, "A": 57, "Bb": 58, "C": 60}
ROOTS = [50, 50, 45, 50, 50, 53, 45, 50]  # D D A D D F A D (one bar each, 8-bar loop)
PAD_NOTES = {
    50: [50, 57, 62, 65],   # D A D F
    45: [45, 52, 57, 61],   # A E A C#
    53: [53, 60, 65, 69],   # F C F A
}
# 8-bar melody on Bayati (midi, start eighth, length in eighths)
MELODY = [
    (0, 62, 2), (2, 63, 1), (3, 65, 1), (4, 67, 2), (6, 65, 1), (7, 63, 1),      # D Eb F G F Eb
    (8, 62, 3), (11, 60, 1), (12, 62, 2), (14, 63, 1), (15, 65, 1),              # D C D Eb F
    (16, 69, 2), (18, 67, 1), (19, 65, 1), (20, 64, 2), (22, 62, 1), (23, 60, 1),  # A G F E D C
    (24, 62, 2), (26, 65, 1), (27, 67, 1), (28, 65, 1), (29, 63, 1), (30, 62, 2),  # D F G F Eb D
    (32, 62, 1), (33, 65, 1), (34, 67, 1), (35, 69, 2), (37, 67, 1), (38, 65, 1), (39, 63, 1),
    (40, 65, 2), (42, 67, 1), (43, 69, 1), (44, 70, 2), (46, 69, 1), (47, 67, 1),
    (48, 69, 2), (50, 67, 1), (51, 65, 1), (52, 64, 1), (53, 65, 1), (54, 63, 1), (55, 62, 1),
    (56, 60, 1), (57, 62, 1), (58, 63, 1), (59, 65, 1), (60, 67, 1), (61, 63, 1), (62, 62, 3),
]


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def envelope(n, attack, release):
    t = np.arange(n) / SR
    dur = n / SR
    return np.clip(t / max(attack, 1e-4), 0, 1) * np.clip((dur - t) / max(release, 1e-4), 0, 1)


def lowpass(sig, alpha):
    out = np.empty_like(sig)
    acc = 0.0
    for i in range(len(sig)):
        acc += alpha * (sig[i] - acc)
        out[i] = acc
    return out


def pad_chord(notes, duration, amp=0.075):
    n = int(SR * duration)
    t = np.arange(n) / SR
    env = envelope(n, 0.9, 1.0)
    vib = 1 + 0.002 * np.sin(2 * np.pi * 4.2 * t)
    out = np.zeros(n)
    for midi in notes:
        f = hz(midi)
        phase = 2 * np.pi * f * np.cumsum(vib) / SR
        out += np.sin(phase) + 0.42 * np.sin(2 * phase + 0.4) + 0.16 * np.sin(3 * phase + 1.0)
    return lowpass(out / len(notes) * amp * env, 0.1)


def oud_pluck(midi, duration, amp=0.2, bright=1.0):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.exp(-t * 5.0) * (1 - np.exp(-t * 380))
    tone = np.zeros(n)
    for k, w in ((1, 1.0), (2, 0.5 * bright), (3, 0.28 * bright), (4, 0.16 * bright), (5, 0.09 * bright)):
        tone += w * np.sin(2 * np.pi * f * k * t * (1 + 0.0006 * k)) * np.exp(-t * (0.9 * k))
    return amp * env * tone


def ney(midi, duration, amp=0.075, seed=1):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = envelope(n, 0.1, 0.16)
    vib = 1 + 0.01 * np.sin(2 * np.pi * 5.0 * t) * np.clip(t / 0.28, 0, 1)
    phase = 2 * np.pi * f * np.cumsum(vib) / SR
    body = np.sin(phase) + 0.22 * np.sin(2 * phase) + 0.08 * np.sin(3 * phase)
    breath = lowpass(np.random.default_rng(seed).standard_normal(n), 0.2) * 0.3
    return amp * env * (body + breath)


def doum(duration=0.28, amp=0.34):
    n = int(SR * duration)
    t = np.arange(n) / SR
    sweep = 92 - 46 * np.minimum(t / 0.07, 1.0)
    env = np.exp(-t * 14)
    return amp * env * np.sin(2 * np.pi * np.cumsum(sweep) / SR) + amp * 0.25 * np.exp(-t * 280) * np.sin(2 * np.pi * 180 * t)


def tak(duration=0.09, amp=0.22, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = np.convolve(rng.standard_normal(n), np.ones(3) / 3, mode="same")
    env = np.exp(-t * 60)
    return amp * env * (0.55 * noise + 0.7 * np.sin(2 * np.pi * (620 + 150 * np.exp(-t * 70)) * t) * np.exp(-t * 80))


def clap(duration=0.14, amp=0.18, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = np.convolve(rng.standard_normal(n), np.ones(9) / 9, mode="same")
    env = np.exp(-t * 26) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 38) * (t > 0.012)
    return amp * env * noise


def shaker(duration=0.05, amp=0.045, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = np.convolve(rng.standard_normal(n), np.ones(5) / 5, mode="same")
    return amp * np.exp(-t * 72) * np.minimum(t / 0.0015, 1.0) * noise


def sagat(duration=0.6, amp=0.12):
    n = int(SR * duration)
    t = np.arange(n) / SR
    env = np.exp(-t * 8) * np.minimum(t / 0.004, 1.0)
    out = np.zeros(n)
    for f, w in ((3300, 1.0), (4650, 0.8), (6050, 0.55), (7800, 0.35)):
        out += w * np.sin(2 * np.pi * f * t + f * 0.01)
    return amp * env * out / 2.2


def bell(midi, duration=1.4, amp=0.1):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.exp(-t * 2.6) * (1 - np.exp(-t * 300))
    return amp * env * (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 3))


def bass_note(midi, duration, amp=0.3):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.minimum(t / 0.012, 1.0) * np.exp(-t * 1.9)
    return amp * env * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t))


def riser(duration=0.5, amp=0.2, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = np.convolve(noise, np.ones(8) / 8, mode="same")
    sweep = np.sin(2 * np.pi * (60 + 180 * (t / duration) ** 2) * t)
    env = (t / duration) ** 2
    return amp * env * (0.5 * noise + 0.5 * sweep)


def add(buf_l, buf_r, start, mono, gain=1.0, pan=0.5):
    end = min(len(buf_l), start + len(mono))
    if end <= start:
        return
    seg = mono[: end - start] * gain
    buf_l[start:end] += seg * (1 - pan) * 1.6
    buf_r[start:end] += seg * pan * 1.6


def build():
    rng = np.random.default_rng(7)
    bars = 17
    total = int(SR * (bars * BAR + 2.6))
    left = np.zeros(total)
    right = np.zeros(total)
    step = BEAT / 2

    def at(bar, s):
        return int((bar * BAR + s * step) * SR)

    # --- lift inside the first half second: riser + cymbal shimmer + low boom + oud pickup
    add(left, right, 0, riser(0.45, amp=0.22, rng=rng), pan=0.5)
    add(left, right, 0, sagat(duration=0.8, amp=0.22), pan=0.62)
    add(left, right, int(SR * 0.05), oud_pluck(50, 0.9, amp=0.2), pan=0.4)
    add(left, right, int(SR * 0.2), oud_pluck(57, 0.8, amp=0.18), pan=0.6)
    add(left, right, int(SR * 0.3), doum(amp=0.5), pan=0.5)
    add(left, right, int(SR * 0.42), tak(amp=0.26, rng=rng), pan=0.5)

    for bar in range(bars):
        root = ROOTS[bar % len(ROOTS)]
        notes = PAD_NOTES.get(root, PAD_NOTES[50])
        is_melody = 4 <= bar < 12
        is_outro = bar >= 15

        # pad bed (bar long, overlapping a touch)
        pad = pad_chord(notes, BAR * 1.05, amp=0.07 if not is_melody else 0.085)
        add(left, right, int(bar * BAR * SR), pad, pan=0.3)
        add(left, right, int(bar * BAR * SR), np.roll(pad, int(0.018 * SR)), pan=0.7)

        # bass: root on 1, fifth-ish pickup on 3.5
        add(left, right, at(bar, 0), bass_note(root - 12, BEAT * 1.6, amp=0.3), pan=0.5)
        add(left, right, at(bar, 4), bass_note(root - 12, BEAT * 1.2, amp=0.24), pan=0.5)
        if is_melody:
            add(left, right, at(bar, 7), bass_note(root - 5, BEAT * 0.7, amp=0.2), pan=0.5)

        # percussion: soft maqsum over 8 eighths (doum, tak, soft tak, doum, tak)
        for s in range(8):
            t0 = at(bar, s)
            g = 0.6 if is_outro else 1.0
            if s in (0, 4):
                add(left, right, t0, doum(amp=0.3 * g), pan=0.5)
            elif s in (1, 3, 6):
                add(left, right, t0, tak(rng=rng, amp=0.17 * g), pan=0.62 if s % 2 else 0.4)
            elif s == 7:
                add(left, right, t0, tak(rng=rng, amp=0.1 * g), pan=0.45)
            add(left, right, t0, shaker(rng=rng, amp=0.05 if s % 2 else 0.03), pan=0.66 if s % 2 else 0.34)
        if is_melody:
            for s in (2, 6):
                add(left, right, at(bar, s), clap(rng=rng, amp=0.13), pan=0.5)

        # oud arpeggio in the intro / outro bars (and softly under the melody)
        if bar < 4 or bar >= 12:
            arp = [0, 2, 1, 3, 2, 1, 3, 2]
            for s, idx in enumerate(arp):
                if is_outro and s > 5:
                    continue
                midi = notes[idx] + 12
                add(left, right, at(bar, s), oud_pluck(midi, 0.9, amp=0.1, bright=0.85), pan=0.35 + 0.3 * (s % 2))

        # cymbal sparkle every two bars
        if bar % 2 == 0 and bar > 0:
            add(left, right, at(bar, 0), sagat(duration=0.6, amp=0.1), pan=0.68)
        if bar in (3, 7, 11, 14):
            for k in range(3):
                add(left, right, at(bar, 6) + int(k * step * 0.33 * SR), tak(rng=rng, amp=0.12 + 0.03 * k), pan=0.55)

        # melody across bars 4..11 (two 4-bar phrases) and the outro bars 12..15 (one more)
        if is_melody or 12 <= bar <= 14:
            phrase = (bar - (4 if is_melody else 12)) % 4
            for step_in, midi, length in MELODY:
                if step_in // 8 == phrase:
                    add(left, right, at(bar, step_in % 8), oud_pluck(midi, max(0.7, length * step * 1.7), amp=0.2), pan=0.42)
                    add(left, right, at(bar, step_in % 8), ney(midi, max(0.4, length * step * 1.0), amp=0.055, seed=int(midi)), pan=0.62)

    # glittering bells on the final bar
    for k, midi in enumerate((74, 69, 65, 62)):
        add(left, right, at(bars - 2, 4) + int(k * step * SR), bell(midi, 1.8, amp=0.08), pan=0.4 + 0.07 * k)

    stereo = np.stack([left, right], axis=1)
    stereo = np.tanh(stereo * 1.1)
    stereo = stereo / np.max(np.abs(stereo)) * 0.82
    stereo[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))[:, None]
    fade_out = int(2.0 * SR)
    stereo[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None]
    return (np.clip(stereo, -1, 1) * 32767).astype(np.int16)


def write_wav(path, samples):
    with wave.open(path, "wb") as handle:
        handle.setnchannels(2)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        handle.writeframes(samples.tobytes())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default=os.path.join("assets", "music", "fajr-dawn-bed.mp3"))
    args = parser.parse_args()
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    samples = build()
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = tmp.name
    write_wav(tmp_path, samples)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", tmp_path, "-codec:a", "libmp3lame", "-b:a", "192k", args.out],
        check=True,
    )
    os.unlink(tmp_path)
    print(f"fajr bed -> {args.out} ({len(samples) / SR:.1f}s)")


if __name__ == "__main__":
    main()
