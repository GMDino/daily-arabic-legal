# Storyboard — "One root, four words" (د-ر-س)

- **Format**: 1080×1920, 30 fps, ~30 s, narrated. `story` format, data file `data/one-root-four-words.json`.
- **Voices**: narration by edge-tts `en-US-AndrewMultilingualNeural` (+14 %, the multilingual neural voice — it reads the Arabic script natively); the four target words (دَرَسَ، مَدْرَسَة، مُدَرِّس، دِرَاسَة) are stitched in from the Arabic neural voice `ar-SA-HamedNeural`, word by word, at the exact point in the line.
- **Music**: `assets/music/daily-arabic-bed.mp3` — original generated bed (CC0-dedicated), −17 dB under the voice, side-chain ducked.
- **SFX**: `assets/sfx/` tick, pop, chime, whoosh — generated in-house; a whoosh on every whip-pan.
- **Watermark**: no corner logo. Only `@dailyarabicapp`, 30 px, ~38 % ink, centred at 75 % of the frame height.
- **Poster**: frame 0 — the hook reads as a poster when paused and stays inside the central 3:4 crop (1080×1440) that Instagram uses for the profile grid.
- **Motion kit**: kinetic type (pop / rise / underline sweep), three root tiles stamping in, the chain strip filling one word at a time, halo pulse + drifting coral backdrop + floating shapes (never a still card), whip-pan transitions.
- **Grade**: ffmpeg warm curves + −8 % saturation + soft vignette, applied after the Remotion render.

## Storytelling pass

1. **Someone to root for** — a student the night before an Arabic test: one night, and the words don't fit in the head.
2. **Wonder what happens next** — three letters appear; the viewer wants to see the words fall out of them.
3. **The detail that flips the expectation** — swap the vowels and the *school* becomes the *teacher*: same letters, same mīm, a person instead of a place.
4. **Answer one question, open the next** — each word lands and the chain fills one slot; what fills the last slot? After the chain is full: how many other words does this root unlock?

## Spoken script

1. One night before your Arabic test — one root, four words.
2. Three letters: dāl, rā, sīn.
3. Pattern one: دَرَسَ — he studied.
4. Add a mīm in front and it means the place of: مَدْرَسَة — a school.
5. Swap the vowels, and the place becomes a person: مُدَرِّس — the teacher.
6. Last one — fiʿāla, the act itself: دِرَاسَة — studying.
7. Four words. You didn't memorize four — you learned one root.
8. Learn the root, and you meet four words at once.
9. Tap any word in Daily Arabic to see its root — link in bio.

## Storyboard

| # | Beat (voice cue) | Spoken line | On screen | Asset / tool |
|---|---|---|---|---|
| 1 | Hook — the stakes + the promise (0–3.4 s) | "One night before your Arabic test — one root, four words." | Pill `ONE ROOT`; **د ر س** giant in coral with a pulsing halo; "dāl · rāʾ · sīn"; "Four words." with a coral underline sweeping in on *four* | Remotion `hook` scene; tick SFX at start, pop on *four*; watermark replaces the old top bar |
| 2 | Root — three letters (3.4–5.6 s) | "Three letters: dāl, rā, sīn." | Pill `THREE LETTERS`; three cream tiles stamp in right-to-left on *dāl*, *rā*, *sīn* with their names; "to study" rises after the third | Remotion `root` scene; three ticks + pop |
| 3 | Word 1 — the basic verb (5.6–8.2 s) | "Pattern one: دَرَسَ — he studied." | Pattern chip `فَعَلَ · faʿala · the basic verb` pops on *one*; **دَرَسَ** stamps in with halo + "darasa"; "he studied" on *studied*; chain strip appears with 4 empty dashed slots, slot 1 fills coral (`دَرَسَ · he studied`) | Remotion `chain` scene (new kind, `landed: 1`); tick + pop; Arabic word from `ar-SA-HamedNeural` |
| 4 | Word 2 — the place (8.2–12.4 s) | "Add a mīm in front and it means the place of: مَدْرَسَة — a school." | Pattern chip `مَفْعَلَة · mafʿala · the place of`; **مَدْرَسَة** giant, "madrasa"; "a school" on *school*; slot 1 stays lit, slot 2 pops coral (`مَدْرَسَة · school`) | Remotion `chain` scene (`landed: 2`); tick + pop |
| 5 | Word 3 — the twist (12.4–16 s) | "Swap the vowels, and the place becomes a person: مُدَرِّس — the teacher." | Pattern chip `مُفَعِّل · mufaʿʿil · the one who does`; **مُدَرِّس** giant, "mudarris"; "the teacher" on *teacher*; slot 3 lights coral (`مُدَرِّس · teacher`) | Remotion `chain` scene (`landed: 3`); tick + pop |
| 6 | Word 4 — the act itself (16–19 s) | "Last one — fiʿāla, the act itself: دِرَاسَة — studying." | Pattern chip `فِعَالَة · fiʿāla · the act itself`; **دِرَاسَة** giant, "dirāsa"; "studying" on *studying*; the last slot fills — the chain is complete | Remotion `chain` scene (`landed: 4`); tick + pop + chime |
| 7 | Payoff — the root beat the four (19–23 s) | "Four words. You didn't memorize four — you learned one root." | Hero flips back to **د ر س** (coral, halo); the full chain glows below, the four cards pop in one by one; a coral stamp `ONE ROOT · FOUR WORDS` slams in rotated −4° on *root* with a chime | Remotion `chain` scene (`landed: 4`, `stamp`); chime + pop |
| 8 | Reframe — the takeaway (23–26 s) | "Learn the root, and you meet four words at once." | Giant ghosted د ر س behind; Instrument Serif quote in three lines, each rising on its first spoken word | Remotion `quote` scene |
| 9 | CTA (26–30 s) | "Tap any word in Daily Arabic to see its root — link in bio." | "Tap any word" / "to see its root."; app widget pops on *Daily* showing دَرَسَ → root د ر س; coral `Link in bio` pill on *link*; @dailyarabicapp | Remotion `cta` scene; pop + chime |

## Pipeline mapping

`data/one-root-four-words.json` → `pnpm reel one-root-four-words --out="C:/Users/dinas/.capy/artifacts/captain-captain-of-social-media/renders/DAIL-12"`:

1. `scripts/audio/tts.py` — edge-tts synthesises each scene; a scene can carry `voiceParts: [{text, voice?, rate?}]`, so the four Arabic words are synthesised separately with `ar-SA-HamedNeural` and concatenated back into the line with their word boundaries shifted.
2. `scripts/audio/align.py` — faster-whisper (`base.en`) transcribes each line with word timestamps (independent cross-check stored in the timing JSON).
3. `scripts/render.mjs` — scene timeline from measured line lengths, ffmpeg mix (voice + ducked bed + SFX, loudnorm −16 LUFS), Remotion `Story` render (new `chain` kind in `StoryScenes.tsx`), warm grade, AAC mux, poster, caption.
4. Outputs: `one-root-four-words.mp4`, `one-root-four-words-poster.jpg` (frame 0, graded), `one-root-four-words-caption.txt`.
