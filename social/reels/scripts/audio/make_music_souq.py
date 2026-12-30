"""Generate the original souq-walk music bed for the bikam-souq-3d reel.

No samples, no third-party audio. 104 BPM Egyptian souq groove in maqam Hijaz
on D: darbuka doum/tak, hand claps, shaker, finger-cymbal shimmer, a plucked
oud-like lead, a warm ney-style drone pad and a sine bass. A short pickup and
cymbal swell land inside the first 0.5 s so the track lifts before the voice.

Writes assets/music/souq-walk-bed.mp3 (needs ffmpeg for the mp3 encode).
"""

import argparse
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
BPM = 104
BEAT = 60.0 / BPM
BAR = 4 * BEAT
STEPS = 8  # eighth notes per bar

# Hijaz on D: D Eb F# G A Bb C
SCALE = [50, 51, 54, 55, 57, 58, 60, 62, 63, 66, 67, 69, 70, 72]
ROOT = 50

# 2 bars per chord: Dm (Hijaz), Bb, Gm, A
CHORDS = [
    ("D", 50, [50, 57, 62, 66]),
    ("Bb", 46, [46, 53, 58, 62]),
    ("Gm", 43, [55, 58, 62, 67]),
    ("A", 45, [57, 61, 64, 69]),
]

# A 4-bar melody motif (step index in eighths, midi note, length in eighths)
MOTIF_A = [
    (0, 69, 1), (1, 70, 1), (2, 69, 1), (3, 66, 2), (5, 62, 1), (6, 66, 1), (7, 69, 1),
    (8, 70, 1), (9, 69, 1), (10, 66, 1), (11, 63, 2), (13, 62, 1), (14, 63, 1), (15, 66, 1),
    (16, 67, 1), (17, 66, 1), (18, 63, 1), (19, 62, 2), (21, 58, 1), (22, 62, 1), (23, 66, 1),
    (24, 69, 1), (25, 70, 1), (26, 73, 2), (28, 70, 1), (29, 69, 1), (30, 66, 1), (31, 63, 1),
]


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def envelope(n, attack, release):
    t = np.arange(n) / SR
    dur = n / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    r = np.clip((dur - t) / max(release, 1e-4), 0, 1)
    return a * r


def lowpass(sig, alpha):
    out = np.empty_like(sig)
    acc = 0.0
    for i in range(len(sig)):
        acc += alpha * (sig[i] - acc)
        out[i] = acc
    return out


def pad_chord(notes, duration, amp=0.085):
    n = int(SR * duration)
    t = np.arange(n) / SR
    env = envelope(n, 0.7, 0.8)
    vib = 1 + 0.0025 * np.sin(2 * np.pi * 4.6 * t)
    out = np.zeros(n)
    for midi in notes:
        f = hz(midi)
        phase = 2 * np.pi * f * np.cumsum(vib) / SR
        out += np.sin(phase)
        out += 0.45 * np.sin(2 * phase + 0.4)
        out += 0.18 * np.sin(3 * phase + 1.1)
    out = out / len(notes) * amp * env
    return lowpass(out, 0.12)


def ud_pluck(midi, duration, amp=0.2, bright=1.0):
    """Additive plucked string: doubled detuned partials with fast decay."""
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.exp(-t * 5.4) * (1 - np.exp(-t * 420))
    tone = np.zeros(n)
    for k, w in ((1, 1.0), (2, 0.52 * bright), (3, 0.3 * bright), (4, 0.18 * bright), (5, 0.1 * bright)):
        tone += w * np.sin(2 * np.pi * f * k * t * (1 + 0.0007 * k)) * np.exp(-t * (0.8 * k))
    return amp * env * tone


def ney(midi, duration, amp=0.09):
    """Breathy reed flute body: soft sine with slow vibrato and a breathy noise edge."""
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = envelope(n, 0.09, 0.14)
    vib = 1 + 0.012 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.25, 0, 1)
    phase = 2 * np.pi * f * np.cumsum(vib) / SR
    body = np.sin(phase) + 0.25 * np.sin(2 * phase) + 0.1 * np.sin(3 * phase)
    breath = np.random.default_rng(int(midi) + int(duration * 100)).standard_normal(n)
    breath = lowpass(breath, 0.22) * 0.35
    return amp * env * (body + breath)


