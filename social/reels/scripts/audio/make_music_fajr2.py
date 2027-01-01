"""Generate the original "Fajr Dawn v2" music bed for the allahu-akbar-greater reel.

numpy-only synthesis, no samples, no vocals, no third-party audio. 96 BPM
cinematic dawn groove in maqam Bayati on D with a hummable four-bar hook
(A G F Eb | A Bb A G F Eb D), a lift inside the first half second (riser, crash,
low boom, oud/ney motif pickup), a groove with the melody, a breath break, a
bigger final lift and a clean tail. Warm pad, plucked oud, ney-like lead, sub
bass and hand percussion (doum, tak, ka, claps, shaker, finger cymbals).

Writes assets/music/fajr-dawn-bed-v2.mp3 (needs ffmpeg for the mp3 encode).
"""

import argparse
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
BPM = 96
BEAT = 60.0 / BPM
BAR = 4 * BEAT            # 2.5 s
EIGHTH = BEAT / 2         # 0.3125 s
BARS = 18                 # 45 s
TAIL = 3.0                # clean tail -> 48 s
PEAK_DB = -1.2            # headroom for mp3 inter-sample overshoot
SECTIONS = {"lift": (0, 0), "groove": (1, 8), "break": (9, 10), "final": (11, 14), "outro": (15, 17)}

# Maqam Bayati on D: D Eb(half-flat) F G A Bb C D (melody sits in the D4 octave)

# One chord per bar: D drone, Gm for the lift of the answer, A for the build
CHORDS = {
    "D": {"root": 38, "pad": [50, 57, 62, 65]},    # D2 | D3 A3 D4 F4
    "Gm": {"root": 43, "pad": [55, 58, 62, 67]},   # G2 | G3 Bb3 D4 G4
    "A": {"root": 45, "pad": [57, 60, 64, 69]},    # A2 | A3 C4 E4 A4
}
CHORD_BY_BAR = [
    "D",                                  # 0  intro lift bar
    "D", "D", "D", "D",                   # 1-4  groove: HOOK
    "Gm", "Gm", "D", "D",                 # 5-8  groove: ANSWER
    "D", "A",                             # 9-10 break + build
    "D", "Gm", "D", "D",                  # 11-14 final lift: HOOK
    "D", "D", "D",                        # 15-17 outro
]

# The hook, one list per bar: (eighth step in bar, midi, length in eighths)
HOOK_BARS = [
    [(0, 69, 2), (2, 67, 1), (3, 65, 1), (4, 63, 2), (6, 65, 1), (7, 67, 1)],   # A G F Eb F G
    [(0, 69, 1), (1, 70, 1), (2, 69, 1), (3, 67, 1), (4, 65, 2), (6, 63, 1), (7, 62, 1)],  # A Bb A G F Eb D
    [(0, 69, 2), (2, 67, 1), (3, 65, 1), (4, 63, 2), (6, 65, 1), (7, 67, 1)],   # A G F Eb F G
    [(0, 69, 1), (1, 70, 1), (2, 72, 1), (3, 74, 2), (5, 72, 1), (6, 70, 1), (7, 69, 1)],  # A Bb C D C Bb A
]
ANSWER_BARS = [
    [(0, 74, 2), (2, 72, 1), (3, 70, 1), (4, 69, 2), (6, 67, 1), (7, 65, 1)],   # D C Bb A G F
    [(0, 67, 1), (1, 69, 1), (2, 70, 1), (3, 72, 1), (4, 74, 2), (6, 72, 1), (7, 70, 1)],  # G A Bb C D C Bb
    [(0, 69, 2), (2, 67, 1), (3, 65, 1), (4, 63, 2), (6, 65, 1), (7, 67, 1)],   # A G F Eb F G
    [(0, 69, 1), (1, 67, 1), (2, 65, 1), (3, 63, 1), (4, 62, 4)],              # A G F Eb D held
]
BREAK_BARS = [
    [(0, 69, 4), (4, 67, 2), (6, 65, 2)],                                      # A G F
    [(0, 63, 3), (3, 65, 1), (4, 67, 2), (6, 69, 2)],                          # Eb F G A
]
OUTRO_BAR = [[(0, 69, 1), (1, 67, 1), (2, 65, 1), (3, 63, 1), (4, 62, 6)]]     # A G F Eb D


