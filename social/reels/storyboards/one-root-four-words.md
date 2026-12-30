# Storyboard — "One root, four words" (د-ر-س)

- **Format**: 1080×1920, 30 fps, ~35 s, narrated. `story` format, data file `data/one-root-four-words.json`.
- **Voices**: narration by edge-tts `en-US-AndrewMultilingualNeural` (+18 %); every Arabic word, pattern and root letter is wrapped in `[…]` in the `voice` line and stitched from the Arabic neural voice `ar-SA-HamedNeural` at word level (see `scripts/audio/tts.py`).
- **Music**: `assets/music/daily-arabic-bed.mp3` — original generated bed (CC0-dedicated), −17 dB under the voice, side-chain ducked.
- **SFX**: `assets/sfx/` tick, pop, chime, whoosh — generated in-house; a whoosh on every whip-pan.
- **Watermark**: no corner logo. Only `@dailyarabicapp`, 27 px, 40 % ink, centred ~73 % down the frame (the kit's `Watermark`).
- **Poster**: frame 0 — the hook reads as a poster when paused and stays inside the central 3:4 crop (1080×1440) that Instagram uses for the profile grid; `*-poster-3x4.jpg` is written next to it.
- **Motion kit**: kinetic type (pop / rise / underline sweep), three root tiles stamping in, the chain strip filling one word at a time, halo pulse + slow push-in, drifting coral backdrop, moving spotlight and grain, whip-pan transitions.
- **Grade**: ffmpeg warm curves + −8 % saturation + soft vignette, applied after the Remotion render.

## Storytelling pass

1. **Someone to root for** — a student the night before an Arabic test: one night, and the words don't fit in the head.
2. **Wonder what happens next** — three letters appear and fill the first of four empty slots; the viewer wants to see the rest of the chain fill.
3. **The detail that flips the expectation** — swap the vowels and the *school* becomes the *teacher*: the same letters and the same mīm, a person instead of a place.
4. **Answer one question, open the next** — every word answers "what does this pattern mean?" and opens the next empty slot. After the chain is full: how many more words does this root unlock?

## Spoken script

1. One night before your Arabic test — one root, four words.
2. Three letters: دَال، رَاء، سِين (dāl, rāʾ, sīn).
3. فَعَلَ (faʿala) — the basic verb. دَرَسَ (darasa) — he studied.
4. Add a mīm in front: مَفْعَلَة (mafʿala) — the place. مَدْرَسَة (madrasa) — a school.
5. Swap the vowels: مُفَعِّل (mufaʿʿil) — the one who does it. مُدَرِّس (mudarris) — the teacher.
6. Last: فِعَالَة (fiʿāla) — the act itself. دِرَاسَة (dirāsa) — studying.
7. Four words. You didn't memorize four — you learned one root.
8. Learn the root, and you meet four words at once.
9. Tap any word in Daily Arabic to see its root — link in bio.

## Storyboard

| # | Beat (voice cue) | Spoken line | On screen | Asset / tool |
|---|---|---|---|---|
| 1 | Hook — the stakes + the promise (0–3.7 s) | "One night before your Arabic test — one root, four words." | Question block "Your Arabic test is tomorrow. One root, four words." (coral underline sweeps on *four*); **د ر س** giant in ink with a pulsing halo; "dāl · rāʾ · sīn" | Remotion `hook` scene; tick SFX at start, pop on *four* |
| 2 | Root — three letters (3.7–6.6 s) | "Three letters: دَال، رَاء، سِين." | Three huge letters د ر س stamp in right-to-left on each spoken letter with names dāl / rāʾ / sīn; "to study" rises after the third | Remotion `root` scene; three ticks + pop |
| 3 | Word 1 — the basic verb (6.6–10.1 s) | "فَعَلَ — the basic verb. دَرَسَ — he studied." | Kicker `THE PATTERN`; pattern chip `فَعَلَ · faʿala · the basic verb` pops on فَعَلَ; **دَرَسَ** giant with halo + "darasa"; "he studied" on *studied*; chain strip: 4 dashed slots, slot 1 pops coral (`دَرَسَ · he studied`) | Remotion `chain` kind (`landed: 1`); tick + 2 pops; Arabic voice for both words |
| 4 | Word 2 — the place (10.1–14.9 s) | "Add a mīm in front: مَفْعَلَة — the place. مَدْرَسَة — a school." | Kicker `THE PLACE`; chip `مَفْعَلَة · mafʿala · the place of`; **مَدْرَسَة** giant, "madrasa"; "a school" on *school*; slot 2 pops (`مَدْرَسَة · school`) | Remotion `chain` (`landed: 2`) |
| 5 | Word 3 — the twist (14.9–19.8 s) | "Swap the vowels: مُفَعِّل — the one who does it. مُدَرِّس — the teacher." | Kicker `THE ONE WHO`; chip `مُفَعِّل · mufaʿʿil · the one who does`; **مُدَرِّس** giant, "mudarris"; "the teacher" on *teacher*; slot 3 pops (`مُدَرِّس · teacher`) | Remotion `chain` (`landed: 3`) |
| 6 | Word 4 — the act itself (19.8–24.2 s) | "Last: فِعَالَة — the act itself. دِرَاسَة — studying." | Kicker `THE ACT ITSELF`; chip `فِعَالَة · fiʿāla · the act of doing`; **دِرَاسَة** giant, "dirāsa"; "studying" on *studying*; the last slot pops — the chain is complete, chime | Remotion `chain` (`landed: 4`); tick, pop, chime |
| 7 | Payoff — the root beat the four (24.2–27.6 s) | "Four words. You didn't memorize four — you learned one root." | Hero flips back to **د ر س** (halo, breathing); the four cards pop in one by one; a coral stamp `ONE ROOT · FOUR WORDS` slams in rotated −4° on *root* with a chime and a shake | Remotion `chain` (`landed: 4`, `stamp`); tick + chime |
| 8 | Reframe — the takeaway (27.6–30.3 s) | "Learn the root, and you meet four words at once." | Giant ghosted د ر س behind; Instrument Serif quote in three lines, each rising on its first spoken word | Remotion `quote` scene |
| 9 | CTA (30.3–34.7 s) | "Tap any word in Daily Arabic to see its root — link in bio." | "Tap any word" / "to see its root."; app widget pops on *Daily* showing دَرَسَ (darasa · root د ر س); coral `Link in bio` pill pops on *link*; @dailyarabicapp | Remotion `cta` scene; pop + chime |

## Pipeline mapping

`data/one-root-four-words.json` → `pnpm reel one-root-four-words --out="C:/Users/dinas/.capy/artifacts/captain-captain-of-social-media/renders/DAIL-12"`:

1. `scripts/audio/tts.py` — edge-tts synthesises each scene; `[…]` spans are spoken by `voice.arabicName` (ar-SA-HamedNeural) and concatenated into one line WAV with shifted word boundaries.
2. `scripts/audio/align.py` — faster-whisper (`base.en`) transcribes each line with word timestamps (independent cross-check in the timing JSON).
3. `scripts/render.mjs` — scene timeline from measured line lengths, ffmpeg mix (voice + ducked bed + SFX, loudnorm −16 LUFS), Remotion `Story` render (new `chain` kind in `StoryScenes.tsx` / `types.ts`), warm grade, AAC mux, poster + 3:4 crop, caption.
4. Outputs in `renders/DAIL-12`: `one-root-four-words.mp4`, `one-root-four-words-poster.jpg`, `one-root-four-words-poster-3x4.jpg`, `one-root-four-words-caption.txt`.
