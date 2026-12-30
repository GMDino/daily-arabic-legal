# Storyboard — "The Word on Your Lock Screen" (طَائِرَة)

- **Format**: 1080×1920, 30 fps, ~29 s, narrated. `story` format, data file `data/lock-screen-word.json`.
- **Voice**: edge-tts `en-US-AndrewMultilingualNeural` at +16 %; Arabic words (طَائِرَة، طَاء يَاء رَاء، فَاعِلَة، طَائِرَات، الطَّائِرَةُ سَرِيعَةٌ) are wrapped in `[square brackets]` in the `voice` text and spoken by `ar-SA-HamedNeural`, stitched at word level by `scripts/audio/tts.py`.
- **Music**: `assets/music/daily-arabic-bed.mp3` — original generated bed (CC0-dedicated), −17 dB under the voice, side-chain ducked.
- **SFX**: `assets/sfx/` tick, pop, chime, whoosh (whoosh auto on every whip-pan).
- **Chrome**: kit default — no corner logo; `@dailyarabicapp` faded and centred at 75 % height.
- **Poster**: frame 0 — the hook question over the huge Arabic word (thumbnail-ready).
- **Motion kit**: phone lock-screen mock-up whose widget word cycles on each "check" (qahwa → madrasa → ṭā'ira), root letters stamping in, pattern + word, sound-plural add, glossed sentence, serif reframe; whip-pan transitions; halo pulse; drifting coral backdrop with grain.
- **Grade**: ffmpeg warm curves + −8 % saturation + soft vignette, applied after the Remotion render.

## Storytelling rewrite (workflow.md, 2026-12-29)

1. **Someone to root for, what they lose, the clock**: the viewer — *you* — with 96 phone checks a day (≈ 35,000 a year) that teach you nothing; the reel turns the time you already waste into the lesson, today.
2. **Make them wonder what happens next**: the hook question ("What if one of those checks taught you Arabic?") is answered by the next check — and the moment the word appears, the next question opens: *what is hiding inside طَائِرَة?*
3. **A real, specific detail that flips the expectation**: there is no "plane" inside طَائِرَة — only three letters, ط-ي-ر ("to fly"), wearing one pattern, فَاعِلَة ("one who does"). The word literally says *the flying one* (a flyer).
4. **Answer one question, open the next**: root → "so where's the rest?" → pattern → "can it grow?" → plural طَائِرَات → "can you say something with it?" → sentence الطَّائِرَةُ سَرِيعَةٌ → "and how much effort did that take?" → *No lessons. No app to open. Just one word a day.*

## Spoken script

1. You check your phone 96 times a day. What if one of those checks taught you Arabic?
2. Check your phone. [طَائِرَة]. New word, every day.
3. Three letters: [طَاء، يَاء، رَاء]. To fly.
4. Pattern [فَاعِلَة]: one who does. A flyer: an airplane.
5. [طَائِرَات]. Airplanes.
6. A sentence: [الطَّائِرَةُ سَرِيعَةٌ]. The airplane is fast.
7. No lessons. No app to open. Just one word a day.
8. Learn Arabic from your lock screen — Daily Arabic, link in bio.

## Storyboard

| # | Beat (voice cue) | Spoken line | On screen | Asset / tool |
|---|---|---|---|---|
| 1 | Hook — the scroll-stopping question (0–4.2 s) | "You check your phone 96 times a day. What if one of those checks taught you Arabic?" | The question in bold Inter with a coral underline sweeping on *Arabic*; طَائِرَة huge in ink with a pulsing halo; "ṭā'ira" | Remotion `hook` scene; tick + pop SFX |
| 2 | Product proof — the lock screen (4.2–7.1 s) | "Check your phone. [طَائِرَة]. New word, every day." | Phone lock screen slides up: 9:41, Monday December 29; cream Daily Arabic widget `WORD OF THE DAY` cycles قَهْوَة qahwa · coffee → مَدْرَسَة madrasa · school (on *phone*) → طَائِرَة ṭā'ira · airplane (on the Arabic word), each swap a wake-flash + bounce; kicker `ON YOUR LOCK SCREEN` | Remotion `lockscreen` scene (phone mock-up, animated glow, drifting wallpaper); tick + pop SFX; ar-SA voice for طَائِرَة |
| 3 | Reveal 1 — the root (7.1–10.9 s) | "Three letters: [طَاء، يَاء، رَاء]. To fly." | Kicker `THE ROOT`; giant letters ط ي ر (right to left) stamp in on *ṭāʾ*, *yāʾ*, *rāʾ* with names beneath; "to fly" rises on *fly* | Remotion `root` scene; three ticks + pop; ar-SA voice for the letter names |
| 4 | Reveal 2 — the pattern (10.9–15.1 s) | "Pattern [فَاعِلَة]: one who does. A flyer: an airplane." | Kicker `THE PATTERN`; root ط ي ر with bobbing arrow ↓ onto طَائِرَة; coral pill `+ فَاعِلَة = one who does (f.)` pops on the Arabic word; "ṭā'ira"; "a flyer → airplane" on *flyer* | Remotion `pattern` scene; pop + tick; ar-SA voice for فَاعِلَة |
| 5 | Reveal 3 — the plural (15.1–16.9 s) | "[طَائِرَات]. Airplanes." | Kicker `MAKE IT PLURAL`; ghosted طَائِرَة above; طَائِرَات stamps in; coral pill `+ ات = plural (‑āt)`; "ṭā'irāt"; "airplanes" on *airplanes* | Remotion `piece` scene; pop; ar-SA voice for طَائِرَات |
| 6 | Reveal 4 — the sentence (16.9–20.9 s) | "A sentence: [الطَّائِرَةُ سَرِيعَةٌ]. The airplane is fast." | Kicker `THE SENTENCE`; الطَّائِرَةُ سَرِيعَةٌ in large Naskh with harakat; translit "aṭ-ṭā'iratu sarīʿatun"; gloss chips `الطَّائِرَةُ = the airplane` on *airplane* and `سَرِيعَةٌ = fast` on *fast*; "The airplane is fast." | Remotion `example` scene with gloss chips; tick + pop; ar-SA voice for the sentence |
| 7 | Payoff / reframe (20.9–24.1 s) | "No lessons. No app to open. Just one word a day." | Ghosted ط ي ر behind; three Instrument Serif lines rising on their first spoken word — "No lessons." / *"No app to open."* / "Just one word a day." — chime on *day* | Remotion `quote` scene; chime |
| 8 | CTA (24.1–27.8 s) | "Learn Arabic from your lock screen — Daily Arabic, link in bio." | "Learn Arabic" (Inter) + "from your lock screen." (Instrument Serif italic, coral); lock-screen widget card `DAILY ARABIC · طَائِرَة · ṭā'ira · airplane` pops on *Daily*; coral `Link in bio` pill on *link*; `@dailyarabicapp` watermark centred at 75 % | Remotion `cta` scene; pop + chime |

## Pipeline mapping

`data/lock-screen-word.json` → `pnpm reel lock-screen-word --out="C:/Users/dinas/.capy/artifacts/captain-captain-of-social-media/renders/DAIL-9"`:

1. `scripts/audio/tts.py` — edge-tts synthesises each scene's line (bracketed Arabic spans by `ar-SA-HamedNeural`, the rest by the multilingual narrator, trimmed to word boundaries and stitched), with word-boundary timings.
2. `scripts/audio/align.py` — faster-whisper (`base.en`) cross-check timings.
3. `scripts/render.mjs` — timeline from measured line lengths, ffmpeg mix (voice + ducked bed + SFX, loudnorm −16 LUFS), Remotion `Story` render, grade, AAC mux, poster (+ 3:4 cover crop), caption.