def doum(duration=0.26, amp=0.34):
    n = int(SR * duration)
    t = np.arange(n) / SR
    sweep = 96 - 48 * np.minimum(t / 0.07, 1.0)
    env = np.exp(-t * 15)
    click = np.exp(-t * 300) * 0.3 * np.sin(2 * np.pi * 190 * t)
    return amp * env * np.sin(2 * np.pi * np.cumsum(sweep) / SR) + amp * 0.3 * click


def tak(duration=0.09, amp=0.24, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = np.convolve(noise, np.ones(3) / 3, mode="same")
    env = np.exp(-t * 62)
    tone = np.sin(2 * np.pi * (620 + 160 * np.exp(-t * 70)) * t) * np.exp(-t * 80)
    return amp * env * (0.55 * noise + 0.7 * tone)


def ka(duration=0.05, amp=0.16, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = np.convolve(noise, np.ones(2) / 2, mode="same")
    return amp * np.exp(-t * 95) * noise


def clap(duration=0.14, amp=0.2, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = np.convolve(noise, np.ones(9) / 9, mode="same")
    env = np.exp(-t * 28) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 40) * (t > 0.012)
    return amp * env * noise


def shaker(duration=0.05, amp=0.05, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = np.convolve(noise, np.ones(5) / 5, mode="same")
    env = np.exp(-t * 74) * np.minimum(t / 0.0015, 1.0)
    return amp * env * noise


def sagat(duration=0.5, amp=0.13):
    """Finger cymbal shimmer."""
    n = int(SR * duration)
    t = np.arange(n) / SR
    env = np.exp(-t * 9) * np.minimum(t / 0.004, 1.0)
    out = np.zeros(n)
    for f, w in ((3410, 1.0), (4730, 0.8), (6120, 0.55), (7900, 0.35)):
        out += w * np.sin(2 * np.pi * f * t + f * 0.01)
    return amp * env * out / 2.2


def bass_note(midi, duration, amp=0.28):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.minimum(t / 0.012, 1.0) * np.exp(-t * 2.0)
    return amp * env * (np.sin(2 * np.pi * f * t) + 0.32 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3 * f * t))


def add(buf_l, buf_r, start, mono, gain=1.0, pan=0.5):
    end = min(len(buf_l), start + len(mono))
    if end <= start:
        return
    seg = mono[: end - start] * gain
    buf_l[start:end] += seg * (1 - pan) * 1.6
    buf_r[start:end] += seg * pan * 1.6


def build():
    rng = np.random.default_rng(42)
    bars = 18
    total = int(SR * (bars * BAR + 2.2))
    left = np.zeros(total)
    right = np.zeros(total)
    step = BEAT / 2

    def at(bar, s):
        return int((bar * BAR + s * step) * SR)

    # --- Intro pickup in the first 0.5 s: ka-ka-DUM pickup + cymbal swell ---
    add(left, right, 0, ka(rng=rng, amp=0.2), pan=0.42)
    add(left, right, int(SR * 0.14), ka(rng=rng, amp=0.22), pan=0.58)
    add(left, right, int(SR * 0.26), tak(amp=0.26, rng=rng), pan=0.5)
    add(left, right, int(SR * 0.36), doum(amp=0.42), pan=0.5)
    add(left, right, 0, sagat(duration=0.7, amp=0.2), pan=0.62)
    add(left, right, int(SR * 0.2), ud_pluck(69, 0.7, amp=0.22), pan=0.4)
    add(left, right, int(SR * 0.34), ud_pluck(74, 0.7, amp=0.2), pan=0.6)

    # --- Groove bars ---
    # Maqsum-inspired darbuka pattern over 8 eighth-notes: D T - T D - T -
    dum_steps = {0, 4}
    tak_steps = {1, 3, 6}
    ka_steps = {2, 5, 7}
    clap_steps = {2, 6}

    for bar in range(bars):
        chord_name, root, notes = CHORDS[bar % len(CHORDS)]
        # energy curve: intro bar 0 full, bars 1-7 groove, 8-11 melody, 12-13 lift/break, 14-17 full
        is_break = bar in (12, 13)
        is_build = bar in (11, 12)
        groove_gain = 0.55 if is_break else 1.0

        for s in range(STEPS):
            t0 = at(bar, s)
            if s in dum_steps:
                add(left, right, t0, doum(amp=0.34 * groove_gain), pan=0.5)
                add(left, right, t0, bass_note(root - 12, BEAT * 0.9, amp=0.3 * groove_gain), pan=0.5)
            if s in tak_steps and not is_break:
                add(left, right, t0, tak(rng=rng, amp=0.2 * groove_gain), pan=0.62 if s % 2 else 0.38)
            if s in ka_steps:
                add(left, right, t0, ka(rng=rng, amp=0.12 * groove_gain), pan=0.45)
            if s in clap_steps and not is_break:
                add(left, right, t0, clap(rng=rng, amp=0.17), pan=0.5)
            add(left, right, t0, shaker(rng=rng, amp=0.055 if s % 2 else 0.035), pan=0.66 if s % 2 else 0.34)

        # two-step pickup into each 4-bar phrase
        if bar % 4 == 3:
            for k in range(4):
                add(left, right, at(bar, 6) + int(k * step * 0.25 * SR), tak(rng=rng, amp=0.12 + 0.03 * k), pan=0.55)

        # pad + bass sustain per bar
        pad = pad_chord(notes, BAR * 1.04)
        add(left, right, int(bar * BAR * SR), pad, gain=0.8 if not is_break else 1.25, pan=0.3)
        add(left, right, int(bar * BAR * SR), np.roll(pad, int(0.015 * SR)), gain=0.8 if not is_break else 1.25, pan=0.7)

        # bass extra root on beat 3.5 in the lift bars
        if is_build:
            add(left, right, int((bar * BAR + 2.5 * BEAT) * SR), bass_note(root - 5, BEAT * 0.8, amp=0.24), pan=0.5)

        # oud arpeggio for the groove (bars 1..10, 14..17)
        if 1 <= bar <= 10 or bar >= 14:
            for s, idx in ((0, 0), (2, 2), (3, 1), (5, 3), (6, 2), (7, 1)):
                midi = notes[idx] + 12
                add(left, right, at(bar, s), ud_pluck(midi, 0.85, amp=0.09, bright=0.8), pan=0.35 + 0.3 * (s % 2))

        # melody: 4-bar motif loops over bars 0..15, into the 17 bar cutoff
        if bar < 16:
            phrase = bar % 4
            for step_in, midi, length in MOTIF_A:
                if step_in // 8 == phrase:
                    s = step_in % 8
                    add(left, right, at(bar, s), ud_pluck(midi, max(0.6, length * step * 1.6), amp=0.17), pan=0.42)
                    if not is_break:
                        add(left, right, at(bar, s), ney(midi - 12, max(0.35, length * step * 0.95), amp=0.055), pan=0.6)

    # --- Turnaround accents ---
    for b in (3, 7, 11, 15):
        add(left, right, at(b, 7), sagat(duration=0.6, amp=0.16), pan=0.68)
    # finale fill at the end of the last full bar
    for k in range(4):
        add(left, right, at(bars - 1, 4) + int(k * step * 0.5 * SR), tak(rng=rng, amp=0.15), pan=0.5)

    stereo = np.stack([left, right], axis=1)
    # gentle bus saturation + peak normalise
    stereo = np.tanh(stereo * 1.15)
    peak = np.max(np.abs(stereo))
    stereo = stereo / peak * 0.82
    # no long fade-in: we want the lift at 0, just a 5 ms declick
    stereo[: int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))[:, None]
    fade_out = int(1.6 * SR)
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
    parser.add_argument("--out", default=os.path.join("assets", "music", "souq-walk-bed.mp3"))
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
    print(f"souq bed -> {args.out} ({len(samples) / SR:.1f}s)")


if __name__ == "__main__":
    main()
