# Storyboard: "Your numbers are Arabic" (Arabic numerals to 0 to 9)

- **Format**: 1080x1920, 30 fps, about 34 s, narrated. `story` format, dark theme, burned-in word captions. Data: `data/arabic-numerals.json`.
- **Voices**: edge-tts `en-US-AndrewMultilingualNeural` (+18 %) for narration and `ar-SA-HamedNeural` (+24 %) for the ten Arabic numeral names, wrapped in `[...]` in the `voice` line and stitched on word boundaries.
- **Music**: `assets/music/numeral-signal.mp3`, original 118 BPM electronic instrumental generated in-house by `scripts/audio/make_music_signal.py`: a 0.32 s pickup roll and riser into a drop in the first half second, then four-on-the-floor kick, sub bass, plucked arp, hats, claps, pad and a bell lead. No vocals. Mixed at about 15 % of the voice (volumeDb -16, gentle sidechain duck, 20 ms fade in so the first-second lift survives).
- **SFX**: `assets/sfx/` tick, pop, chime, whoosh, generated in-house. A whoosh on every scene transition.
- **Fonts**: Space Grotesk (variable, SIL OFL, vendored in `public/fonts`) for all Latin display and UI text; Noto Naskh Arabic for Arabic. No system defaults.
- **Backgrounds**: dark ink-violet with drifting coral, amber and mint gradients, halftone dot matrix, technical grid, CRT scanlines, travelling scan band, paper grain and a vignette, never a flat fill.
- **Captions**: burned in word by word from Whisper and edge word timings (`WordCaptions`), chunked to 3 to 4 words, active word in coral, Arabic tokens set in Naskh, sitting below the watermark zone.
- **Watermark**: no corner logo. Only `@dailyarabicapp`, 26 px, cream at 42 % opacity, centred at about 73 % down the frame.
- **Poster**: first frame reads as a poster: ten glowing Arabic numerals over "YOU ALREADY USE ARABIC EVERY DAY". Title sits inside the central 3:4 crop (1080x1440) used for the profile grid; `*-poster-3x4.jpg` is written next to it.
- **Grade**: ffmpeg warm curves, slight desaturation and soft vignette applied after the Remotion render.

## Storytelling pass

1. **Someone to root for**: the viewer. They type digits every day and think of them as neutral; the hook says they are already writing Arabic.
2. **Wonder what happens next**: ten glowing glyphs appear, then a route line leaves India and the viewer wants to see where it lands.
3. **The detail that flips the expectation**: the shapes do not just travel, they are re-encoded: a morph wave scrambles ٠١٢٣٤٥٦٧٨٩ into 0123456789, and the word "algorithm" turns out to be a scholar's name.
4. **Answer one question, open the next**: each scene answers where the digits came from and opens the next: how did they change, what else came with them, and how do I learn them?

## Spoken script

1. You already use Arabic every day. Look at your numbers.
2. In Arabic, zero to nine sound like this: صِفْر، وَاحِد، اِثْنَان، ثَلَاثَة، أَرْبَعَة، خَمْسَة، سِتَّة، سَبْعَة، ثَمَانِيَة، تِسْعَة.
3. They were born in India, rebuilt in Baghdad, and carried into Europe.
4. Europe called them Arabic numerals.
5. Then the shapes drifted west, and became the digits on your screen.
6. Algorithm. The word comes from a Baghdad scholar, al-Khwarizmi.
7. Born in India, raised in Baghdad, and typed by you.
8. Learn the numbers in Daily Arabic, and you will see them everywhere. Link in bio.

## Storyboard

| # | Beat (voice cue) | Spoken line | On screen | Asset / tool |
|---|---|---|---|---|
| 1 | Hook, 0.0 to 3.0 s | "You already use Arabic every day. Look at your numbers." | HUD chrome; ten Arabic numerals scramble in across the top and glow; giant "YOU ALREADY USE / ARABIC / EVERY DAY." with an amber underline sweep; "LOOK AT YOUR NUMBERS" pill pops on *Look*; dashed rotating ring, scan band | Remotion `num-hook`; tick at start, pop on *Arabic*, tick on *Look* |
| 2 | Ten numerals, 3.0 to 12.7 s | "In Arabic, zero to nine sound like this:" then all ten names in Arabic | 2x5 tile grid: each tile pops on its spoken word with a coral ring, big Arabic numeral, small Latin digit, translit; ghost tiles pulse until spoken; progress bar reaches 10 of 10, gold sweep | Remotion `num-grid`; one pop per numeral, chime on the tenth |
| 3 | Route, 12.7 to 16.8 s | "They were born in India, rebuilt in Baghdad, and carried into Europe." | Dotted globe; a glowing comet draws India to Baghdad to Europe along two curved trails, nodes stamp on each name with year and Arabic city name; route progress bar fills | Remotion `num-route` (SVG); pops on India and Baghdad, chime on Europe |
| 4 | Label, 16.8 to 18.9 s | "Europe called them Arabic numerals." | Terminal label types "ARABIC NUMERALS" with a cursor; the ten glyphs sit in a bracketed row; terminal lines load glyph data | Remotion `num-morph` (label); tick, pop on *Arabic* |
| 5 | Morph, 18.9 to 22.5 s | "Then the shapes drifted west, and became the digits on your screen." | The same row re-encodes cell by cell: glyphs scramble amber and mint, then settle left to right into 0 to 9 in coral with a progress bar; big "0123456789" lights under it; "mapping complete" | Remotion `num-morph` (morph); tick, chime on *digits* |
| 6 | Origin of a word, 22.5 to 26.1 s | "Algorithm. The word comes from a Baghdad scholar, al-Khwarizmi." | Arabic name الخَوَارِزْمِي glows above; the big word pops as ALGORITHM, then flips through AL-KHWARIZMI, ALGORITMI, ALGORITHM; stage bars and a typed line "al-khwarizmi > algoritmi > algorithm" | Remotion `num-word`; pop on *Algorithm*, tick on *al-Khwarizmi* |
| 7 | Payoff, 26.1 to 29.3 s | "Born in India, raised in Baghdad, and typed by you." | Outlined 0123456789 ghost row over amber ٠١٢٣٤٥٦٧٨٩; three lines rise on cue; rotated coral stamp ARABIC NUMERALS slams on *typed* with a shake | Remotion `num-payoff`; pops and a chime |
| 8 | CTA, 29.3 to 34.2 s | "Learn the numbers in Daily Arabic, and you will see them everywhere. Link in bio." | "LEARN THE NUMBERS. / SEE THEM EVERYWHERE."; app widget card flips between ٠ to ٩ and 0 to 9; coral Link in bio pill pops on *link*; @dailyarabicapp; tagline | Remotion `num-cta`; pop on *Daily*, chime on *link* |

## Why this format

**Computational and trending.** A dark HUD aesthetic with scrambling glyphs, a re-encoding morph wave, a dotted globe with a comet trail and a character-level word transformation is the kind of "algorithmic" look that travels in short form without any video model. Every beat is code: springs, scramble hashes, SVG path dashes, progress counters.
**Educational in equal measure.** The reel teaches the ten Arabic numeral names (spoken by a native voice, printed with transliteration), the real trade route from India through Baghdad to Europe, and the etymology of "algorithm" from al-Khwarizmi, all tied to the Daily Arabic app.
**Retention.** Spoken hook lands in the first half second ("You already use Arabic every day"), the first visual change happens within 0.5 s, the ten numeral tiles pop every 0.5 s, then a route trail, a morph wave, a word flip, a stamp and a CTA. Payoff (the full 0 to 9 morph) lands before 20 s.
