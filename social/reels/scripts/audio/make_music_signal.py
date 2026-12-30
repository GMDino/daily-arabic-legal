"""Generate the original 'Numeral Signal' music bed (no samples, no third-party audio).

118 BPM electronic instrumental: a 0.3 s pickup roll and riser, a drop in the first
half second (kick + sub impact), then a four-on-the-floor groove with a filtered arp,
sub bass, hats, claps, pad and a bell lead. Writes assets/music/numeral-signal.mp3.
"""

import argparse
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
BPM = 118
BEAT = 60.0 / BPM
BAR = 4 * BEAT

# C - G - Am - F, one bar each
PROG = [
    (48, [60, 64, 67]),
    (43, [59, 62, 67]),
    (45, [57, 60, 64]),
    (41, [57, 60, 65]),
]


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def add(buf, start, mono, pan=0.5, gain=1.0):
    if start >= buf.shape[0]:
        return
    n = min(len(mono), buf.shape[0] - start)
    buf[start : start + n, 0] += mono[:n] * (1 - pan) * gain
    buf[start : start + n, 1] += mono[:n] * pan * gain


def add_stereo(buf, start, left, right, gain=1.0):
    if start >= buf.shape[0]:
        return
    n = min(len(left), buf.shape[0] - start)
    buf[start : start + n, 0] += left[:n] * gain
    buf[start : start + n, 1] += right[:n] * gain


def kick(amp=0.9):
    n = int(SR * 0.28)
    t = np.arange(n) / SR
    sweep = 46 + 95 * np.exp(-t * 38)
    body = np.sin(2 * np.pi * np.cumsum(sweep) / SR) * np.exp(-t * 12)
    click = np.exp(-t * 500) * np.sin(2 * np.pi * 1800 * t) * 0.22
    return amp * (body + click)


def sub_note(midi, dur, amp=0.26):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.minimum(t / 0.008, 1) * np.exp(-t * 4.2)
    env *= np.minimum((dur - t) / 0.03, 1)
    tone = np.sin(2 * np.pi * f * t) + 0.28 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 9)
    return amp * env * tone


def pluck(midi, dur=0.24, amp=0.14, bright=1.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.exp(-t * (14 / max(0.15, dur * 4))) * np.minimum(t / 0.004, 1)
    tone = (
        np.sin(2 * np.pi * f * t)
        + 0.42 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 22)
        + 0.2 * bright * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 34)
        + 0.1 * bright * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 48)
    )
    return amp * env * tone


def bell(midi, dur=0.9, amp=0.12):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.exp(-t * 4.0) * np.minimum(t / 0.006, 1)
    tone = (
        np.sin(2 * np.pi * f * t + 0.4 * np.sin(2 * np.pi * 5 * t) * np.exp(-t * 5))
        + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 9)
        + 0.15 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 16)
    )
    return amp * env * tone


def pad_chord(notes, dur, amp=0.075):
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.minimum(t / 0.35, 1) * np.minimum((dur - t) / 0.35, 1)
    out = np.zeros(n)
    for midi in notes:
        f = hz(midi)
        out += np.sin(2 * np.pi * f * t)
        out += 0.5 * np.sin(2 * np.pi * f * 1.006 * t + 0.7)
    out = out / len(notes) * amp * env
    # smooth low-pass
    kernel = np.ones(48) / 48
    return np.convolve(out, kernel, mode="same")


def noise_burst(dur, decay, amp, highpass=True, rng=None):
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    if highpass:
        noise = np.diff(noise, prepend=0.0)
    env = np.exp(-t * decay) * np.minimum(t / 0.0015, 1)
    return amp * env * noise


def hat(amp=0.07, dur=0.045, rng=None):
    return noise_burst(dur, 110, amp, highpass=True, rng=rng)


def clap(amp=0.22, rng=None):
    n = int(SR * 0.16)
    t = np.arange(n) / SR
    noise = np.diff(rng.standard_normal(n), prepend=0.0)
    env = np.zeros(n)
    for delay, peso in ((0.0, 0.7), (0.011, 0.55), (0.023, 0.45)):
        shifted = np.maximum(t - delay, 0)
        env += peso * np.exp(-shifted * 70) * (t >= delay)
    tail = np.exp(-np.maximum(t - 0.026, 0) * 22) * (t >= 0.026) * 0.4
    return amp * (env + tail) * noise


def impact(rng):
    n = int(SR * 1.1)
    t = np.arange(n) / SR
    sweep = 34 + 70 * np.exp(-t * 7)
    boom = np.sin(2 * np.pi * np.cumsum(sweep) / SR) * np.exp(-t * 3.4)
    crash = noise_burst(1.1, 4.5, 0.35, highpass=False, rng=rng)
    return 0.85 * boom + 0.5 * crash


