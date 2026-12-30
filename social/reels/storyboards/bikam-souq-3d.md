# Bikam: the one word that cut the price in half (3D low-poly, first person)

- **Slug:** `bikam-souq-3d`
- **Format:** `lowpoly3d` (Remotion composition `LowPoly`), Three.js scene rendered inside Remotion
- **Voice:** `en-US-AndrewMultilingualNeural` (+16%) for narration, `ar-SA-HamedNeural` for bracketed Arabic
- **Music:** original generated souq groove, `assets/music/souq-walk-bed.mp3` (no vocals, lift in the first 0.5 s), mixed ~15% of the voice
- **Fonts:** Space Grotesk (display + numbers), Plus Jakarta Sans (captions + body), Noto Naskh Arabic (Arabic). OFL, vendored in `public/fonts/`
- **Look:** warm dusk souq alley, low-poly geometry, golden lanterns, walking point-of-view camera with head bob, cat, pigeons, bunting, dust in sunbeams, vendor who quotes three prices
- **Length target:** 28 to 35 s

## Story pass (addictive.storytelling 4 steps)

1. **Someone to root for:** me, with exactly one Arabic word and a lamp I want. What I can lose: the lamp, or triple the price.
2. **What happens next?** He says a number. I do not answer. He lowers it. Why?
3. **Specific detail that flips the expectation:** I did not haggle. I did not know the numbers. My silence did the haggling, because in the souq silence sounds like "too expensive" (غالي).
4. **One answer opens the next question:** the word was how much, so what do you say once you know the price is still high? Nothing. Ask once, then let the quiet work.

## Storyboard

| Beat | Time | Spoken line (VO) | On screen (3D + overlay) | Tool / asset |
| --- | --- | --- | --- | --- |
| 1. Hook | 0.0 to 2.8 s | "I knew one Arabic word. It cut the price in half." | Fast walking POV into a dusk souq alley (lanterns, stalls, sun at the end). Poster title slams in on frame 0: ONE WORD. HALF PRICE. Rotated stamp CUT IN HALF. Pigeons burst up. | Three.js scene, Space Grotesk overlay |
| 2. Word | 2.8 to 5.4 s | "The word was [بِكَم]? It means: how much?" | Glass word card: بِكَم / bi-kam / how much? splits into bi + kam. Camera keeps walking, lanterns sway. | Noto Naskh Arabic + Space Grotesk card with paper grain + halftone |
| 3. Walk | 5.4 to 8.6 s | "I walked into a Cairo souq, and found a lamp I loved." | Camera turns right and lands on the hero stall: brass fanous rotating and pulsing, vendor behind the counter, cat crossing, spice cones, striped awning. Small pill: CAIRO, SOUQ. | Three.js hero lamp + vendor |
| 4. Ask | 8.6 to 11.2 s | "I pointed at it, and asked: [بِكَم]?" | Speech bubble: بِكَم؟ bobbing toward the vendor. Vendor raises one finger. | Overlay bubble, Three.js vendor arm |
| 5. Price 1 | 11.2 to 12.4 s | "[مِئَة]." (mi'a, one hundred) | Price tag slams in: 100, مِئَة, mi'a. Vendor's price board flips to 100. | Overlay price tag, Three.js board |
| 6. Silence | 12.4 to 15.3 s | "I didn't know the numbers yet. So I just stood there." | Camera frozen POV. Cat stops and stares. A silence meter ticks up, dots fill, sweat drop. Vendor leans in, puzzled. | Overlay silence meter, Three.js cat + vendor |
| 7. Price 2 | 15.3 to 16.5 s | "[ثَمَانُون]." (thamānūn, eighty) | 100 is struck through, 80 tag slams on top with a down arrow. Vendor's board flips to 80. | Overlay price stack, Three.js board |
| 8. Blink | 16.5 to 18.0 s | "I blinked. He blinked." | Close push-in, vendor shrugs with both hands. Blink bar over the caption. | Three.js vendor shrug, overlay |
| 9. Price 3 (payoff) | 18.0 to 19.3 s | "[خَمْسُونَ]!" (khamsūn, fifty) | 50 tag slams in bigger, confetti of brass sparks, HALF PRICE stamp. Vendor throws both hands up. | Overlay stamp, Three.js sparks |
| 10. Payoff | 19.3 to 22.0 s | "Half price. One word, and a very long silence." | My low-poly hand swings into frame holding the glowing fanous and walks on. Warm glow lights the ground. | Three.js first-person hand + lamp |
| 11. Reframe | 22.0 to 25.4 s | "In the souq, silence sounds like [غَالِي]: expensive." | Word card: غَالِي / ghaali / expensive, with the equation silence = غالي. Camera walks deeper into the souq. | Noto Naskh Arabic card, grain |
| 12. Lesson | 25.4 to 28.6 s | "So ask [بِكَم] once, then let the quiet bargain for you." | Two-line rule card: ASK ONCE. LET THE QUIET BARGAIN. Lanterns, bunting, sunbeams. | Space Grotesk card |
| 13. CTA | 28.6 to 32.4 s | "Learn the words before you land. Daily Arabic. Link in bio." | Hero lamp lifted toward the sunset and the distant minaret. CTA card: Learn the words before you land. Daily Arabic widget pill, Free on the App Store, link in bio. @dailyarabicapp watermark centred at 75%. | Overlay CTA, Three.js wide alley |

## Script (spoken)

1. I knew one Arabic word. It cut the price in half.
2. The word was بِكَم؟ It means: how much?
3. I walked into a Cairo souq, and found a lamp I loved.
4. I pointed at it, and asked: بِكَم؟
5. مِئَة.
6. I didn't know the numbers yet. So I just stood there.
7. ثَمَانُون.
8. I blinked. He blinked.
9. خَمْسُونَ!
10. Half price. One word, and a very long silence.
11. In the souq, silence sounds like غَالِي: expensive.
12. So ask بِكَم once, then let the quiet bargain for you.
13. Learn the words before you land. Daily Arabic. Link in bio.

## Words taught

- بِكَم؟ (bikam): how much? The opener.
- مِئَة (mi'a): one hundred. ثَمَانُون (thamānūn): eighty. خَمْسُون (khamsūn): fifty.
- غَالِي (ghaali): expensive.

## QA checklist

- Hook lands in the first half second (title + walking motion + music lift).
- Payoff (fifty) lands before 20 s.
- New visual every 1 to 1.5 s: word card, lamp reveal, bubble, three price tags, cat, shrug, stamps, hand, rule card, CTA.
- No em dashes anywhere.
- Captions word-synced, inside the safe area, clear of the watermark at ~75% down.
- Music ~15% of the voice, instrumental only, lift in the first 0.5 s.
- Cover: frame 0 reads as a poster; title inside the central 3:4 crop.
