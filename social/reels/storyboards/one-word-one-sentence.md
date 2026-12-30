# Storyboard — "Why does this word mean “we used it”?" (اِسْتَعْمَلْنَاهُ)

- **Format**: 1080×1920, 30 fps, ~33 s, narrated. `story` format, data file `data/one-word-one-sentence.json`.
- **Voice**: edge-tts multilingual narrator `en-US-AndrewMultilingualNeural` (+12 %) for the English, with every Arabic word spoken by the native voice `ar-SA-HamedNeural` — Arabic words are bracketed in the `voice` text (`[اِسْتَعْمَلْنَاهُ]`) and stitched at word level in the pipeline.
- **Music**: `assets/music/daily-arabic-bed.mp3` — original generated bed (no third-party samples, CC0-dedicated), −17 dB under the voice, side-chain ducked.
- **SFX**: `assets/sfx/` tick, pop, chime, whoosh — generated in-house.
- **Cover**: frame 0, designed as a poster (question + huge word, title inside the central 3:4 grid crop). `<slug>-poster-3x4.jpg` is written alongside for the profile grid; `--auto-poster` scores frames (sharpness 45 %, brightness 35 %, contrast 20 %) instead.
- **Visual rules**: no corner logo. Only a faded, centred `@dailyarabicapp` watermark at ~75 % down. One hero per scene (the Arabic word, huge, ink on cream); supporting type is quiet. Animated backdrop: drifting gradient, moving spotlight, film grain, floating coral shapes; slow push-in per scene; whip-pan transitions on every boundary.
- **Grade**: ffmpeg warm curves + −8 % saturation + soft vignette, applied after the Remotion render.

## Storytelling rewrite (workflow.md → Storytelling rewrite)

1. **Someone to root for / what they could lose / how much time**: the learner who has stared at a long Arabic word and quit — "Long words make you want to quit. Give me thirty seconds."
2. **Make them wonder what happens next**: "Find the root hiding inside…", then "Who used it?", "And what was used?"
3. **A real, specific detail that changes expectations**: the last letter هُ is the entire word "it" — and three root letters plus a pattern plus two suffixes fold a whole sentence into one word.
4. **Answer one question, open the next**: root → "to do, to work" → pattern → "to use" → who used it? → what was used? → payoff "A WHOLE SENTENCE".

Hook test: "This Arabic word, اِسْتَعْمَلْنَاهُ, means 'we used it'. Why?" → the question you want answered is *why does one word mean a whole sentence?*

## Spoken script (brackets = Arabic voice)

1. This Arabic word, [اِسْتَعْمَلْنَاهُ], means “we used it”. Why?
2. Long words make you want to quit. Give me thirty seconds.
3. Find the root hiding inside: [عين، ميم، لام]. To do, to work.
4. Form Ten turns it into [اِسْتَعْمَلَ]: to use.
5. Who used it? Add [نَا]: we.
6. And what was used? One letter, [هُ]: it.
7. Verb, subject, object: one word. [اِسْتَعْمَلْنَاهُ].
8. Once you see the root, long words stop being long.
9. Learn Arabic from your lock screen — Daily Arabic, link in bio.

## Storyboard

| # | Beat (voice cue) | Spoken line | On screen | Asset / tool |
|---|---|---|---|---|
| 1 | Hook — the question (0–4.3 s) | "This Arabic word, اِسْتَعْمَلْنَاهُ, means “we used it”. Why?" | Poster frame: question "Why does this word mean “we used it”?" (Inter 700), the word اِسْتَعْمَلْنَاهُ huge in ink with a pulsing coral halo, "istaʿmalnāhu" in coral; the question underlines on *used* | Remotion `hook` scene; tick SFX on the word, pop on *used*; slow breath + zoom |
| 2 | Tension — the stake and the clock (4.3–7.6 s) | "Long words make you want to quit. Give me thirty seconds." | Word huge; five syllable chips `is · taʿ · mal · nā · hu` pop across the line; a thin "30 SECONDS" bar drains to zero | Remotion `word` scene with `note`; chip timing from the voice span; tick at start |
| 3 | Reveal 1 — the root (7.6–12.3 s) | "Find the root hiding inside: عين، ميم، لام. To do, to work." | Three giant letters ع م ل (RTL) stamp in on each spoken letter name, with ʿayn / mīm / lām in coral beneath; "to do, to work" rises on *To* | `root` scene; cue words are the Arabic boundary tokens عين / ميم / لام; three ticks + pop |
| 4 | Reveal 2 — the pattern (12.3–16.3 s) | "Form Ten turns it into اِسْتَعْمَلَ: to use." | Small root ع م ل with a bobbing coral arrow ↓; اِسْتَعْمَلَ huge; "istaʿmala"; coral pill `+ اِسْتَفْعَلَ = Form Ten` pops on *Form*; "to use" on *use*; quiet slots strip lights `VERB` | `pattern` scene; tick, pop, tick |
| 5 | Reveal 3 — who used it (16.3–18.8 s) | "Who used it? Add نَا: we." | Ghosted previous word; اِسْتَعْمَلْنَا huge; "istaʿmalnā"; coral pill `+ نَا = we`; "we used"; slot `WE` lights | `piece` scene; tick + pop on *we* |
| 6 | Reveal 4 — what was used (18.8–21.6 s) | "And what was used? One letter, هُ: it." | اِسْتَعْمَلْنَا ghosted; اِسْتَعْمَلْنَاهُ huge; coral pill `+ هُ = it`; "we used it"; all three slots coral | `piece` scene; tick + pop on *it* |
| 7 | Payoff — a sentence in one word (21.6–25.8 s) | "Verb, subject, object: one word. اِسْتَعْمَلْنَاهُ." | Word huge; chips `VERB`, `WE · SUBJECT`, `IT · OBJECT` pop on each spoken word; the word shakes and a tilted coral stamp `A WHOLE SENTENCE` slams in on *word* with a chime; italic "we used it" | `payoff` scene; ticks ×3 + chime; the word is then spoken again by the Arabic voice |
| 8 | Reframe (25.8–29.2 s) | "Once you see the root, long words stop being long." | Instrument Serif quote (line 1 upright, line 2 italic) over giant ghosted ع م ل; lines rise on their first spoken word | `quote` scene |
| 9 | CTA (29.2–33.2 s) | "Learn Arabic from your lock screen — Daily Arabic, link in bio." | "Learn Arabic" + serif italic "from your lock screen."; lock-screen widget card (DAILY ARABIC · طَائِرَة · ṭā'ira · airplane) pops on *Daily*; coral "Link in bio" pill on *link* | `cta` scene; pop + chime; watermark visible |

## Pipeline

`data/one-word-one-sentence.json` → `pnpm reel one-word-one-sentence`:

1. `scripts/audio/tts.py` — edge-tts synthesises each segment (English narrator, bracketed Arabic words in the Arabic voice), trims segment silences and concatenates to one WAV per line, with word-boundary timings.
2. `scripts/audio/align.py` — faster-whisper (`base.en`) transcribes each line with word timestamps (cross-check stored in the timing JSON).
3. `scripts/render.mjs` — builds the scene timeline from measured lines, mixes voice + bed + SFX (side-chain ducked, loudnorm −16 LUFS), renders `Story` in Remotion with the timing, applies the grade and muxes AAC, then writes the poster + 3:4 crop + caption.
4. Outputs in `renders/` (or `--out=<dir>`): `<slug>.mp4`, `<slug>-poster.jpg`, `<slug>-poster-3x4.jpg`, `<slug>-caption.txt` (caption + voice/music licence).
