"""Generate the original "Blue Hour Build" music bed for the Adal pitch video.

No samples, no third-party audio. 112 BPM warm electronic groove in D minor
(Dm9, Bbmaj7, Fmaj7, C6): soft kick, snap, shaker, warm sub bass, muted pluck
arpeggio, electric-piano melody and a low pad. A pluck pickup and a sub drop
land inside the first 0.5 s so the track lifts before the voice starts.

Writes assets/music/adal-pitch-bed.mp3 (needs ffmpeg for the mp3 encode).
"""

import argparse
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
BPM = 112
BEAT = 60.0 / BPM
BAR = 4 * BEAT
STEPS = 8  # eighth notes per bar
BARS = 52

# D minor colour: D E F G A Bb C
CHORDS = [
    ("Dm9", 38, [50, 57, 60, 64, 65]),
    ("Bbmaj7", 34, [46, 53, 58, 62]),
    ("Fmaj7", 29, [41, 53, 57, 60, 64]),
    ("C6", 36, [48, 55, 60, 64, 67]),
]

# 4-bar melody motif (step index in eighths, midi note, length in eighths)
MOTIF = [
    (0, 74, 1), (2, 69, 1), (3, 72, 1), (5, 74, 2), (7, 72, 1),
    (8, 70, 1), (10, 74, 1), (11, 72, 1), (13, 69, 2), (15, 67, 1),
    (16, 69, 1), (18, 72, 1), (19, 77, 2), (21, 74, 1), (22, 72, 1),
    (24, 74, 1), (26, 72, 1), (27, 67, 1), (29, 64, 2), (31, 67, 1),
]


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def lowpass(sig, alpha):
    out = np.empty_like(sig)
    acc = 0.0
    for i in range(len(sig)):
        acc += alpha * (sig[i] - acc)
        out[i] = acc
    return out


def envelope(n, attack, release):
    t = np.arange(n) / SR
    dur = n / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    r = np.clip((dur - t) / max(release, 1e-4), 0, 1)
    return a * r


def pad_chord(notes, duration, amp=0.07):
    n = int(SR * duration)
    t = np.arange(n) / SR
    env = envelope(n, 0.5, 0.6)
    out = np.zeros(n)
    for midi in notes:
        f = hz(midi)
        det = 1 + 0.002 * np.sin(2 * np.pi * 0.31 * t + midi)
        phase = 2 * np.pi * f * np.cumsum(det) / SR
        out += np.sin(phase) + 0.35 * np.sin(2 * phase + 0.3) + 0.12 * np.sin(3 * phase + 0.9)
    out = out / len(notes) * amp * env
    return lowpass(out, 0.08)


def pluck(midi, duration, amp=0.18, bright=1.0):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.exp(-t * 6.5) * (1 - np.exp(-t * 380))
    tone = np.zeros(n)
    for k, w in ((1, 1.0), (2, 0.45 * bright), (3, 0.22 * bright), (4, 0.1 * bright)):
        tone += w * np.sin(2 * np.pi * f * k * t * (1 + 0.0006 * k)) * np.exp(-t * (0.9 * k))
    return amp * env * tone


def keys(midi, duration, amp=0.16):
    """Warm electric piano: fundamental, soft bell partial and a slow tremolo."""
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.exp(-t * 2.4) * (1 - np.exp(-t * 220))
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.2 * t)
    tone = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 4) + 0.08 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 9)
    return amp * env * trem * tone


def bell(midi, duration, amp=0.08):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.exp(-t * 5.5) * np.minimum(t / 0.002, 1.0)
    out = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 12)
    return amp * env * out


def kick(duration=0.26, amp=0.42):
    n = int(SR * duration)
    t = np.arange(n) / SR
    sweep = 132 - 86 * np.minimum(t / 0.055, 1.0)
    env = np.exp(-t * 15)
    click = np.exp(-t * 420) * 0.4 * np.sin(2 * np.pi * 900 * t)
    return amp * env * np.sin(2 * np.pi * np.cumsum(sweep) / SR) + amp * 0.25 * click


