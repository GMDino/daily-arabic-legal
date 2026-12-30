"""Original v2 reel bed: "Cairo Rooftop" (no samples, no third-party audio).

A 108 BPM golden-hour loop with a Hijaz colour: oud-style plucks, warm bass,
dum/tek frame drum, claps, shaker, pad. It opens with a 0.45 s pickup (rising
pluck + clap roll) that lands on the downbeat, so it hooks the ear before the
voice starts. Writes assets/music/cairo-rooftop-bed.mp3.

Usage: python scripts/audio/make_music_v2.py [--out path]
"""

import argparse
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
BPM = 108.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
PICKUP = 0.45  # seconds of pickup before the first downbeat
BARS = 18  # ~40 s of bed, trimmed by the mix to the reel length

# D Hijaz (D, Eb, F#, G, A, Bb, C)
HIJAZ = [50, 51, 54, 55, 57, 58, 60, 62, 63, 66, 67, 69, 70, 72]
PROGRESSION = [
    (38, [50, 57, 62, 65]),  # D
    (34, [46, 53, 58, 62]),  # Bb
    (36, [48, 55, 60, 64]),  # C
    (38, [50, 57, 62, 66]),  # D (adds the raised 4th colour)
]


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12.0)


def env_ad(n, attack, decay, curve=1.0):
    t = np.arange(n) / SR
    return np.minimum(t / max(attack, 1e-4), 1.0) * np.exp(-t * decay) ** curve


def pluck(midi, duration=0.9, amp=0.2, bright=1.0):
    """Oud-style plucked string: detuned partials with fast decays."""
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    out = np.zeros(n)
    for k in range(1, 9):
        if f * k > 9000:
            break
        gain = (1.0 / k**1.25) * (bright if k > 3 else 1.0)
        out += gain * np.sin(2 * np.pi * f * k * t + 0.15 * k) * np.exp(-t * (2.4 + 0.9 * k))
    out *= 1 - np.exp(-t * 520)
    # tiny pitch drop at the attack, like a plectrum strike
    out += 0.25 * np.sin(2 * np.pi * f * t * (1 + 0.002 * np.exp(-t * 40))) * np.exp(-t * 9)
    return amp * out / 1.6


def bass(midi, duration, amp=0.32):
    n = int(SR * duration)
    t = np.arange(n) / SR
    f = hz(midi)
    e = np.minimum(t / 0.012, 1.0) * np.exp(-t * 1.9)
    return amp * e * (np.sin(2 * np.pi * f * t) + 0.28 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sin(2 * np.pi * 3 * f * t))


def pad(notes, duration, amp=0.075):
    n = int(SR * duration)
    t = np.arange(n) / SR
    env = np.minimum(t / 0.55, 1.0) * np.minimum((duration - t) / 0.5, 1.0)
    out = np.zeros(n)
    for m in notes:
        f = hz(m)
        out += np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t + 0.7) + 0.18 * np.sin(2 * np.pi * 2 * f * t + 1.2)
    out = out / len(notes) * amp * np.clip(env, 0, 1)
    # gentle low-pass
    b = 0.12
    acc = np.empty(n)
    x = 0.0
    for i in range(n):
        x += b * (out[i] - x)
        acc[i] = x
    return acc


def kick(amp=0.62):
    n = int(SR * 0.34)
    t = np.arange(n) / SR
    f = 46 + 92 * np.exp(-t * 34)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return amp * np.sin(ph) * np.exp(-t * 11) + 0.2 * amp * np.exp(-t * 220) * np.random.default_rng(7).standard_normal(n)


def dum(amp=0.3):
    n = int(SR * 0.32)
    t = np.arange(n) / SR
    f = 68 + 54 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return amp * np.sin(ph) * np.exp(-t * 13)


def tek(amp=0.2, rng=None):
    n = int(SR * 0.14)
    t = np.arange(n) / SR
    noise = (rng or np.random.default_rng(11)).standard_normal(n)
    # crude band-pass: difference of two one-poles
    hp = np.concatenate([[0.0], np.diff(noise)])
    return amp * (0.7 * np.sin(2 * np.pi * 410 * t) * np.exp(-t * 60) + 0.55 * hp * np.exp(-t * 55))


def clap(amp=0.24, rng=None):
    rng = rng or np.random.default_rng(5)
    n = int(SR * 0.22)
    out = np.zeros(n)
    for delay in (0.0, 0.011, 0.023):
        d = int(delay * SR)
        m = n - d
        t = np.arange(m) / SR
        burst = rng.standard_normal(m)
        burst = burst - np.concatenate([[0.0], burst[:-1]])  # brighten
        out[d:] += burst * np.exp(-t * 45) * (1.0 if delay == 0.0 else 0.8)
    t = np.arange(n) / SR
    out += 0.6 * np.sin(2 * np.pi * 1300 * t) * np.exp(-t * 42)
    return amp * out * 0.55


