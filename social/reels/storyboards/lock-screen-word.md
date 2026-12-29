# Storyboard — "The Word on Your Lock Screen" (طَائِرَة)

- **Format**: 1080×1920, 30 fps, ~31 s, narrated. `story` format, data file `data/lock-screen-word.json`.
- **Voice**: edge-tts `en-US-GuyNeural` at +20 %; Arabic words (طَائِرَة، فَاعِلَة، طَائِرَات، الطَّائِرَةُ سَرِيعَةٌ) are synthesized by the Arabic neural voice `ar-SA-HamedNeural` and stitched into the line at word level (`parts` in the data file), so the pronunciation is native.
- **Music**: `assets/music/daily-arabic-bed.mp3` — original generated bed (CC0-dedicated), −17 dB under the voice, side-chain ducked.
- **SFX**: `assets/sfx/` tick, pop, chime, whoosh (whoosh auto on every whip-pan).
- **Chrome**: no corner logo — only `@dailyarabicapp` faded and centred at 75 % height (`chrome: "watermark"`).
- **Poster**: frame 0 — the hook is designed as a thumbnail: `96× A DAY` pill, طَائِرَة in coral, "What if one of those checks taught you Arabic?".
- **Motion kit**: phone lock-screen mock-up whose widget word cycles on each "check" (qahwa → madrasa → ṭā'ira), root tiles stamping in, pattern + word, sound-plural add, glossed sentence, serif reframe; whip-pan transitions; halo pulse; drifting coral backdrop; film grain in the grade.
- **Grade**: ffmpeg warm curves + −8 % saturation + soft vignette + fine grain, applied after the Remotion render.

## Storytelling rewrite (workflow.md, 2026-12-29)

1. **Someone to root for, what they lose, the clock**: the viewer — *you* — with 96 phone checks a day (≈ 35,000 a year) that teach you nothing; the reel turns the time you already waste into the lesson, today.
2. **Make them wonder what happens next**: the hook question ("What if one of those checks taught you Arabic?") is answered by the next check — and the moment the word appears, the next question opens: *what is hiding inside طَائِرَة?*
3. **A real, specific detail that flips the expectation**: there is no "plane" inside طَائِرَة — only three letters, ط-ي-ر ("to fly"), wearing one pattern, فَاعِلَة ("one who does"). The word literally says *the flying one* (a flyer).
4. **Answer one question, open the next**: root → "so where's the rest?" → pattern → "can it grow?" → plural طَائِرَات → "can you say something with it?" → sentence الطَّائِرَةُ سَرِيعَةٌ → "and how much effort did that take?" → *No lessons. No app to open. Just one word a day.*

## Spoken script

1. You check your phone 96 times a day. What if one of those checks taught you Arabic?
2. Check your phone. طَائِرَة. New word, every day.
3. Three letters: taa, yaa, raa — to fly.
4. Pattern فَاعِلَة: one who does. A flyer: an airplane.
5. طَائِرَات. Airplanes.
6. A sentence: الطَّائِرَةُ سَرِيعَةٌ. The airplane is fast.
7. No lessons. No app to open. Just one word a day.
8. Learn Arabic from your lock screen — Daily Arabic, link in bio.

## Storyboard

| # | Beat (voice cue) | Spoken line | On screen | Asset / tool |
|---|---|---|---|---|
| 1 | Hook — the scroll-stopping question (0–4.9 s) | "You check your phone 96 times a day. What if one of those checks taught you Arabic?" | Pill `96× A DAY`; طَائِرَة huge in coral with pulsing halo; "ṭā'ira"; "What if one of those checks taught you Arabic?" underlined on *Arabic* | Remotion `hook` scene; tick + pop SFX |
| 2 | Product proof — the lock screen (4.9–8.5 s) | "Check your phone. طَائِرَة. New word, every day." | Phone lock screen slides up: 9:41, Monday December 29; cream Daily Arabic widget `WORD OF THE DAY` cycles قَهْوَة qahwa · coffee → مَدْرَسَة madrasa · school (on *phone*) → طَائِرَة ṭā'ira · airplane (on the Arabic word), each swap a wake-flash + bounce; pill `ON YOUR LOCK SCREEN` | New Remotion `lockscreen` scene (phone mock-up, animated glow, drifting wallpaper); tick + pop SFX; ar-SA voice for طَائِرَة |
| 3 | Reveal 1 — the root (8.5–11.4 s) | "Three letters: taa, yaa, raa — to fly." | Pill `THE ROOT`; tiles ط ي ر stamp in right-to-left on *taa*, *yaa*, *raa* with names ṭāʾ / yāʾ / rāʾ; "to fly" rises on *fly* | Remotion `root` scene; three ticks + pop |
| 4 | Reveal 2 — the pattern (11.4–16.5 s) | "Pattern فَاعِلَة: one who does. A flyer: an airplane." | Pill `THE PATTERN`; root ط ي ر with bobbing arrow ↓ onto طَائِرَة; coral pill `+ فَاعِلَة = one who does (f.)` pops on the Arabic word; "ṭā'ira"; "a flyer → airplane" on *flyer* | Remotion `pattern` scene; pop + tick; ar-SA voice for فَاعِلَة |
| 5 | Reveal 3 — the plural (16.5–19.6 s) | "طَائِرَات. Airplanes." | Pill `MAKE IT PLURAL`; ghosted طَائِرَة above; طَائِرَات stamps in; coral pill `+ ات = plural (‑āt)`; "ṭā'irāt"; "airplanes" on *airplanes* | Remotion `piece` scene; pop; ar-SA voice for طَائِرَات |
| 6 | Reveal 4 — the sentence (19.6–23.9 s) | "A sentence: الطَّائِرَةُ سَرِيعَةٌ. The airplane is fast." | Pill `THE SENTENCE`; الطَّائِرَةُ سَرِيعَةٌ in large Naskh with harakat; translit "aṭ-ṭā'iratu sarīʿatun"; gloss chips `الطَّائِرَةُ = the airplane` on *airplane* and `سَرِيعَةٌ = fast` on *fast*; "The airplane is fast." | Remotion `example` scene with gloss chips; tick + pop; ar-SA voice for the sentence |
| 7 | Payoff / reframe (23.9–28.5 s) | "No lessons. No app to open. Just one word a day." | Ghosted ط ي ر behind; three Instrument Serif lines rising on their first spoken word — "No lessons." / *"No app to open."* / "Just one word a day." — chime on *day* | Remotion `quote` scene; chime |
| 8 | CTA (28.5–32.5 s) | "Learn Arabic from your lock screen — Daily Arabic, link in bio." | "Learn Arabic" (Inter) + "from your lock screen." (Instrument Serif italic, coral); lock-screen widget card `DAILY ARABIC · طَائِرَة · ṭā'ira · airplane` pops on *Daily*; coral `Link in bio` pill on *link*; `@dailyarabicapp` watermark centred at 75 % | Remotion `cta` scene; pop + chime |

## Pipeline mapping

`data/lock-screen-word.json` → `pnpm reel lock-screen-word --out="C:/Users/dinas/.capy/artifacts/captain-captain-of-social-media/renders/DAIL-9"`:

1. `scripts/audio/tts.py` — edge-tts synthesises each scene's line (stitching mixed-voice `parts` for the Arabic words, each part trimmed to its last word boundary), with word-boundary timings.
2. `scripts/audio/align.py` — faster-whisper (`base.en`) cross-check timings.
3. `scripts/render.mjs` — timeline from measured line lengths, ffmpeg mix (voice + ducked bed + SFX, loudnorm −16 LUFS), Remotion `Story` render, grade + grain, AAC mux, poster, caption.
