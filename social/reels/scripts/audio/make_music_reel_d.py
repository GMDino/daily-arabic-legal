"""Original instrumental bed for Reel D (US market, dark-cinematic comedy).

A-minor, 100 BPM, no vocals, no samples. A three-tick pickup and a sub drop land
inside the first half second, then a plucked hook, soft pad, sub bass and shaker
carry it. Writes assets/music/reel-d-bed.mp3 (via ffmpeg).
"""

import argparse
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
BPM = 100.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
INTRO = 0.30
BARS = 24

# A minor: Am, F, C, G, one bar each, looped.
CHORDS = [
    ("Am", 45, [57, 60, 64, 69]),
    ("F", 41, [53, 57, 60, 65]),
    ("C", 36, [48, 52, 55, 60]),
    ("G", 43, [55, 59, 62, 67]),
]
# four-note hook per chord (MIDI), played on a music-box pluck
HOOKS = [
    [69, 72, 76, 74],
    [65, 69, 72, 69],
    [64, 67, 72, 71],
    [62, 67, 71, 67],
]


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def place(buf, start, samples):
    end = min(len(buf), start + len(samples))
    if end > start:
        buf[start:end] += samples[: end - start]


def pluck(midi, dur=0.42, amp=0.2, bright=1.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.exp(-t * 5.5) * (1 - np.exp(-t * 420))
    tone = np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 9)
    return amp * env * tone


def bell(midi, dur=0.9, amp=0.14):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.exp(-t * 3.6) * (1 - np.exp(-t * 900))
    tone = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6)
    return amp * env * tone


def pad(notes, dur, amp=0.055):
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.clip(t / 0.7, 0, 1) * np.clip((dur - t) / 0.7, 0, 1)
    out = np.zeros(n)
    for midi in notes:
        f = hz(midi)
        out += np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.004 * t + 0.4)
    out = out / len(notes) * amp * env * (0.9 + 0.1 * np.sin(2 * np.pi * 0.28 * t))
    kernel = np.hanning(48)
    kernel /= kernel.sum()
    return np.convolve(out, kernel, mode="same")


def bass(midi, dur, amp=0.3):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = hz(midi)
    env = np.minimum(t / 0.012, 1.0) * np.exp(-t * 2.6)
    return amp * env * (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t))


def kick(amp=0.5):
    dur = 0.24
    n = int(SR * dur)
    t = np.arange(n) / SR
    sweep = 110 * np.exp(-t * 34) + 46
    env = np.exp(-t * 16)
    return amp * env * np.sin(2 * np.pi * np.cumsum(sweep) / SR)


def rim(amp=0.12, seed=0):
    rng = np.random.default_rng(seed)
    dur = 0.09
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n) * np.exp(-t * 95)
    tone = np.sin(2 * np.pi * 1850 * t) * np.exp(-t * 120)
    return amp * (0.55 * noise + 0.45 * tone)


def shaker(amp=0.07, seed=0, decay=80):
    rng = np.random.default_rng(seed)
    dur = 0.06
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = np.convolve(noise, np.hanning(5) / np.hanning(5).sum(), mode="same")
    return amp * np.exp(-t * decay) * noise * np.minimum(t / 0.003, 1.0)


def crackle(n, level=0.012, seed=5):
    rng = np.random.default_rng(seed)
    hiss = rng.standard_normal(n) * level
    hiss = np.convolve(hiss, np.ones(8) / 8, mode="same")
    pops = np.zeros(n)
    idx = rng.choice(n, size=int(n / SR * 18), replace=False)
    pops[idx] = rng.standard_normal(len(idx)) * 0.09
    pops = np.convolve(pops, np.hanning(11) / np.hanning(11).sum(), mode="same")
    return hiss + pops