def shaker(amp=0.055, rng=None):
    rng = rng or np.random.default_rng(3)
    n = int(SR * 0.07)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    hp = np.concatenate([[0.0], np.diff(noise)])
    hp = hp - np.concatenate([[0.0], hp[:-1]])
    return amp * hp * np.exp(-t * 70) * (1 - np.exp(-t * 900))


def swell(duration=0.5, amp=0.2, rng=None):
    rng = rng or np.random.default_rng(9)
    n = int(SR * duration)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = noise - np.concatenate([[0.0], noise[:-1]])
    return amp * noise * (t / duration) ** 2.6


def add(track, sig, at):
    i = int(round(at * SR))
    if i < 0:
        sig = sig[-i:]
        i = 0
    end = min(len(track), i + len(sig))
    if end > i:
        track[i:end] += sig[: end - i]


def rms(x):
    return float(np.sqrt(np.mean(np.square(x)) + 1e-12))


def build():
    total = PICKUP + BARS * BAR + 1.2
    n = int(total * SR)
    left = np.zeros(n)
    right = np.zeros(n)
    l = left
    r = right
    rng = np.random.default_rng(20261230)

    # 0 to 0.45 s pickup: rising Hijaz plucks (D4 G4 A4 Bb4 C5 D5) + clap roll that accelerates into the downbeat
    pickup_notes = [62, 67, 69, 70, 72, 74]
    for i, m in enumerate(pickup_notes):
        at = PICKUP * (0.06 + 0.88 * (i / (len(pickup_notes) - 1)) ** 1.6)
        p = pluck(m, 0.5, amp=0.13 + 0.03 * i, bright=1.2)
        add(l, p, at)
        add(r, p, at + 0.008)
    for i, at in enumerate(np.linspace(0.04, PICKUP - 0.03, 5)):
        c = clap(amp=0.06 + 0.05 * i, rng=rng)
        add(l, c, at)
        add(r, c, at + 0.004)
    sw = swell(PICKUP, amp=0.16, rng=rng)
    add(l, sw, 0.0)
    add(r, sw * 0.9, 0.0)
    for i, m in enumerate([38, 50, 57]):  # arrival chord stab on the downbeat
        p = pluck(m, 1.2, amp=0.19 if i else 0.26, bright=1.1)
        add(l, p, PICKUP + i * 0.012)
        add(r, p, PICKUP + 0.01 + i * 0.012)

    melody = [
        # (beat offset in a 2-bar phrase, midi, duration beats)
        (0.0, 62, 0.5), (0.5, 69, 0.5), (1.0, 70, 0.5), (1.5, 69, 0.5),
        (2.0, 67, 0.75), (2.75, 69, 0.25), (3.0, 67, 0.5), (3.5, 66, 0.5),
        (4.0, 62, 0.5), (4.5, 66, 0.5), (5.0, 67, 0.5), (5.5, 69, 0.5),
        (6.0, 70, 0.75), (6.75, 69, 0.25), (7.0, 67, 1.0),
    ]
    answer = [
        (0.0, 74, 0.5), (0.5, 72, 0.5), (1.0, 70, 0.5), (1.5, 69, 0.25), (1.75, 67, 0.25),
        (2.0, 66, 0.5), (2.5, 67, 0.5), (3.0, 69, 1.0),
        (4.0, 70, 0.5), (4.5, 72, 0.5), (5.0, 74, 0.5), (5.5, 72, 0.5),
        (6.0, 70, 0.5), (6.5, 69, 0.5), (7.0, 67, 0.5), (7.5, 62, 0.5),
    ]

    for bar in range(BARS):
        bar_at = PICKUP + bar * BAR
        root, chord = PROGRESSION[bar % len(PROGRESSION)]
        intensity = 0.72 if bar < 2 else 1.0  # first two bars sit slightly back, then the groove opens up

        # pad holds the bar
        p = pad(chord, BAR * 1.02, amp=0.06 * intensity)
        add(l, p, bar_at)
        add(r, p * 0.92, bar_at + 0.006)

        # bass: root on 1, pickup on 2&, fifth on 3
        for beat, note, dur in [(0.0, root, 0.9), (1.5, root, 0.4), (2.0, root + 7, 0.7), (3.0, root, 0.45), (3.5, root + 12, 0.3)]:
            b = bass(note, dur * BEAT * 1.05, amp=0.3 * intensity)
            add(l, b, bar_at + beat * BEAT)
            add(r, b, bar_at + beat * BEAT)

        # frame drum: dum on 1, tek on 2 and 2&, dum on 3, tek on 4&
        for beat, hit in [(0.0, 'dum'), (1.0, 'tek'), (1.5, 'tek'), (2.0, 'dum'), (2.5, 'tek'), (3.0, 'tek'), (3.5, 'tek')]:
            sig = dum(amp=0.3 * intensity) if hit == 'dum' else tek(amp=0.17 * intensity, rng=rng)
            pan = 0.0 if hit == 'dum' else 0.18
            add(l, sig * (1 - pan), bar_at + beat * BEAT)
            add(r, sig * (1 + pan), bar_at + beat * BEAT)

        # kick on 1 and 3 (every bar after the first two), claps on 2 and 4
        if bar >= 0:
            for beat in (0.0, 2.0):
                k = kick(amp=0.5 * intensity)
                add(l, k, bar_at + beat * BEAT)
                add(r, k, bar_at + beat * BEAT)
        if bar >= 1:
            for beat in (1.0, 3.0):
                c = clap(amp=0.2 * intensity, rng=rng)
                add(l, c, bar_at + beat * BEAT)
                add(r, c, bar_at + beat * BEAT + 0.006)

        # shaker on eighths, accented off-beats
        for e in range(8):
            s = shaker(amp=(0.06 if e % 2 else 0.035) * intensity, rng=rng)
            add(l, s * (0.8 if e % 2 else 1.0), bar_at + e * 0.5 * BEAT)
            add(r, s * (1.0 if e % 2 else 0.8), bar_at + e * 0.5 * BEAT)

        # pluck melody: 2-bar phrases, alternating motif and answer
        phrase = melody if (bar // 2) % 2 == 0 else answer
        half = bar % 2
        for beat, note, dur in phrase:
            if half == 0 and beat >= 4.0:
                continue
            if half == 1 and beat < 4.0:
                continue
            rel = beat - (4.0 if half == 1 else 0.0)
            at = bar_at + rel * BEAT
            bright = 1.0 + 0.35 * (bar / max(BARS - 1, 1))
            p = pluck(note, max(0.35, dur * BEAT * 1.6), amp=0.17 * (0.85 if half == 0 else 1.0), bright=bright)
            add(l, p, at)
            add(r, p, at + 0.009)

        # a soft answer pluck an octave down on beat 4 of odd bars
        if bar % 4 == 3:
            p = pluck(chord[-1] - 12, 0.9, amp=0.16)
            add(l, p, bar_at + 3.5 * BEAT)
            add(r, p, bar_at + 3.5 * BEAT + 0.01)

    # widen and glue: gentle stereo delay on the right, soft limiting
    delay = int(0.018 * SR)
    right_wet = r.copy()
    right_wet[delay:] = 0.82 * r[delay:] + 0.18 * l[:-delay]
    left_wet = 0.9 * l + 0.1 * r
    stereo = np.stack([left_wet, right_wet], axis=1)
    stereo /= np.max(np.abs(stereo)) + 1e-9
    stereo *= 0.86
    stereo = np.tanh(stereo * 1.15) / np.tanh(1.15)
    # 1.2 s tail fade
    fade = int(1.2 * SR)
    stereo[-fade:] *= np.linspace(1, 0, fade)[:, None]
    # final trim to the pickup + bars
    stereo = stereo[: int((PICKUP + BARS * BAR) * SR)]
    return stereo


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "..", "assets", "music", "cairo-rooftop-bed.mp3"))
    args = parser.parse_args()

    stereo = build()
    with tempfile.TemporaryDirectory() as tmp:
        wav_path = os.path.join(tmp, "bed.wav")
        with wave.open(wav_path, "w") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((np.clip(stereo, -1, 1) * 32767).astype("<i2").tobytes())
        out = os.path.abspath(args.out)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav_path, "-codec:a", "libmp3lame", "-b:a", "192k", out], check=True)

    mono = stereo.mean(axis=1)
    first = mono[: int(0.45 * SR)]
    after = mono[int(0.45 * SR) : int(4.45 * SR)]
    print(f"wrote {out}: {len(stereo) / SR:.1f}s, {BPM:.0f} BPM")
    print(f"  pickup rms (0 to 0.45 s): {20 * np.log10(rms(first)):.1f} dBFS, groove rms: {20 * np.log10(rms(after)):.1f} dBFS")


if __name__ == "__main__":
    main()