def hz(midi):
    return 440.0 * 2.0 ** ((midi - 69) / 12.0)


def env(n, attack, release):
    t = np.arange(n) / SR
    dur = n / SR
    return np.clip(t / max(attack, 1e-4), 0, 1) * np.clip((dur - t) / max(release, 1e-4), 0, 1)


def lowpass(sig, alpha):
    """Vectorised one-pole low-pass as a short causal FIR kernel."""
    taps = int(np.ceil(np.log(1e-5) / np.log(1.0 - alpha)))
    k = alpha * (1.0 - alpha) ** np.arange(taps)
    k = k / k.sum()
    return np.convolve(sig, k, mode="full")[: len(sig)]


def pad_chord(notes, duration, amp=0.075, attack=0.7, release=0.9):
    n = int(SR * duration)
    t = np.arange(n) / SR
    e = env(n, attack, release)
    vib = 1.0 + 0.0022 * np.sin(2 * np.pi * 4.3 * t)
    out = np.zeros(n)
    for midi in notes:
        f = hz(midi)
        phase = 2 * np.pi * f * np.cumsum(vib) / SR
        out += np.sin(phase) + 0.42 * np.sin(2 * phase + 0.4) + 0.16 * np.sin(3 * phase + 1.0)
    return lowpass(out / len(notes) * amp * e, 0.12)


def oud_pluck(midi, duration, amp=0.2, bright=1.0):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    e = np.exp(-t * 5.2) * (1 - np.exp(-t * 420))
    tone = np.zeros(n)
    for k, w in ((1, 1.0), (2, 0.5 * bright), (3, 0.28 * bright), (4, 0.16 * bright), (5, 0.09 * bright)):
        tone += w * np.sin(2 * np.pi * f * k * t * (1 + 0.0006 * k)) * np.exp(-t * (0.9 * k))
    return amp * e * tone


def ney(midi, duration, amp=0.08, seed=1):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    e = env(n, 0.085, 0.16)
    vib = 1.0 + 0.011 * np.sin(2 * np.pi * 5.1 * t) * np.clip(t / 0.26, 0, 1)
    phase = 2 * np.pi * f * np.cumsum(vib) / SR
    body = np.sin(phase) + 0.24 * np.sin(2 * phase) + 0.09 * np.sin(3 * phase)
    breath = lowpass(np.random.default_rng(seed).standard_normal(n), 0.22) * 0.32
    return amp * e * (body + breath)


def doum(duration=0.28, amp=0.34):
    n = int(SR * duration)
    t = np.arange(n) / SR
    sweep = 96 - 48 * np.minimum(t / 0.07, 1.0)
    e = np.exp(-t * 14.5)
    click = 0.28 * np.exp(-t * 300) * np.sin(2 * np.pi * 185 * t)
    return amp * e * np.sin(2 * np.pi * np.cumsum(sweep) / SR) + amp * click