def build():
    rng = np.random.default_rng(11)
    total = int(SR * (INTRO + BARS * BAR + 1.2))
    left = np.zeros(total)
    right = np.zeros(total)

    # Lift in the first half second: three rising ticks, then a sub + chord hit at 0.30 s.
    for i, at in enumerate((0.04, 0.13, 0.21)):
        t_ = shaker(amp=0.12 + i * 0.07, seed=20 + i, decay=120)
        place(left, int(SR * at), t_)
        place(right, int(SR * at), t_ * 0.8)
    hit = int(SR * INTRO)
    place(left, hit, kick(0.6))
    place(right, hit, kick(0.6))
    place(left, hit, bass(33, 0.9, 0.34))
    place(right, hit, bass(33, 0.9, 0.34))
    for j, midi in enumerate(CHORDS[0][2]):
        gl = pluck(midi, 0.9, 0.16)
        gr = pluck(midi, 0.9, 0.16)
        place(left, hit + j * 90, gl)
        place(right, hit + j * 90 + 120, gr)

    for bar in range(BARS):
        chord_name, root, notes = CHORDS[bar % 4]
        hook = HOOKS[bar % 4]
        bar0 = hit + int(bar * BAR * SR)
        # bass: beat 1 and the and-of-2 plus beat 3 (light syncopation)
        for beat, dur in ((0, 0.9), (1.5, 0.45), (2, 0.9), (3.5, 0.35)):
            note = bass(root - 12, dur, 0.24 if beat in (0, 2) else 0.16)
            place(left, bar0 + int(beat * BEAT * SR), note)
            place(right, bar0 + int(beat * BEAT * SR), note)
        # kick on 1 and 3, rim on 2 and 4
        for beat, amp in ((0, 0.42), (2, 0.36)):
            k = kick(amp)
            place(left, bar0 + int(beat * BEAT * SR), k)
            place(right, bar0 + int(beat * BEAT * SR), k)
        for beat in (1, 3):
            r = rim(0.1, seed=bar * 7 + beat)
            place(left, bar0 + int(beat * BEAT * SR), r * 0.8)
            place(right, bar0 + int(beat * BEAT * SR) + 130, r)
        # shaker 16ths with off-beat accents
        for step in range(16):
            at = bar0 + int(step * BEAT / 4 * SR)
            amp = 0.055 if step % 4 == 0 else (0.04 if step % 2 == 0 else 0.028)
            s = shaker(amp, seed=bar * 16 + step, decay=95 if step % 2 else 60)
            place(right, at, s)
            place(left, at, s * 0.55)
        # plucked arp, eighth notes
        arp = [notes[0], notes[2], notes[1], notes[3], notes[2], notes[1], notes[3], notes[2]]
        for step, midi in enumerate(arp):
            at = bar0 + int(step * BEAT / 2 * SR)
            p = pluck(midi + 12, 0.4, 0.085 if step % 2 else 0.11, bright=0.8)
            pan = 0.35 if step % 2 else 0.65
            place(left, at, p * pan)
            place(right, at, p * (1 - pan))
        # music-box hook every two bars, with a delayed echo
        if bar % 2 == 0:
            for k, midi in enumerate(hook):
                at = bar0 + int((k * 0.75 + 0.0) * BEAT * SR)
                b = bell(midi, 0.95, 0.12)
                place(left, at, b * 0.6)
                place(right, at, b * 0.6)
                place(left, at + int(0.75 * BEAT * SR), b * 0.25)
                place(right, at + int(0.75 * BEAT * SR) + 160, b * 0.25)
        # soft pad over every bar
        pd = pad(notes, BAR * 1.05, 0.05)
        place(left, bar0, pd * 0.9)
        place(right, bar0, np.roll(pd, 160) * 0.9)

    # vinyl air + gentle stereo width
    n = total
    left += crackle(n, 0.011, 5)
    right += crackle(n, 0.011, 9)
    fade_in = np.minimum(np.arange(n) / (SR * 0.02), 1.0)
    fade_out = np.minimum((n - np.arange(n)) / (SR * 0.9), 1.0)
    left *= fade_in * fade_out
    right *= fade_in * fade_out
    peak = max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    left = left / peak * 0.86
    right = right / peak * 0.86
    stereo = np.stack([left, right], axis=1)
    return stereo


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default=os.path.join("assets", "music", "reel-d-bed.mp3"))
    args = parser.parse_args()
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    stereo = build()
    data = (np.clip(stereo, -1, 1) * 32767).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav_path = tmp.name
    with wave.open(wav_path, "wb") as handle:
        handle.setnchannels(2)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        handle.writeframes(data.tobytes())
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", wav_path, "-codec:a", "libmp3lame", "-b:a", "192k", args.out],
        check=True,
    )
    os.unlink(wav_path)
    print(f"music -> {args.out} ({len(stereo) / SR:.1f}s)")


if __name__ == "__main__":
    main()