def riser(dur, rng):
    n = int(SR * dur)
    t = np.arange(n) / SR
    p = t / dur
    noise = rng.standard_normal(n)
    # cheap time-varying brightening: crossfade smooth noise into differenced noise
    bright = np.diff(noise, prepend=0.0)
    mix = noise * (1 - p) + bright * p
    sweep = 220 * 2 ** (p * 3.2)
    tone = np.sin(2 * np.pi * np.cumsum(sweep) / SR) * 0.22
    env = p ** 2.2
    return (0.42 * mix + tone) * env


def build(seconds=42.0):
    rng = np.random.default_rng(11)
    total = int(SR * seconds)
    buf = np.zeros((total, 2))

    # Pickup in the first 0.32 s, then the drop.
    drop = 0.32
    add_stereo(buf, 0, riser(drop, rng), riser(drop, rng) * 0.9, gain=0.75)
    for k in range(8):
        pos = drop * (1 - (1 - k / 8) ** 1.6)
        add(buf, int(pos * SR), clap(0.10 + 0.02 * k, rng), pan=0.5 + 0.2 * (-1) ** k)
    drop_i = int(drop * SR)
    add_stereo(buf, drop_i, impact(rng), impact(rng), gain=0.8)

    # Groove grid starting on the drop, aligned bars.
    grid_start = drop
    beat_frames = int(BEAT * SR)
    total_beats = int((seconds - grid_start) / BEAT) - 2
    melody = [76, 79, 81, 79, 76, 74, 72, 74, 76, 79, 84, 81, 79, 76, 74, 72]

    for beat in range(total_beats):
        t = grid_start + beat * BEAT
        s0 = int(t * SR)
        bar = beat // 4
        root, chord = PROG[bar % len(PROG)]
        in_bar = beat % 4

        # kick on every beat, with a little skip at the last beat of every 4th bar
        add(buf, s0, kick(0.92), pan=0.5)

        # clap on 2 and 4
        if in_bar in (1, 3):
            add(buf, s0, clap(0.30, rng), pan=0.5)

        # sub bass: two 8th-note pulses per beat
        for half in range(2):
            note = sub_note(root - 12 + (12 if (half == 1 and in_bar == 3) else 0), BEAT * 0.46)
            add(buf, s0 + half * int(beat_frames / 2), note, pan=0.5, gain=0.95)

        # hats: 16ths
        for q in range(4):
            amp = 0.085 if q == 2 else 0.05
            add(buf, s0 + q * int(beat_frames / 4), hat(amp, rng=rng), pan=0.5 + 0.22 * (-1) ** q)

        # arp: one pluck per 16th, walking the chord with a syncopated rhythm
        for q in range(4):
            step = (in_bar * 4 + q)
            idx = [0, 1, 2, 1, 2, 0, 1, 2, 0, 1, 2, 1, 2, 0, 1, 0][step % 16]
            midi = chord[idx] + 12 + (12 if step % 8 == 6 else 0)
            note = pluck(midi, 0.22, amp=0.10 if q else 0.13, bright=0.9 + 0.3 * (bar % 2))
            pan = 0.35 + 0.3 * ((step % 2) == 0)
            add(buf, s0 + q * int(beat_frames / 4), note, pan=pan)
            # ping-pong echo
            echo_at = s0 + q * int(beat_frames / 4) + int(0.75 * BEAT * SR)
            add(buf, echo_at, note, pan=1.0 - pan, gain=0.32)

        # bell lead on 8th notes
        if beat % 2 == 0 or (bar % 4 == 2):
            midi = melody[(beat * 2) % len(melody)] - 12
            add(buf, s0 + int(0.5 * beat_frames), bell(midi, amp=0.075), pan=0.58)

        # pad once per bar
        if in_bar == 0:
            pad = pad_chord(chord, BAR, amp=0.075)
            add(buf, s0, pad, pan=0.42)
            add(buf, s0 + 260, pad, pan=0.62, gain=0.9)

    # gentle master: soft clip and normalise
    peak = np.max(np.abs(buf))
    buf = buf / peak * 0.82
    buf = np.tanh(buf * 1.25) / np.tanh(1.25) * 0.85
    fade_out = int(1.1 * SR)
    buf[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None]
    return (np.clip(buf, -1, 1) * 32767).astype(np.int16)


def write_wav(path, samples):
    with wave.open(path, "wb") as handle:
        handle.setnchannels(2)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        handle.writeframes(samples.tobytes())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default=os.path.join("assets", "music", "numeral-signal.mp3"))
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
