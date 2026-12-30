# Storyboard — "Why the Qur'an says أَحَد, not وَاحِد"

- **Format**: 1080×1920, 30 fps, 33.8 s, narrated. `story` format, data file `data/ahad-not-wahid.json`.
- **Voice**: edge-tts mixed neural voices — English narration `en-US-AndrewMultilingualNeural` (+22 %), Arabic words spoken by the native voice `ar-SA-HamedNeural` from the fully vowelled Arabic script, stitched at word level (`tts.py`).
- **Music**: `assets/music/daily-arabic-bed.mp3` — original generated bed (no third-party samples, CC0-dedicated), −17 dB under the voice, side-chain ducked.
- **SFX**: `assets/sfx/` tick, pop, chime, whoosh — generated in-house.
- **Cover / poster**: chosen by `--auto-poster` (`scripts/poster_score.py`: 45 % sharpness, 35 % brightness, 20 % contrast) → frame 855 (the reframe quote, inside the central 3:4 area); `poster-3x4.jpg` is the Instagram profile-grid crop.
- **Motion kit**: kinetic type, halo pulse, syllable chips, stamp, verdict badge + strike, whip-pan transitions, drifting coral backdrop. No corner logo — only the faded centred `@dailyarabicapp` watermark (~75 % down).
- **Grade**: ffmpeg warm curves + −8 % saturation + soft vignette, applied after the Remotion render.

## Spoken script

1. Twenty seconds, both mean one — miss it, and you'll misread the Qur'an. Why أَحَد — not وَاحِد?
2. وَاحِد is the one you count with — one, two, three. The first of a series.
3. أَحَد is one with no second, no parts — absolute, indivisible.
4. Sūrat al-Ikhlāṣ: four verses, four words in the first — قُلْ هُوَ اللَّهُ أَحَدٌ.
5. You say رَجُلٌ وَاحِدٌ. But رَجُلٌ أَحَدٌ — never.
6. One vowel-length changes everything.
7. Learn Arabic from your lock screen — Daily Arabic, link in bio.

### Storytelling rewrite (workflow.md, 2026-12-29)

- **Someone to root for + what they could lose + time**: the viewer who reads the Qur'an — miss the difference and you misread the verse; the clock is set at "twenty seconds" and the verse answer lands by ~20 s.
- **Wonder what happens next**: the hook asks why the Qur'an says أَحَد and not وَاحِد, and holds the "why" until beat 4.
- **Real, specific detail that changes what you expect**: Sūrat al-Ikhlāṣ has four verses, and its first verse is only four words — قُلْ هُوَ اللَّهُ أَحَدٌ.
- **Answer one question, open the next**: beat 3 defines أَحَد, beat 4 answers the verse, beat 5 opens and answers the rule ("but رَجُلٌ أَحَدٌ — never"), and beat 6 lands the reason — one vowel-length.

## Storyboard

| # | Beat (voice cue) | Spoken line | On screen | Asset / tool |
|---|---|---|---|---|
| 1 | Hook — contradiction, stakes, clock (0–7.1 s) | "Twenty seconds, both mean one — miss it, and you'll misread the Qur'an. Why أَحَد — not وَاحِد?" | Question "Both mean “one”. Why أَحَد — not وَاحِد?" underlined on *one*; أَحَد enormous (330 px) with pulsing halo; "aḥad" | Remotion `hook` scene; tick on start, pop on *one* |
| 2 | Beat 1 — وَاحِد, the counted one (7.1–12.1 s) | "وَاحِد is the one you count with — one, two, three. The first of a series." | Kicker `WĀḤID · THE COUNTED ONE`; وَاحِد hero (310 px); "wāḥid"; syllable chips `wā` · `ḥid` pop across the spoken word; "the one you count with" rises on *count* | Remotion `word` scene; tick on start, pop on *count* |
| 3 | Beat 2 — أَحَد, the absolute one (12.1–16.9 s) | "أَحَد is one with no second, no parts — absolute, indivisible." | أَحَد hero; "aḥad"; chips `NO SECOND` and `NO PARTS` pop on *second* and *parts*; stamp `ABSOLUTE · INDIVISIBLE` slams in rotated −4° with a chime on *absolute*; the word shakes | Remotion `payoff` scene; two ticks + chime |
| 4 | Qur'anic anchor — Sūrat al-Ikhlāṣ 112:1 (16.9–22.5 s) | "Sūrat al-Ikhlāṣ: four verses, four words in the first — قُلْ هُوَ اللَّهُ أَحَدٌ." | Ghost أَحَد behind; Instrument Serif quote: "“Say: He is Allah —" rises on *Sūrat*, then *"the One.”"* rises exactly as the voice says أَحَدٌ | Remotion `quote` scene (per-line `cues`: `Surat`, `أَحَدٌ`; ghost 430 px) |
| 5 | Usage rule (22.5–27.2 s) | "You say رَجُلٌ وَاحِدٌ. But رَجُلٌ أَحَدٌ — never." | Kicker `THE RULE`; row 1: رَجُلٌ وَاحِدٌ + "rajulun wāḥid · one man" + coral ✓ badge on *wāḥid*; row 2: رَجُلٌ أَحَدٌ dimmed, "rajulun aḥad · never" + ✕ badge, struck through in coral on *never*; footer "wāḥid counts · aḥad is absolute" rises on *never* | Remotion `contrast` scene (new kind); tick + whoosh on *never* |
| 6 | Reframe (27.2–29.6 s) | "One vowel-length changes everything." | Ghost أَحَد behind; Instrument Serif: "One vowel-length" then *"changes everything."* in italic, each line rising on its first word | Remotion `quote` scene |
| 7 | CTA (29.6–33.8 s) | "Learn Arabic from your lock screen — Daily Arabic, link in bio." | "Learn Arabic" (Inter) + *"from your lock screen."* (Instrument Serif italic, coral); lock-screen widget `DAILY ARABIC · أَحَد · aḥad · one` pops on *Daily*; coral `Link in bio` pill pops on *link* | Remotion `cta` scene; pop + chime |

## Pipeline mapping

`data/ahad-not-wahid.json` → `pnpm reel ahad-not-wahid --auto-poster --out="C:/Users/dinas/.capy/artifacts/captain-captain-of-social-media/renders/DAIL-8"`:

1. `scripts/audio/tts.py` — edge-tts synthesises the narrator and native Arabic segments per line (with retry), trims and stitches them, with word-boundary timings.
2. `scripts/audio/align.py` — faster-whisper transcribes each line with word-level timestamps (cross-check stored in the timing JSON).
3. `scripts/render.mjs` — builds the scene timeline from the measured line lengths, mixes voice + bed + SFX with ffmpeg (ducked, loudnorm −16 LUFS), renders `Story` in Remotion, applies the grade, muxes AAC audio, picks the cover by score and crops the 3:4 grid version.
4. Outputs: `ahad-not-wahid.mp4`, `ahad-not-wahid-poster.jpg`, `ahad-not-wahid-poster-3x4.jpg`, `ahad-not-wahid-caption.txt`.
