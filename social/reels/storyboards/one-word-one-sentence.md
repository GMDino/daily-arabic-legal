# Storyboard — "One Word = One Sentence" (اِسْتَعْمَلْنَاهُ)

- **Format**: 1080×1920, 30 fps, ~33 s, narrated. `story` format, data file `data/one-word-one-sentence.json`.
- **Voice**: edge-tts `en-US-GuyNeural`, rate +10 % (English narrator; Arabic words pronounced phonetically in the script).
- **Music**: `assets/music/daily-arabic-bed.mp3` — original generated bed (no third-party samples, CC0-dedicated), −17 dB under the voice, side-chain ducked.
- **SFX**: `assets/sfx/` tick, pop, chime, whoosh — generated in-house.
- **Poster**: frame 0 — every hook element is visible at t=0, so the first frame reads as a poster when paused.
- **Motion kit**: kinetic type (pop / rise / underline swap / falling syllables), whip-pan transitions between scenes, halo pulse behind the word, drifting coral backdrop; nothing holds still for more than ~2.5 s.
- **Grade**: ffmpeg warm curves + −8 % saturation + soft vignette, applied after the Remotion render.

## Spoken script

1. This Arabic word is a whole sentence.
2. Say: is-tah-mal-naa-hoo. Watch it fall apart.
3. Three letters hide inside: ayn, meem, laam.
4. Wrap them in Form Ten: is-tah-mah-la. To use.
5. Add naa: we.
6. Add hoo: it.
7. Verb, subject, object: one word.
8. Once you see the root, long words stop being long.
9. Learn Arabic from your lock screen — Daily Arabic, link in bio.

## Storyboard

| # | Beat (voice cue) | Spoken line | On screen | Asset / tool |
|---|---|---|---|---|
| 1 | Hook — the impossible claim (0–3.1 s) | "This Arabic word is a whole sentence." | Pill `ONE WORD`; اِسْتَعْمَلْنَاهُ giant in coral with a pulsing halo; "istaʿmalnāhu"; "A whole sentence." with a coral underline that sweeps in on the word *sentence* | Remotion `hook` scene (`StoryScenes.tsx`); halo + breath via `useCurrentFrame`; tick SFX on the word, pop on *sentence* |
| 2 | Tension — break the word (3.1–7.6 s) | "Say: is-tah-mal-naa-hoo. Watch it fall apart." | Pill `SAY IT`; word stays big; five syllable chips `is · taʿ · mal · nā · hu` pop in across the spoken token; on *apart* the chips tumble off the frame | Remotion `word` scene; chip timing from the edge-tts word boundary of `is-tah-mal-naa-hoo`; tick at start, whoosh on *apart* |
| 3 | Reveal 1 — the root (7.6–11.5 s) | "Three letters hide inside: ayn, meem, laam." | Pill `THE ROOT`; three tiles ع م ل (right to left) stamp in on *ayn*, *meem*, *laam* with names ʿayn / mīm / lām; "to do, to work" rises after the third | Remotion `root` scene; three ticks (one per letter) + pop for the English |
| 4 | Reveal 2 — the pattern (11.5–16 s) | "Wrap them in Form Ten: is-tah-mah-la. To use." | root `ع م ل` small with a bobbing arrow ↓; اِسْتَعْمَلَ stamps in; coral pill `+ اِسْتَفْعَلَ = Form X` pops on *Form*; "istaʿmala"; "to use" on *use*; slots strip `VERB · WE · IT` lights `VERB` | Remotion `pattern` scene; tick at start, pop on *Form*, tick on *use* |
| 5 | Reveal 3 — add "we" (16–18.3 s) | "Add naa: we." | Previous word اِسْتَعْمَلَ ghosted above; اِسْتَعْمَلْنَا stamps in; coral pill `+ نَا = we`; "istaʿmalnā"; "we used"; slot `WE` lights up | Remotion `piece` scene; tick at start, pop on *we* |
| 6 | Reveal 4 — add "it" (18.3–20.6 s) | "Add hoo: it." | اِسْتَعْمَلْنَا ghosted above; اِسْتَعْمَلْنَاهُ stamps in; pill `+ هُ = it`; "istaʿmalnāhu"; "we used it"; slot `IT` lights up — all three slots coral | Remotion `piece` scene; tick at start, pop on *it* |
| 7 | Payoff — the sentence (20.6–24.2 s) | "Verb, subject, object: one word." | اِسْتَعْمَلْنَاهُ big; chips `VERB`, `WE · SUBJECT`, `IT · OBJECT` pop on each spoken word; the word shakes; a coral stamp `A WHOLE SENTENCE` slams in rotated −4° on *word* with a chime; italic "we used it" | Remotion `payoff` scene; three ticks + chime |
| 8 | Reframe — the one-line takeaway (24.2–27.9 s) | "Once you see the root, long words stop being long." | Giant ghosted ع م ل behind; Instrument Serif quote, line 1 upright, line 2 italic, each line rising on its first spoken word | Remotion `quote` scene |
| 9 | CTA (27.9–33 s) | "Learn Arabic from your lock screen — Daily Arabic, link in bio." | "Learn Arabic" (Inter) + "from your lock screen." (Instrument Serif italic, coral); a lock-screen widget card `DAILY ARABIC · طَائِرَة · ṭā'ira · airplane` pops on *Daily*; coral `Link in bio` pill + @dailyarabicapp on *link* | Remotion `cta` scene; pop + chime |

## Pipeline mapping

`data/one-word-one-sentence.json` → `pnpm reel one-word-one-sentence`:

1. `scripts/audio/tts.py` — edge-tts synthesises each scene's `voice` line to `build/<slug>/vo/*.mp3`, with word-boundary timings.
2. `scripts/audio/align.py` — faster-whisper (`base.en`) transcribes each line with word-level timestamps (cross-check stored in the timing JSON).
3. `scripts/render.mjs` — builds the scene timeline from the measured line lengths, mixes voice + bed + SFX with ffmpeg (side-chain ducked, loudnorm −16 LUFS), renders `Story` in Remotion with the timing, then applies the grade and muxes AAC audio.
4. Outputs in `renders/` (or `--out=<dir>`): `<slug>.mp4`, `<slug>-poster.jpg` (frame 0, graded), `<slug>-caption.txt` (caption + music/voice licence).
