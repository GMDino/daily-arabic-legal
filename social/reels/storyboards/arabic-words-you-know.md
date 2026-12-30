# Storyboard — "You Already Speak Arabic" (قَهْوَة)

- **Format**: 1080×1920, 30 fps, ~31 s, narrated. `story` format, data file `data/arabic-words-you-know.json`.
- **Voice**: edge-tts — narration `en-US-AndrewMultilingualNeural` at +24 %, and the Arabic words (wrapped in `[…]` in the script: قَهْوَة، سُكَّر، الْجَبْر، لَيْمُون) spoken by the native Arabic neural voice `ar-SA-HamedNeural` and stitched into the same line, so each word is pronounced in Arabic and its English descendant follows in the narrator's voice. The transliteration lives on screen; the voice doesn't repeat it.
- **Music**: `assets/music/daily-arabic-bed.mp3` — original generated bed (no third-party samples, CC0-dedicated), −17 dB under the voice, side-chain ducked.
- **SFX**: `assets/sfx/` tick, pop, chime, whoosh — generated in-house; a whip-pan whoosh on every scene change.
- **Poster**: frame 0 — the question headline, giant قَهْوَة and `qahwa` are all visible at t=0; picked with the frame scorer (`--auto-poster`, sharpness 45 % / brightness 35 % / contrast 20 %) and checked in the 3:4 grid crop (`-poster-3x4.jpg`).
- **Visual rules (person's bar)**: one hero per scene — the 300 px ink Arabic word on a pulsing coral halo (hook: 330 px); the English descendant pops in at 118 px with a coral underline. No corner logo — only the small faded `@dailyarabicapp` watermark centred at y≈1410 (≈75 % down). Motion every second: drifting gradient, spotlight, moving film grain, floating rings, halo pulse, breathing word, bobbing arrow, rising origin card, whip pans.
- **Scene kind**: `origin` (new, added to `StoryScenes.tsx` / `types.ts`) — hero Arabic → transliteration → bobbing ↓ → English word with underline sweep → serif-italic origin card.

## Storytelling rewrite (the four steps)

1. **Someone to root for, stakes, time limit** — *you*, mid-coffee: "You already speak Arabic. Give me thirty seconds — four words will prove it." A hard 30-second clock, something to win (the Arabic you didn't know you had), and the poster word قَهْوَة already on screen.
2. **Wonder what happens next** — each answered word closes with an open question: after coffee (Yemen's coffeehouses → Turkey → Italy) → "What else?"; after sugar (borrowed by medieval Europe) → "Remember school?"; after algebra → "Your summer drink?"; after lemon → "How many more?"
3. **A real, specific detail that changes expectations** — الْجَبْر literally means *the reunion of broken parts* (al-Khwarizmi, 9th century), and the cup in your hand went through Turkey and Italy first.
4. **Answer one question, open the next** — coffee → sugar → algebra → lemon → "Over a hundred English words are hiding in Arabic."

Test (first two lines read aloud): "You already speak Arabic. Give me thirty seconds — four words will prove it." → the question you want answered: *which four words?* Card 1 answers "coffee" and immediately asks "What else?"

## Spoken script

1. You already speak Arabic. Give me thirty seconds — four words will prove it.
2. [قَهْوَة]. Coffee. Yemen's coffeehouses sent it through Turkey and Italy. What else?
3. [سُكَّر]. Sugar. Medieval Europe borrowed the sweet from Arabic. Remember school?
4. [الْجَبْر]. Algebra. It means the reunion of broken parts. Your summer drink?
5. [لَيْمُون]. Lemon. Arab traders carried it across the Mediterranean. How many more?
6. Over a hundred English words are hiding in Arabic. You already speak it.
7. Start with one word a day — Daily Arabic, link in bio.

## Storyboard

| # | Beat (voice cue) | Spoken line | On screen | Asset / tool |
|---|---|---|---|---|
| 1 | Hook — the 30-second bet (0–4.2 s) | "You already speak Arabic. Give me thirty seconds — four words will prove it." | Headline `You already speak Arabic — four words will prove it.` (Inter 68 px, underline sweeps on *words*); giant 330 px ink قَهْوَة on a pulsing halo; coral `qahwa` | Remotion `hook` scene; tick at start, pop on *Thirty* |
| 2 | Word 1 — coffee, then "What else?" | "[قَهْوَة]. Coffee. Yemen's coffeehouses sent it through Turkey and Italy. What else?" | Kicker `WORD 1 OF 4`; hero قَهْوَة (breathing, halo); `qahwa`; bobbing coral ↓; **coffee** pops in at 118 px with underline on *Coffee*; origin card rises on *Yemen's*: *qahwa → Turkish kahve → Italian caffè → coffee* | Remotion `origin` scene; tick at start, pop on *Coffee*, tick on *Yemen's* |
| 3 | Word 2 — sugar, then "school?" | "[سُكَّر]. Sugar. Medieval Europe borrowed the sweet from Arabic. Remember school?" | Kicker `WORD 2 OF 4`; hero سُكَّر; `sukkar`; ↓; **sugar** on *Sugar*; origin card on *Medieval*: *sukkar → Latin succarum → Old French → sugar* | Remotion `origin` scene; tick, pop, tick |
| 4 | Word 3 — algebra, the surprise | "[الْجَبْر]. Algebra. It means the reunion of broken parts. Your summer drink?" | Kicker `WORD 3 OF 4`; hero الْجَبْر; `al-jabr`; ↓; **algebra** on *Algebra*; origin card on *means*: *al-jabr = “the reunion of broken parts” — al-Khwarizmi, 9th century* | Remotion `origin` scene; tick, pop, tick |
| 5 | Word 4 — lemon, then "how many more?" | "[لَيْمُون]. Lemon. Arab traders carried it across the Mediterranean. How many more?" | Kicker `WORD 4 OF 4`; hero لَيْمُون; `laymūn`; ↓; **lemon** on *Lemon*; origin card on *traders*: *laymūn → Italian limone → Old French limon → lemon* | Remotion `origin` scene; tick, pop, tick |
| 6 | Payoff — 100+ words | "Over a hundred English words are hiding in Arabic. You already speak it." | Giant 320 px coral ١٠٠ with halo; `100+ words`; chips `COFFEE` · `SUGAR` · `ALGEBRA` · `LEMON` pop across the line; coral stamp `HIDING IN ARABIC` slams in on *hiding* with a chime and word shake; italic "you already speak it" | Remotion `payoff` scene; chime on *hiding* |
| 7 | CTA | "Start with one word a day — Daily Arabic, link in bio." | "One word a day." (Inter 104 px) + "Daily Arabic." (Instrument Serif italic 116 px, coral); lock-screen widget card `WORD OF THE DAY · لَيْمُون · laymūn · lemon` pops on *word*; coral `Link in bio` pill pops on *link* | Remotion `cta` scene; pop on *word*, chime on *bio* |

## Pipeline mapping

`data/arabic-words-you-know.json` → `pnpm reel arabic-words-you-know --out="C:/Users/dinas/.capy/artifacts/captain-captain-of-social-media/renders/DAIL-10"`

1. `scripts/audio/tts.py` — edge-tts synthesises each scene's line: English segments in `en-US-AndrewMultilingualNeural`, `[Arabic]` spans in `ar-SA-HamedNeural`; trimmed and concatenated per scene with word boundaries.
2. `scripts/audio/align.py` — faster-whisper word-level timings stored as the independent cross-check.
3. `scripts/render.mjs` — timeline from measured line lengths, ffmpeg mix (voice + ducked bed + SFX, loudnorm −16 LUFS), Remotion `Story` render, warm grade + AAC mux, poster (frame 0) + 3:4 crop + caption.
