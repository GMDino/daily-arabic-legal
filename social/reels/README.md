# Daily Arabic — reel kit

A [Remotion](https://www.remotion.dev) + Python toolchain that turns a storyboard and a JSON data
file into a finished, narrated 1080×1920 reel for **@dailyarabicapp**: neural voiceover, a music bed,
sound effects timed to the words, kinetic typography with whip-pan transitions, a warm film grade,
an AAC audio track, a caption file and a poster frame.

It is **storyboard-first**: the script and storyboard are written in Markdown before any render
(see `storyboards/one-word-one-sentence.md`), and the edit is cut to the voice's word-level timings.

Two shiny formats are supported:

| `format`     | Composition | What it renders                                                                 |
| ------------ | ----------- | ------------------------------------------------------------------------------- |
| `story`      | `Story`     | Narrated, scene-based reel. Scenes are voice lines + a visual kind (see below). |
| `daily-word` | `DailyWord` | Silent 7-second daily word (word → meaning → example → comment CTA).            |

## Requirements

- Node 20+ and pnpm (Windows, macOS or Linux), ffmpeg + ffprobe on the PATH.
- For narrated `story` reels: Python 3.10+ with the audio extras:

  ```bash
  pnpm setup:audio          # pip install --user edge-tts faster-whisper
  ```

  `edge-tts` (free Microsoft neural voices) needs internet for the voice synthesis; Whisper runs
  locally (first run downloads the small `base.en` model, ~140 MB). Remotion's headless Chrome
  downloads on the first render.

## Quick start

```bash
cd social/reels
pnpm install
pnpm reel one-word-one-sentence     # full narrated pipeline (voice → mix → motion → grade)
pnpm reel word-1-a2-sprint          # silent 7 s daily-word template
```

Each run writes three files (default `renders/`, git-ignored; `--out=<dir>` to send them elsewhere):

- `<slug>.mp4` — H.264 1080×1920 @ 30 fps + AAC 48 kHz stereo
- `<slug>-poster.jpg` — the graded poster frame (`posterFrame`, default 0)
- `<slug>-poster-3x4.jpg` — the centre 1080×1440 crop Instagram shows in the profile grid (check the title sits inside it)
- `<slug>-caption.txt` — the `caption` field, plus the music/voice licence line

Flags for `story` reels: `--reuse-audio` (reuse the previous voice/whisper/mix build while you
iterate on visuals), `--auto-poster` (pick the cover by scoring frames: 45 % sharpness, 35 %
brightness, 20 % contrast, near-black skipped — `scripts/poster_score.py`), `--poster-frame=<n>`,
`--out=<dir>`. For `daily-word`: `--no-video`, `--no-poster`, `--poster-frame=<n>`, `--out=<dir>`.

## Making a new narrated reel (the loop)

1. **Write the storyboard** in `storyboards/<slug>.md` — a table of beat / spoken line /
   on-screen / asset-or-tool, then the numbered spoken script. Keep it 25–35 s, one idea, a hook
   in the first second, payoff before ~22 s, spoken CTA last. See
   `storyboards/one-word-one-sentence.md` for the template.
2. **Add the data file** `data/<slug>.json` (copy an existing one). The `voice` text is what the
   narrator says (write Arabic words phonetically, e.g. `is-tah-mal-naa-hoo`); the visual fields
   are what appears on screen. `sfx[].at` / `*Cue` fields name a word from the spoken line and the
   reveal lands on that exact word.
3. **Render**:

   ```bash
   pnpm reel <slug>
   ```

   The pipeline: edge-tts voiceover (word boundaries) → faster-whisper word timings → scene
   timeline from the measured line lengths → ffmpeg mix (voice + ducked music bed + SFX, loudnorm
   −16 LUFS) → Remotion `Story` render → ffmpeg warm grade + AAC mux → poster + caption.

### `story` data schema

```jsonc
{
  "slug": "one-word-one-sentence",         // output file name
  "format": "story",
  "title": "One Word = One Sentence",
  "storyboard": "storyboards/one-word-one-sentence.md",
  "posterFrame": 0,                         // frame for the poster (0 = designed first frame)
  "voice": {
    "name": "en-US-AndrewMultilingualNeural", "rate": "+12%",   // narrator (English)
    "arabicName": "ar-SA-HamedNeural", "arabicRate": "+0%"       // voice for [bracketed] Arabic words
  },
  "leadIn": 0.12,                           // silence before each line (s)
  "pauseAfter": 0.2,                        // gap after each scene's line (s)
  "tail": 0.8,                              // hold after the last line (s)
  "music": {
    "file": "assets/music/daily-arabic-bed.mp3",
    "volumeDb": -17,                        // bed level before side-chain ducking
    "license": "…"                          // appended to the caption file
  },
  "scenes": [ /* see scene kinds below */ ],
  "caption": "Post caption…"
}
```

Every scene needs `id`, `kind`, `voice` and optionally `sfx`. A scene may also carry `notes` or
anything else — unknown fields are ignored.

#### Scene kinds

| `kind`    | Fields | Renders |
| --------- | ------ | ------- |
| `hook`    | `question`, `arabic`, `transliteration?`, `emphasis?` (word), `pill?` | Poster-ready question hook: the question (underlined on `emphasis`) over the huge Arabic word with halo and translit |
| `teaser`  | `words: [{arabic, cue?}]`, `line`, `pill?`, `emphasis?` | Stacked hero words that pop on their cues and bob with a cycling highlight, then an English line + underline (3-word listicle hook) |
| `word`    | `arabic`, `transliteration?`, `english?`, `englishCue?`, `syllables?`, `syllableCue?`, `breakAt?`, `note?` | Big word; syllable chips pop across the spoken `syllableCue` token (or the voice span) and tumble off on `breakAt`; `note` adds a draining countdown bar |
| `root`    | `letters: [{arabic, name, cue}]`, `english`, `englishCue?` | Three giant root letters (RTL) stamp in on each `cue` word, names beneath, English after the last |
| `lockscreen` | `words: [{arabic, transliteration?, english?, cue?}]`, `clock?`, `date?`, `widgetLabel?`, `hint?`, `pill?` | Phone lock-screen mock-up: the cream Daily Arabic widget cycles its word on each `cue` (wake flash + bounce) |
| `pattern` | `root`, `arabic`, `transliteration?`, `english`, `englishCue?`, `piece: {arabic, english}`, `pieceCue?`, `slots?`, `lit?`, `pill?` | Root → arrow → formed word, coral piece pill, English, slots strip |
| `piece`   | `previous: {arabic}`, `arabic`, `transliteration?`, `english`, `englishCue?`, `piece: {arabic, english}`, `slots?`, `lit?`, `pill?` | Ghosted previous word, new word stamps in, coral `+ نَا = we` pill, English, slots strip with the new slot lit |
| `payoff`  | `arabic`, `transliteration?`, `chips: [{label, cue}]`, `stamp`, `stampCue?`, `english?`, `stampOffset?` | Word + chips pop on each cue + rotated coral stamp slams in on `stampCue` |
| `quote`   | `lines: [string, ...]`, `arabic?` (ghost letters), `size?` | Instrument Serif quote; each line rises on its first spoken word (matched in order); alternate lines italic |
| `cta`     | `lines: [headline, subline]`, `widget?: {label, arabic, transliteration}`, `widgetCue?`, `pill?`, `pillCue?`, `handle?` | Headline + serif subline, lock-screen widget card, coral pill and handle |
| `example` | `arabic`, `transliteration?`, `english?`, `englishCue?`, `gloss?: [{arabic, english, cue}]`, `pill?` | Example-sentence card; optional gloss chips pop on their `cue` words |

`sfx` is a list of `{at, sound, offset?}` where `at` is `"start"`, `"end"` or a word from the
spoken line, and `sound` is `tick`, `pop`, `chime` or `whoosh`. A `whoosh` is added automatically
on every scene boundary for the whip-pan transition. Cue matching ignores case, punctuation and
Arabic harakat, so Arabic boundary tokens (عين, ميم, لام, نَا, هُ …) work as cues too.

### Voice: mixed neural voices, native Arabic pronunciation

The `voice` field is the TTS script. Write English as normal and wrap Arabic words in square
brackets — they are spoken by the native Arabic neural voice, everything else by the multilingual
narrator, and the pipeline stitches the segments at word level:

```jsonc
"voice": "Find the root hiding inside: [عين، ميم، لام]. To do, to work."
```

- Narrator choices: `en-US-AndrewMultilingualNeural` (warm, confident male — the flagship),
  `en-US-AvaMultilingualNeural` (expressive female), `en-GB-SoniaMultilingualNeural`,
  `en-US-EmmaMultilingualNeural`. Multilingual voices also read Arabic script, but a native
  `arabicName` voice is used for the Arabic words so pronunciation is right.
- Arabic voices: `ar-SA-HamedNeural` (male, matches Andrew), `ar-SA-ZariyahNeural`,
  `ar-EG-SalmaNeural`.
- Write Arabic voice text fully vocalised (harakat), with the right case ending — e.g.
  `اِسْتَعْمَلْنَاهُ` (we used it), `اِسْتَعْمَلَ` (to use), `عَيْن، مِيم، لَام` (letter names).
  The on-screen transliteration is a separate visual field, so the voice text can be idealised.
- Tune `rate` (+10–15 % is natural for reels) and `arabicRate`; segment silences are trimmed
  automatically so the edit stays tight.

## Timing

- **edge-tts word boundaries** give the exact start/duration of every spoken word in the
  synthesised audio; the timeline (`build/<slug>/props.json`) stores them per scene.
- **faster-whisper** (`base.en`) transcribes each voice line independently with word timestamps;
  stored alongside as `whisper` in the timing JSON.
- Components resolve cues with `cueFrame(timing.words, "sentence")`; the mix resolves SFX cues
  with the same rule, so sound and picture hit the same frame.
- Scene timing is derived from the measured line durations: `leadIn + voFrames + pauseAfter`
  (the last scene uses `tail`).

## Assets

- `public/fonts/` — Noto Naskh Arabic (variable, OFL, Arabic + harakat), Inter 400–700 (OFL),
  Instrument Serif regular + italic (OFL). All vendored so renders are offline.
- `assets/sfx/{tick,pop,chime,whoosh}.wav` and `assets/music/daily-arabic-bed.mp3` are generated
  in-house — no third-party samples, CC0-dedicated. Regenerate with `pnpm audio:assets`
  (`scripts/audio/make_sfx.py`, `scripts/audio/make_music.py`).

Arabic rules (unchanged): every Arabic element is `dir="rtl" lang="ar"`, whole strings only
(never split into letter boxes), harakat kept, no letter-spacing on Arabic, `fitArabic()`
auto-scales long words to the 904 px safe width.

## Preview in the browser

```bash
pnpm studio                    # the two shipped reels with estimated timing
```

For the real timing and audio of a rendered reel, use the build folder:

```bash
pnpm exec remotion render Story out/frames --props=build/one-word-one-sentence/props.json --frames=0,60,120
```

## Project layout

```
social/reels/
├─ data/                     one JSON per reel
├─ storyboards/              one Markdown storyboard per reel
├─ assets/                   generated music bed + SFX
├─ build/                    per-reel intermediates (voice, whisper, audio, raw render) — git-ignored
├─ public/fonts/             vendored fonts + OFL licences
├─ scripts/
│  ├─ render.mjs             orchestrator: pnpm reel <slug>
│  ├─ poster_score.py        cover-frame scoring (sharpness / brightness / contrast)
│  └─ audio/
│     ├─ tts.py              edge-tts voice + word boundaries
│     ├─ align.py            faster-whisper word timestamps
│     ├─ make_music.py       original music bed
│     └─ make_sfx.py         tick / pop / chime / whoosh
├─ src/
│  ├─ Root.tsx               registers the Story and DailyWord compositions
│  ├─ timing.ts              cue helpers + Studio fallback timing
│  ├─ types.ts               data schema + duration maths
│  ├─ components/            BrandFrame (animated backdrop, watermark), WhipPan
│  └─ reels/                 StoryReel.tsx, StoryScenes.tsx, DailyWordReel.tsx
└─ renders/                  default output folder (git-ignored)
```

## Notes

- Remotion is free for individuals and small teams; see remotion.dev/license.
- The `daily-word` format is a silent 7-second template (no narration); add trending audio in
  Instagram when posting it.

## v2 illustrated format (`format: "illustrated"`)

For the 2026-12-30 v2 batch: code-drawn, multi-layer editorial illustration instead of cards.
`pnpm reel <slug>` runs the same pipeline (edge-tts voice, whisper timings, mix, Remotion, grade,
poster, caption); the composition id is `Illustrated`.

- Data: `data/<slug>.json` with `"format": "illustrated"`. Each scene is
  `{id, kind: "illustrated", art, voice, ...fields}`, where `art` selects the scene component in
  `src/v2/V2Reel.tsx` (`hook`, `mistake`, `twins`, `shadda`, `sayit`, `spotit`, `reframe`, `cta`).
  Storyboard: `storyboards/<slug>.md`.
- Layers (`src/v2/art/`): `Sky.tsx` (sky gradient, sun and rays, clouds, two-layer Cairo skyline with
  atmospheric fade, rooftop with water tank, laundry and satellite dish), `Pigeon.tsx` (standing
  pigeon with peck cycle, flying pigeon with flapping wings, `Flock`), `Props.tsx` (waiter arm,
  the shadda character, hanging signs, pictograms, hand-drawn arrows and underlines), `Texture.tsx`
  (paper grain, riso speckle, halftone, vignette, spotlight). Scenes live in `src/v2/scenes/`.
- Textures: `python scripts/textures/make_textures.py` writes `public/textures/*.png`.
- Fonts (vendored with licences in `public/fonts/`): Clash Display (display, FFL), Plus Jakarta
  Sans (captions and body, OFL), Space Grotesk (labels and transliteration, OFL), Noto Naskh Arabic
  (Arabic, OFL).
- Music: `python scripts/audio/make_music_v2.py` writes `assets/music/cairo-rooftop-bed.mp3`
  (original 108 BPM instrumental with a 0.45 s pickup). Mix it at `volumeDb` around -8 with the
  sidechain duck in `render.mjs`; that lands the bed about 16 dB under the voice (15%).
- Burned-in captions come from the edge-tts word boundaries (`src/v2/Captions.tsx`), three words
  per chunk, active word in gold. The watermark sits centred at 75% down in every scene.