def tak(duration=0.09, amp=0.22, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = np.convolve(rng.standard_normal(n), np.ones(3) / 3, mode="same")
    e = np.exp(-t * 60)
    tone = np.sin(2 * np.pi * (620 + 150 * np.exp(-t * 70)) * t) * np.exp(-t * 80)
    return amp * e * (0.55 * noise + 0.7 * tone)


def ka(duration=0.05, amp=0.14, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = np.convolve(rng.standard_normal(n), np.ones(2) / 2, mode="same")
    return amp * np.exp(-t * 95) * noise


def clap(duration=0.14, amp=0.18, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = np.convolve(rng.standard_normal(n), np.ones(9) / 9, mode="same")
    e = np.exp(-t * 26) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 38) * (t > 0.012)
    return amp * e * noise


def shaker(duration=0.05, amp=0.045, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = np.convolve(rng.standard_normal(n), np.ones(5) / 5, mode="same")
    return amp * np.exp(-t * 72) * np.minimum(t / 0.0015, 1.0) * noise


def sagat(duration=0.6, amp=0.12):
    n = int(SR * duration)
    t = np.arange(n) / SR
    e = np.exp(-t * 7.5) * np.minimum(t / 0.004, 1.0)
    out = np.zeros(n)
    for f, w in ((3300, 1.0), (4650, 0.8), (6050, 0.55), (7800, 0.35)):
        out += w * np.sin(2 * np.pi * f * t + f * 0.01)
    return amp * e * out / 2.2


def crash(duration=1.3, amp=0.25, rng=None):
    """Short noisy cymbal wash over the finger-cymbal ring."""
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    band = lowpass(noise, 0.75) - lowpass(noise, 0.15)
    e = np.exp(-t * 4.6) * np.minimum(t / 0.002, 1.0)
    return amp * e * band


def bell(midi, duration=1.4, amp=0.1):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    e = np.exp(-t * 2.6) * (1 - np.exp(-t * 300))
    return amp * e * (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 3))


def bass_note(midi, duration, amp=0.3):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    e = np.minimum(t / 0.012, 1.0) * np.exp(-t * 1.8)
    return amp * e * (np.sin(2 * np.pi * f * t) + 0.32 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3 * f * t))


def boom(duration=1.0, amp=0.45):
    """Sub drop under the opening hit."""
    n = int(SR * duration)
    t = np.arange(n) / SR
    sweep = 46 + 90 * np.exp(-t * 9.0)
    e = np.exp(-t * 4.2) * np.minimum(t / 0.004, 1.0)
    return amp * e * np.sin(2 * np.pi * np.cumsum(sweep) / SR)


def riser(duration=0.45, amp=0.24, rng=None):
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = np.convolve(rng.standard_normal(n), np.ones(8) / 8, mode="same")
    sweep = np.sin(2 * np.pi * (70 + 220 * (t / duration) ** 2) * t)
    e = (t / duration) ** 2
    return amp * e * (0.55 * noise + 0.45 * sweep)


def add(buf_l, buf_r, start, mono, gain=1.0, pan=0.5):
    end = min(len(buf_l), start + len(mono))
    if end <= start:
        return
    seg = mono[: end - start] * gain
    buf_l[start:end] += seg * (1 - pan) * 1.6
    buf_r[start:end] += seg * pan * 1.6


def room(left, right, mix=0.14):
    """Warm synthetic room via FFT convolution with a decaying noise IR."""
    n = int(SR * 1.1)
    t = np.arange(n) / SR

    def make_ir(seed):
        w = np.random.default_rng(seed).standard_normal(n) * np.exp(-t * 3.6)
        w = lowpass(w, 0.55)
        w[: int(0.010 * SR)] = 0.0
        return w / np.sqrt(np.sum(w * w))

    size = 1 << int(np.ceil(np.log2(len(left) + n)))
    out_l = left + mix * np.fft.irfft(np.fft.rfft(left, size) * np.fft.rfft(make_ir(101), size), size)[: len(left)]
    out_r = right + mix * np.fft.irfft(np.fft.rfft(right, size) * np.fft.rfft(make_ir(202), size), size)[: len(right)]
    return out_l, out_r


def build():
    rng = np.random.default_rng(2027)
    total = int(SR * (BARS * BAR + TAIL))
    left = np.zeros(total)
    right = np.zeros(total)

    def at(bar, s=0.0):
        return int((bar * BAR + s * EIGHTH) * SR)

    # --- 0 to 0.5 s: the lift. Sub boom + doum + crash + riser + hook pickup A G F Eb ---
    add(left, right, 0, boom(1.1, amp=0.42), pan=0.5)
    add(left, right, 0, doum(amp=0.4), pan=0.5)
    add(left, right, 0, crash(1.4, amp=0.24, rng=rng), pan=0.55)
    add(left, right, 0, sagat(duration=0.9, amp=0.22), pan=0.62)
    add(left, right, 0, riser(duration=0.46, amp=0.28, rng=rng), pan=0.5)
    for t0, midi in ((0.045, 69), (0.135, 67), (0.225, 65), (0.315, 63)):
        add(left, right, int(t0 * SR), oud_pluck(midi, 0.75, amp=0.24, bright=1.1), pan=0.42)
        add(left, right, int(t0 * SR), ney(midi, 0.34, amp=0.07, seed=midi + 7), pan=0.62)
    add(left, right, int(0.40 * SR), tak(amp=0.24, rng=rng), pan=0.55)
    add(left, right, int(0.455 * SR), doum(amp=0.3), pan=0.5)

    # --- intro bar 0: after the hit, stay soft, then swell into the groove at bar 1 ---
    add(left, right, at(0, 2.0), riser(duration=BAR - 2 * EIGHTH, amp=0.18, rng=rng), pan=0.5)
    add(left, right, at(0, 7.0), doum(amp=0.22), pan=0.5)
    add(left, right, at(0, 4.0), bass_note(38, BEAT * 1.6, amp=0.15), pan=0.5)

    # --- crash into the final lift ---
    add(left, right, at(11, 0), crash(1.4, amp=0.22, rng=rng), pan=0.58)
    add(left, right, at(11, 0), sagat(duration=0.9, amp=0.2), pan=0.64)
    add(left, right, at(11, 0), doum(amp=0.36), pan=0.5)

    for bar in range(BARS):
        name = CHORD_BY_BAR[bar]
        root = CHORDS[name]["root"]
        notes = CHORDS[name]["pad"]
        in_groove = 1 <= bar <= 8
        in_break = bar in (9, 10)
        in_final = 11 <= bar <= 14
        in_outro = bar >= 15

        # ---- pad bed, wide and soft ----
        if bar == 0:
            pad_amp, atk, rel = 0.062, 0.5, 0.8
        elif in_break:
            pad_amp, atk, rel = 0.092, 0.3, 0.7
        elif in_final:
            pad_amp, atk, rel = 0.086, 0.25, 0.7
        elif in_outro:
            pad_amp, atk, rel = 0.078, 0.4, 0.9
        else:
            pad_amp, atk, rel = 0.074, 0.35, 0.7
        pad = pad_chord(notes, BAR * 1.04, amp=pad_amp, attack=atk, release=rel)
        add(left, right, int(bar * BAR * SR), pad, pan=0.32)
        add(left, right, int(bar * BAR * SR) + int(0.016 * SR), pad, pan=0.68)

        # ---- sub bass ----
        if in_groove:
            add(left, right, at(bar, 0), bass_note(root, BEAT * 1.7, amp=0.3), pan=0.5)
            add(left, right, at(bar, 4), bass_note(root, BEAT * 1.2, amp=0.24), pan=0.5)
            if bar % 2 == 0:
                add(left, right, at(bar, 7), bass_note(root + 7, BEAT * 0.7, amp=0.18), pan=0.5)
        elif in_final:
            add(left, right, at(bar, 0), bass_note(root, BEAT * 1.7, amp=0.34), pan=0.5)
            add(left, right, at(bar, 4), bass_note(root, BEAT * 1.2, amp=0.27), pan=0.5)
            add(left, right, at(bar, 7), bass_note(root + 7, BEAT * 0.7, amp=0.2), pan=0.5)
        elif bar == 9:
            add(left, right, at(bar, 0), bass_note(root, BAR * 0.95, amp=0.17), pan=0.5)
        elif bar == 10:
            add(left, right, at(bar, 0), bass_note(root, BEAT * 1.6, amp=0.18), pan=0.5)
            add(left, right, at(bar, 4), bass_note(root, BEAT * 1.4, amp=0.2), pan=0.5)
        elif in_outro:
            add(left, right, at(bar, 0), bass_note(root, BEAT * (3.2 if bar == 17 else 1.8), amp=0.26 if bar < 17 else 0.22), pan=0.5)

        # ---- hand percussion ----
        if in_groove or in_final:
            g = 1.0 if in_groove else 1.1
            for s in range(8):
                t0 = at(bar, s)
                if s in (0, 4):
                    add(left, right, t0, doum(amp=0.3 * g), pan=0.5)
                elif s in (1, 3, 6):
                    add(left, right, t0, tak(rng=rng, amp=0.17 * g), pan=0.62 if s % 2 else 0.38)
                else:
                    add(left, right, t0, ka(rng=rng, amp=0.1 * g), pan=0.45)
                add(left, right, t0, shaker(rng=rng, amp=0.05 * g if s % 2 else 0.032 * g), pan=0.66 if s % 2 else 0.34)
                if in_final:
                    add(left, right, t0 + int(0.5 * EIGHTH * SR), shaker(rng=rng, amp=0.028), pan=0.4)
            for s in (2, 6):
                add(left, right, at(bar, s), clap(rng=rng, amp=0.07 if in_groove else 0.15), pan=0.5)
        elif bar == 10:
            add(left, right, at(bar, 0), doum(amp=0.2), pan=0.5)
            add(left, right, at(bar, 4), doum(amp=0.24), pan=0.5)
            for s in range(8):
                add(left, right, at(bar, s), shaker(rng=rng, amp=0.02 + 0.012 * s), pan=0.5)
            for k in range(4):
                add(left, right, at(bar, 6) + int(k * EIGHTH * 0.5 * SR), tak(rng=rng, amp=0.1 + 0.04 * k), pan=0.55)
            add(left, right, at(bar, 2), riser(duration=6 * EIGHTH, amp=0.22, rng=rng), pan=0.5)
            add(left, right, at(bar, 1), riser(duration=7 * EIGHTH, amp=0.1, rng=rng), pan=0.35)
        elif in_outro:
            if bar == 15:
                add(left, right, at(bar, 0), doum(amp=0.28), pan=0.5)
                add(left, right, at(bar, 2), tak(rng=rng, amp=0.12), pan=0.6)
                add(left, right, at(bar, 6), tak(rng=rng, amp=0.11), pan=0.4)
            elif bar == 16:
                add(left, right, at(bar, 0), doum(amp=0.18), pan=0.5)
            else:
                add(left, right, at(bar, 0), doum(amp=0.2), pan=0.5)

        # ---- oud arpeggio (intro, break, outro) ----
        arp = [0, 2, 1, 3, 2, 1, 3, 2]
        if bar == 0:
            for s in range(2, 8):
                midi = notes[arp[s]] + 12
                add(left, right, at(bar, s), oud_pluck(midi, 0.8, amp=0.085, bright=0.9), pan=0.35 + 0.3 * (s % 2))
        elif bar == 9:
            for s in (0, 2, 4, 7):
                midi = notes[arp[s]] + 12
                add(left, right, at(bar, s), oud_pluck(midi, 1.1, amp=0.075, bright=0.8), pan=0.35 + 0.3 * (s % 2))
        elif in_outro:
            for s, idx in enumerate(arp):
                if bar == 17 and s > 3:
                    continue
                midi = notes[idx] + 12
                add(left, right, at(bar, s), oud_pluck(midi, 1.0, amp=0.08 if bar < 17 else 0.06, bright=0.85), pan=0.35 + 0.3 * (s % 2))

        # ---- finger cymbal sparkle, phrase-end fills ----
        if in_groove and bar % 2 == 0:
            add(left, right, at(bar, 0), sagat(duration=0.6, amp=0.09), pan=0.68)
        if in_final and bar % 2 == 0:
            add(left, right, at(bar, 0), sagat(duration=0.6, amp=0.12), pan=0.68)
        if bar in (4, 8, 14):
            for k in range(4):
                add(left, right, at(bar, 6) + int(k * EIGHTH * 0.25 * SR), tak(rng=rng, amp=0.11 + 0.03 * k), pan=0.55)

    # ---- melody: hook, answer, break, hook reprise, outro ----
    def play_melody(bar, phrase, ney_amp, oud_amp, octave_double=False):
        for s, midi, length in phrase:
            t0 = at(bar, s)
            note_dur = max(0.5, length * EIGHTH * 1.65)
            add(left, right, t0, oud_pluck(midi, note_dur, amp=oud_amp, bright=1.05), pan=0.42)
            if ney_amp > 0:
                add(left, right, t0, ney(midi, max(0.32, length * EIGHTH * 1.05), amp=ney_amp, seed=int(midi) + bar), pan=0.62)
            if octave_double:
                add(left, right, t0, ney(midi + 12, max(0.3, length * EIGHTH), amp=ney_amp * 0.42, seed=int(midi) + 31 * bar), pan=0.72)

    for i in range(4):
        play_melody(1 + i, HOOK_BARS[i], ney_amp=0.08, oud_amp=0.2)
    for i in range(4):
        play_melody(5 + i, ANSWER_BARS[i], ney_amp=0.084, oud_amp=0.2)
    for i in range(2):
        play_melody(9 + i, BREAK_BARS[i], ney_amp=0.076 if i == 0 else 0.086, oud_amp=0.11 if i == 0 else 0.09)
    for i in range(4):
        play_melody(11 + i, HOOK_BARS[i], ney_amp=0.102, oud_amp=0.225, octave_double=True)
    play_melody(15, OUTRO_BAR[0], ney_amp=0.07, oud_amp=0.15)

    # ---- bells: final lift downbeat and the resolving outro ----
    add(left, right, at(11, 0), bell(74, 1.8, amp=0.075), pan=0.6)
    add(left, right, at(13, 0), bell(69, 1.6, amp=0.05), pan=0.4)
    for k, midi in enumerate((74, 69, 65, 62)):
        add(left, right, at(16, k * 1) + int(0.0 * SR), bell(midi, 2.0, amp=0.06), pan=0.4 + 0.07 * k)
    add(left, right, at(17, 0), bell(62, 2.4, amp=0.055), pan=0.5)

    stereo = np.stack([left, right], axis=1)
    stereo = np.tanh(stereo * 1.1)
    left_r, right_r = room(stereo[:, 0], stereo[:, 1], mix=0.12)
    stereo = np.stack([left_r, right_r], axis=1)
    stereo = stereo / np.max(np.abs(stereo)) * (10 ** (PEAK_DB / 20))
    stereo[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))[:, None]
    fade = int(3.2 * SR)
    stereo[-fade:] *= np.linspace(1, 0, fade)[:, None]
    stereo[-int(0.02 * SR):] = 0.0
    return (np.clip(stereo, -1, 1) * 32767).astype(np.int16)


def write_wav(path, samples):
    with wave.open(path, "wb") as handle:
        handle.setnchannels(2)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        handle.writeframes(samples.tobytes())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default=os.path.join("assets", "music", "fajr-dawn-bed-v2.mp3"))
    args = parser.parse_args()
    os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
    samples = build()
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = tmp.name
    write_wav(tmp_path, samples)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", tmp_path, "-codec:a", "libmp3lame", "-b:a", "192k", args.out],
        check=True,
    )
    os.unlink(tmp_path)
    print(f"fajr v2 bed -> {args.out} ({len(samples) / SR:.1f}s)")


if __name__ == "__main__":
    main()
