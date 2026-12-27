# Daily Arabic reels

Remotion pipeline for @dailyarabicapp reels: 1080×1920, 30 fps, H.264 MP4.
Brand palette (coral `#E8543F`, cream `#FFF8F0`), vendored OFL fonts (Amiri for Arabic, Manrope for Latin), and reel content kept in plain data files.

## Setup

Requires Node 20+ and pnpm. Everything renders offline: fonts live in `public/fonts/` and Remotion downloads its own headless Chrome on first run.

```bash
pnpm install
```

## Render

```bash
# a specific reel by composition id (see data files for ids)
pnpm render -- word-01 out/word-01-ta-ira.mp4
pnpm render -- peel-01 out/word-equals-sentence.mp4

# or the named scripts
pnpm render:word-01
pnpm render:peel-01
```

Preview in the browser while editing:

```bash
pnpm studio
```

## Making a new reel

1. **Daily word (7 s)** — add an entry to `data/daily-words.ts` with a new `id` (for example `word-04`). Beat sheet: Arabic word huge → transliteration + English → example sentence → outro line.
2. **Word peel (30 s)** — add an entry to `data/peel-reels.ts` with a new `id` (for example `peel-02`). Steps build the word one piece at a time, then recap and CTA.

The composition id is the entry `id`, so the next render is:

```bash
pnpm render -- word-04 out/word-04.mp4
```

Write the caption in `captions/<id>.txt` and copy it beside the MP4.

## Data shapes

`data/daily-words.ts`

| field | purpose |
| --- | --- |
| `id` | composition id + output name, e.g. `word-01` |
| `level` | CEFR badge shown in “Word of the day” |
| `arabic`, `translit`, `english` | the word card |
| `exampleArabic`, `exampleEnglish` | example sentence with harakat |
| `outroTitle`, `outroLine` | outro pill (rendered uppercase) and call-to-action line |

`data/peel-reels.ts`

| field | purpose |
| --- | --- |
| `id` | composition id, e.g. `peel-01` |
| `hookTop`, `hookAccent` | two-line hook, accent line in coral |
| `rootDisplay`, `rootMeaning` | persistent header root |
| `word` | final word shown in hook and recap card |
| `steps[]` | `tag`, `arabic` (or `letters[]` for the root), `translit`, `english`, optional `noteArabic` / `noteLatin` |
| `sentenceEnglish` | the “One word =” payoff |
| `recap[]` | table rows: `tag`, `arabic`, `translit`, `english` |
| `ctaLine`, `ctaAction` | footer CTA and the coral link line |

## Arabic text

- Amiri (Naskh, OFL) renders the full harakat, tāʾ marbūṭa, and RTL shaping; strings are set as plain Unicode — no bidi tricks or per-letter splitting inside a word.
- The root reveal splits only individual root letters into tiles (`ع`, `م`, `ل`), never a connected word.
- Harakat are written explicitly in the data files for words and example sentences.

## Fonts & license

- `public/fonts/Amiri-Regular.ttf`, `Amiri-Bold.ttf` — Amiri, SIL Open Font License.
- `public/fonts/Manrope.ttf` — Manrope, SIL Open Font License.
- Remotion: check remotion.dev/license — free for individuals and small teams, company license required for larger teams.