def snap(duration=0.13, amp=0.2, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = np.convolve(rng.standard_normal(n), np.ones(7) / 7, mode="same")
    env = np.exp(-t * 34) + 0.5 * np.exp(-np.maximum(t - 0.01, 0) * 55) * (t > 0.01)
    tone = np.sin(2 * np.pi * 1850 * t) * np.exp(-t * 70)
    return amp * (0.8 * env * noise + 0.35 * tone)


def hat(duration=0.045, amp=0.06, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = noise - lowpass(noise, 0.25)
    return amp * np.exp(-t * 95) * np.minimum(t / 0.001, 1.0) * noise


def shaker(duration=0.06, amp=0.045, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = noise - lowpass(noise, 0.4)
    return amp * np.exp(-t * 55) * np.minimum(t / 0.0015, 1.0) * noise


def sub_drop(duration=0.5, amp=0.3):
    n = int(SR * duration)
    t = np.arange(n) / SR
    sweep = 98 - 62 * np.minimum(t / 0.18, 1.0)
    env = np.exp(-t * 5.5) * np.minimum(t / 0.004, 1.0)
    return amp * env * np.sin(2 * np.pi * np.cumsum(sweep) / SR)


def bass_note(midi, duration, amp=0.3):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.minimum(t / 0.012, 1.0) * np.exp(-t * 2.4)
    return amp * env * (np.sin(2 * np.pi * f * t) + 0.34 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3 * f * t))


def add(buf_l, buf_r, start, mono, gain=1.0, pan=0.5):
    end = min(len(buf_l), start + len(mono))
    if end <= start:
        return
    seg = mono[: end - start] * gain
    buf_l[start:end] += seg * (1 - pan) * 1.6
    buf_r[start:end] += seg * pan * 1.6


def build():
    rng = np.random.default_rng(112)
    total = int(SR * (BARS * BAR + 2.6))
    left = np.zeros(total)
    right = np.zeros(total)
    step = BEAT / 2

    def at(bar, s):
        return int((bar * BAR + s * step) * SR)

    # --- pickup inside the first 0.5 s: sub drop, pluck motif, hat and snap ---
    add(left, right, int(SR * 0.02), sub_drop(duration=0.55, amp=0.3), pan=0.5)
    add(left, right, int(SR * 0.03), pluck(74, 0.5, amp=0.2), pan=0.4)
    add(left, right, int(SR * 0.16), pluck(69, 0.5, amp=0.18), pan=0.6)
    add(left, right, int(SR * 0.28), pluck(77, 0.6, amp=0.2), pan=0.45)
    add(left, right, int(SR * 0.36), hat(amp=0.11, rng=rng), pan=0.6)
    add(left, right, int(SR * 0.34), snap(amp=0.2, rng=rng), pan=0.5)

    for bar in range(BARS):
        _, root, notes = CHORDS[bar % len(CHORDS)]
        breakdown = 32 <= bar <= 35
        lift = 40 <= bar <= 47
        outro = bar >= 48
        groove = 0.82 if breakdown else 1.0

        for s in range(STEPS):
            t0 = at(bar, s)
            # kick: 1 and 3 (with a ghost on 6 every other bar)
            if not breakdown and s in (0, 4):
                add(left, right, t0, kick(amp=0.42 * groove), pan=0.5)
            if not breakdown and s == 6 and bar % 2 == 1:
                add(left, right, t0, kick(amp=0.22), pan=0.5)
            if s in (2, 6) and not breakdown and not outro:
                add(left, right, t0, snap(amp=0.17, rng=rng), pan=0.56)
            add(left, right, t0, hat(amp=0.07 if s % 2 == 0 else 0.04, rng=rng), pan=0.62 if s % 2 else 0.38)
            if s % 2 == 1:
                add(left, right, t0, shaker(amp=0.05, rng=rng), pan=0.66)
            # bass: root dotted on 1, fifth octave pickup on 3.5, follow the chord
            if s == 0:
                add(left, right, t0, bass_note(root - 12, BEAT * 1.8, amp=0.32 * groove), pan=0.5)
            if s == 4:
                add(left, right, t0, bass_note(root - 12, BEAT * 1.2, amp=0.26 * groove), pan=0.5)
            if s == 7 and bar % 2 == 1:
                add(left, right, t0, bass_note(root - 5, BEAT * 0.5, amp=0.2), pan=0.5)

        # pad
        pad = pad_chord(notes, BAR * 1.04)
        pg = 1.15 if breakdown else 0.85
        add(left, right, int(bar * BAR * SR), pad, gain=pg, pan=0.3)
        add(left, right, int(bar * BAR * SR), np.roll(pad, int(0.014 * SR)), gain=pg, pan=0.7)

        # pluck arpeggio over the chord (8ths, skips in the breakdown)
        arp = [notes[0] + 12, notes[2] + 12, notes[3] + 12, notes[1] + 12]
        for s, idx in ((0, 0), (1, 2), (2, 1), (3, 3), (5, 2), (6, 1), (7, 3)):
            if breakdown and s in (1, 3, 6):
                continue
            if outro and s > 3:
                continue
            midi = arp[idx % len(arp)]
            add(left, right, at(bar, s), pluck(midi, 0.5, amp=0.075 if not breakdown else 0.09, bright=0.7), pan=0.34 + 0.3 * (s % 2))

        # melody: starts at bar 2, returns after the breakdown, up an octave in the lift
        if (2 <= bar <= 31) or (36 <= bar <= 49):
            phrase = bar % 4
            octave = 12 if (lift or outro) else 0
            for step_in, midi, length in MOTIF:
                if step_in // 8 == phrase:
                    s = step_in % 8
                    add(left, right, at(bar, s), keys(midi + octave, max(0.55, length * step * 1.8), amp=0.15), pan=0.42)
                    add(left, right, at(bar, s), bell(midi + octave + 12, 0.5, amp=0.035), pan=0.62)

        # lift sparkle: bell on the off-beat
        if lift or outro:
            add(left, right, at(bar, 2), bell(notes[-1] + 24, 0.5, amp=0.05), pan=0.66)
            add(left, right, at(bar, 6), bell(notes[2] + 24, 0.5, amp=0.04), pan=0.36)

    # turnaround fills every 8 bars
    for b in (7, 15, 23, 39, 47):
        for k in range(4):
            add(left, right, at(b, 6) + int(k * step * 0.25 * SR), hat(amp=0.07 + 0.02 * k, rng=rng), pan=0.5 + 0.1 * (k % 2))
        add(left, right, at(b, 7), snap(amp=0.2, rng=rng), pan=0.52)

    stereo = np.stack([left, right], axis=1)
    stereo = np.tanh(stereo * 1.1)
    peak = np.max(np.abs(stereo))
    stereo = stereo / peak * 0.82
    stereo[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))[:, None]
    fade_out = int(2.2 * SR)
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
    parser.add_argument("--out", default=os.path.join("assets", "music", "adal-pitch-bed.mp3"))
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
    print(f"adal bed -> {args.out} ({len(samples) / SR:.1f}s)")


if __name__ == "__main__":
    main()
