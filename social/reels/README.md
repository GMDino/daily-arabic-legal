# Daily Arabic — Instagram reel pipeline

A small [Remotion](https://www.remotion.dev) project that turns a JSON data file into a
1080×1920, 30 fps, H.264 reel for **@dailyarabicapp**, plus a poster frame and a caption.

Two reel formats are supported:

| `format`      | Composition  | What it renders                                                               |
| ------------- | ------------ | ----------------------------------------------------------------------------- |
| `root-reveal` | `RootReveal` | "One word = one sentence" — root → pattern → suffixes, ~30 s                  |
| `daily-word`  | `DailyWord`  | 7-second daily word: word → meaning → example → "Word N of your … sprint" CTA |

Everything is text-first: cream `#FFF8F0` background, coral `#E8543F` accents, Arabic in
Noto Naskh Arabic with full harakat, Latin in Inter. Audio is silent — add trending audio in
the Instagram app when posting.

## Quick start

```bash
cd social/reels
pnpm install
pnpm reel one-word-one-sentence     # renders data/one-word-one-sentence.json
pnpm reel word-1-a2-sprint          # renders data/word-1-a2-sprint.json
```

The first render downloads Remotion's headless Chrome (~130 MB) into the user cache; after
that renders are offline.

## Making a new reel

1. Copy one of the files in `data/` to `data/<slug>.json` and edit the content and the
   `caption`. The `slug` is the output file name.
2. Run:

```bash
pnpm reel <slug>
```

That is the whole loop — no code changes. `pnpm reel data/homework.json` also works with a
path. Use `pnpm reel <slug> --out=<dir>` to send the output somewhere else.

Every run writes three files (default: `renders/`, which is git-ignored):

- `<slug>.mp4` — H.264, 1080×1920, 30 fps, CRF 16, yuv420p
- `<slug>-poster.jpg` — the still from `posterFrame` (override with `--poster-frame=<n>`)
- `<slug>-caption.txt` — the `caption` field from the data file

Other flags: `--no-video` (poster + caption only), `--no-poster`.

Per-reel npm scripts are also defined for the two shipped reels:
`pnpm render:one-word-one-sentence` and `pnpm render:word-1-a2-sprint`.

## Data formats

### `root-reveal` — one word peeled apart

```jsonc
{
  "slug": "one-word-one-sentence",
  "format": "root-reveal",
  "posterFrame": 54,
  "hook": {
    "lines": ["This one Arabic word", "is a whole sentence."],
    "word": "اِسْتَعْمَلْنَاهُ",
    "transliteration": "istaʿmalnāhu",
    "seconds": 4
  },
  "steps": [
    {
      "label": "The root",                 // pill: "Step 1 of 4 · THE ROOT"
      "arabic": "ع م ل",
      "transliteration": "ʿ — m — l",
      "english": "to do, to work",
      "note": "Every Arabic word is built on a three-letter root.",
      "seconds": 5
    },
    {
      "label": "The pattern",
      "arabic": "اِسْتَعْمَلَ",
      "transliteration": "istaʿmala",
      "english": "to use",
      "piece": {"arabic": "اِسْتَفْعَلَ", "english": "form X pattern"},  // optional pill
      "seconds": 5
    }
    // …1–4 steps in total
  ],
  "outro": {
    "headline": ["One word.", "A whole sentence."],
    "cta": "Tap any word in Daily Arabic to see its root and level.",
    "linkLabel": "Link in bio",
    "tagline": "Learn Arabic from your lock screen.",
    "seconds": 6
  },
  "caption": "Caption text for the post…"
}
```

Total duration = `hook.seconds` + each `step.seconds` + `outro.seconds`. The trail at the
bottom of each step is built from earlier steps' `arabic`, so the "peel" reads left to
right automatically.

### `daily-word` — the 7-second word reel

```jsonc
{
  "slug": "word-1-a2-sprint",
  "format": "daily-word",
  "posterFrame": 60,
  "seriesLabel": "A2 SPRINT",
  "index": 1,
  "word": {
    "arabic": "طَائِرَة",
    "transliteration": "ṭā'ira",
    "english": "airplane",
    "detail": "noun · feminine · plural طَائِرَات"   // optional
  },
  "example": {
    "arabic": "الطَّائِرَةُ سَرِيعَةٌ",
    "transliteration": "aṭ-ṭā'iratu sarīʿatun",
    "english": "The airplane is fast."
  },
  "outro": {
    "headline": ["Word 1 of your", "A2 sprint"],
    "cta": "Comment if you'd use it"
  },
  "beats": {"word": 1, "meaning": 2, "example": 2, "outro": 2},
  "caption": "Caption text for the post…"
}
```

`beats` are seconds: the word alone for `word`s, transliteration + English added for
`meaning`s, the example sentence for `example`s, the CTA for `outro`s. The default
`1 + 2 + 2 + 2` gives the 7-second format.

## Preview in the browser

```bash
pnpm studio
```

Remotion Studio opens with both compositions loaded from the two shipped data files. To
preview a different data file, paste its JSON into the Studio "Input props" panel (or
temporarily point `defaultProps` in `src/Root.tsx` at it).

## Typecheck

```bash
pnpm typecheck
```

## Fonts and Arabic rendering

Both faces are vendored in `public/fonts/` so renders need no network:

- **Noto Naskh Arabic** (variable 400–700, OFL) — `NotoNaskhArabic-Variable.ttf`
- **Inter** 400 / 500 / 600 / 700 (OFL) — `Inter-*.woff2`

Licences sit next to the files: `OFL-NotoNaskhArabic.txt`, `OFL-Inter.txt`.

Arabic correctness rules used throughout:

- Every Arabic element has `dir="rtl"` and `lang="ar"`. Words are always rendered as whole
  strings, never split into per-letter spans, so letters keep their joined forms and harakat
  stay attached.
- Text is never uppercased or letter-spaced in Arabic (both happen only to Latin labels).
- Long words auto-fit: `fitArabic()` in `src/components/arabic.ts` estimates the rendered
  width from the number of base letters (ignoring harakat) and scales the font to the safe
  width so nothing overflows 1080 px.
- The Latin stack falls back to Noto Naskh Arabic for transliteration marks (ʿ, ā, ṭ, ī).

## Layout

Safe area: 88 px side margins, top bar at 96 px, bottom tagline at 104 px. That leaves room
for Instagram's UI on top of the reel.

```
social/reels/
├─ data/                    one JSON file per reel
├─ public/fonts/            vendored fonts + OFL licences
├─ scripts/render.mjs       bundle → render MP4 + poster + caption
├─ src/
│  ├─ Root.tsx              registers the RootReveal and DailyWord compositions
│  ├─ fonts.ts              loads the vendored fonts
│  ├─ theme.ts              brand colours, fonts, 1080×1920 @ 30 fps
│  ├─ types.ts              data schema + duration maths
│  ├─ components/           BrandFrame, Pill, Enter/SceneFade, fitArabic
│  └─ reels/                RootRevealReel.tsx, DailyWordReel.tsx
└─ renders/                 default output folder (git-ignored)
```

## Notes

- Remotion is free for individuals and small teams; see remotion.dev/license.
- `pnpm install` on pnpm 10 may warn that esbuild's build script was ignored. Rendering
  works regardless (esbuild's platform binary is installed as an optional dependency).
