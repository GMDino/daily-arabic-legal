# Storyboard — "Three Arabic Words English Can't Translate" (غُرْبَة · حَسْرَة · سَحَر)

- **Format**: 1080×1920, 30 fps, ~32 s, narrated. `story` format, data file `data/three-words-no-english.json`.
- **Voice**: edge-tts `en-US-AvaMultilingualNeural` (English narration) + `ar-SA-ZariyahNeural` (the three Arabic hero words, bracketed `[غُرْبَة]` in each scene's voice line so the kit speaks them with the Arabic neural voice).
- **Music**: `assets/music/daily-arabic-bed.mp3` — original generated bed (CC0-dedicated), −17 dB under the voice, side-chain ducked.
- **SFX**: `assets/sfx/` tick, pop, chime, whoosh — generated in-house.
- **Watermark**: no corner logo — the kit's default faded, horizontally centred `@dailyarabicapp` at ~75 % down the frame.
- **Poster**: frame 92 (highest-scoring hook frame after the underline sweep) — all three words stacked + the hook line, reads as a poster when paused.
- **Motion**: teaser rows pop and bob with a cycling highlight, halo breathing behind every hero word, underline sweep, drifting coral backdrop, whip-pan transitions.
- **Grade**: ffmpeg warm curves + −8 % saturation + soft vignette (kit default).

## Storytelling rewrite (4 steps, facts kept)

Raw: three untranslatable words with one-line glosses and a CTA.

1. **Someone to root for — what they could lose, how much time they have.** The viewer; the feeling they have carried for months with no English name for it. Line 2: *"The longer you're away, the heavier it gets."* The hook warns: *"By the last one, you'll want them in your language."*
2. **Wonder what happens next.** Hook ends on *"you'll want them in your language"*; each word closes one question and the pill (`WORD 1 OF 3` → `WORD 2 OF 3` → `WORD 3 OF 3`) plus the *"The Qur'an uses it…" / "The Qur'an singles out…"* turn opens the next.
3. **Real, specific detail that changes what they expect.** حَسْرَة is the Qur'anic word for regret that arrives too late; سَحَر is the hour the Qur'an singles out for those who wake to ask forgiveness.
4. **Answer one question, open the next.** Hook → غربة → حسرة → سحر → *"One word can hold a whole feeling."* → CTA.

Test: first two lines read aloud — *"Three Arabic words English can't translate. By the last one, you'll want them in your language."* → which three, and what makes the last one hit?

## Spoken script

1. Three Arabic words English can't translate. By the last one, you'll want them in your language.
2. غُرْبَة. Ghurba — the ache of being far from home. The longer you're away, the heavier it gets.
3. حَسْرَة. Hasra — deep regret over something lost. The Qur'an uses it for regret that comes too late.
4. سَحَر. Sahar — the hour before dawn, when people make du'ā'. The Qur'an singles out those who wake for it.
5. One word can hold a whole feeling.
6. Learn Arabic from your lock screen — Daily Arabic, link in bio.

## Storyboard

| # | Beat (voice cue) | Spoken line | On screen | Asset / tool |
|---|---|---|---|---|
| 1 | Hook — three words, one warning (0–4 s) | "Three Arabic words English can't translate. By the last one, you'll want them in your language." | Pill `THREE WORDS`; the three words stacked huge in ink — غُرْبَة / حَسْرَة / سَحَر — popping in on *Three / Arabic / words*, bobbing with a cycling highlight; "English can't translate." in bold ink with a coral underline sweeping on *translate* | New Remotion `teaser` scene; three ticks + pop. Poster frame 92. |
| 2 | Word 1 — غُرْبَة (4–9.5 s) | "غُرْبَة. Ghurba — the ache of being far from home. The longer you're away, the heavier it gets." | Pill `WORD 1 OF 3`; the gloss "the ache of being far from home." with underline on *home*; غُرْبَة giant in ink over a pulsing halo; `ghurba` in coral under it | Remotion `hook` scene; Arabic voice (`ar-SA-ZariyahNeural`) then English voice; tick on the word, pop on *home* |
| 3 | Word 2 — حَسْرَة (9.5–15 s) | "حَسْرَة. Hasra — deep regret over something lost. The Qur'an uses it for regret that comes too late." | Pill `WORD 2 OF 3`; "deep regret over something lost." with underline on *lost*; حَسْرَة giant in ink over a halo; `ḥasra` | Remotion `hook` scene; tick + pop |
| 4 | Word 3 — سَحَر (15–21 s) | "سَحَر. Sahar — the hour before dawn, when people make du'ā'. The Qur'an singles out those who wake for it." | Pill `WORD 3 OF 3`; "the hour before dawn, when people make du'āʾ." with underline on *dawn*; سَحَر giant in ink over a halo; `saḥar` | Remotion `hook` scene; tick + pop |
| 5 | Payoff (21–24 s) | "One word can hold a whole feeling." | Instrument Serif quote, line 1 upright, line 2 italic, each rising on its first spoken word; ghosted غُرْبَة behind | Remotion `quote` scene |
| 6 | CTA (24–31 s) | "Learn Arabic from your lock screen — Daily Arabic, link in bio." | "Learn Arabic" (Inter) + "from your lock screen." (Instrument Serif italic, coral); lock-screen widget card `DAILY ARABIC · غُرْبَة · ghurba · homesickness` pops on *Daily*; coral `Link in bio` pill pops on *link* | Remotion `cta` scene; pop + chime |

## Pipeline mapping

`data/three-words-no-english.json` → `pnpm reel three-words-no-english --out="C:/Users/dinas/.capy/artifacts/captain-captain-of-social-media/renders/DAIL-11"`:

1. `scripts/audio/tts.py` — edge-tts synthesises every scene; text in `[brackets]` is spoken by the Arabic neural voice (`voice.arabicName`) and stitched into the scene line, word boundaries re-based.
2. `scripts/audio/align.py` — faster-whisper (`base.en`) cross-check timings.
3. `scripts/render.mjs` — timeline from measured line lengths, ffmpeg mix (voice + ducked bed + SFX, loudnorm −16 LUFS), Remotion `Story` (whip pans, watermark chrome), grade + AAC mux.
4. Outputs: `three-words-no-english.mp4`, `-poster.jpg`, `-caption.txt`.
