# Reel A v2: حَمَام vs حَمَّام (hamam vs hammam)

Format: `illustrated` (v2). Length target 28 to 35 s. Aspect 1080x1920 at 30 fps.
Art: code-drawn layered editorial illustration (sky, Cairo skyline, rooftop, pigeons, bathroom sign, the shadda as a character). No emoji, no UI cards.
Look: golden hour Cairo rooftop, risograph print feel, cream paper, coral accent, ink line work.

## Layers (every scene)

| Layer | What it does |
| --- | --- |
| 0 Atmosphere | Sky gradient, sun, drifting haze, clouds, halftone sky dots |
| 1 Depth | Far skyline (domes, minarets, towers) with atmospheric fade, mid skyline |
| 2 Stage | Rooftop parapet, floor, water tank, laundry line, potted plant |
| 3 Sketch | Loose ink construction lines, slight jitter, hand-drawn arrows |
| 4 Base colour | Flat riso fills, offset ink misregistration |
| 5 Shadow shapes | Hard-edged cel shadows under birds, letters, props |
| 6 Highlights | Sun rim light, specular dots, glowing shadda |
| 7 Texture | Paper grain overlay, halftone dots, vignette |
| 8 Grade | Warm shadows, cool sky, lifted contrast |
| 9 Motion | Drift, parallax, pigeon bob and flap, whip-pan cuts on the beat |

## Storyboard

| # | Time | Spoken line | On screen | Art beats | Tool |
| --- | --- | --- | --- | --- | --- |
| 1 | 0.0 to 3.2 | You ask a waiter in Cairo where the bathroom is. He points at the sky. | Big Clash Display: WHERE'S THE BATHROOM? Kicker: CAIRO, 8 PM | Waiter's arm rises and points up on "waiter"; on "sky" the flock bursts off the rooftop and a coral THE SKY stamp lands | SVG layers + Remotion |
| 2 | 3.2 to 6.0 | You didn't ask for the bathroom. You asked for حَمَام. Pigeons. | Kicker YOU ACTUALLY SAID, giant حَمَام perched on the sky, translit ḥamām, coral gloss PIGEONS | Word stamps in on the Arabic cue; three pigeons land on the letters; flock sweeps past on "pigeons" | Arabic HTML type over SVG |
| 3 | 6.0 to 9.6 | Same letters, one tiny mark apart: the shadda. | Split frame: sky (حَمَام) over sink (حَمَّام), a dashed divider | On "Same" the camera pushes in; on "shadda" the shadda mark glows gold and a callout ring snaps on | SVG magnifier + callout |
| 4 | 9.6 to 14.2 | This little w is the shadda. It doubles the letter under it. One meem turns into two. | Cream paper, giant م, the shadda character (coral w with eyes, arms, legs) | Character walks in and hops on the meem on "shadda"; on "doubles" the meem clones into مّ; counter 1 then 2 on "two" | Character animation |
| 5 | 14.2 to 19.4 | حَمَام, ha MAAM, pigeons. حَمَّام, ham MAAM, bathroom. Just hold the M. | Two torn-paper panels: rooftop sky with pigeons over a tiled bathroom | Stress bars: short bar for ḥa, long hold bar for the doubled M; on "hold" the shadda pulses and the HOLD THE M tag slams | SVG + beat-synced bars |
| 6 | 19.4 to 24.0 | Spot the little w. Mark on top? Bathroom. No mark? Pigeons. | Two hanging signs swung by the shadda character | On "Bathroom" the شدة sign swings forward with a gold glow; on "Pigeons" the plain sign swings and a pigeon pecks | Swing physics |
| 7 | 24.0 to 27.5 | One tiny mark. The sky, or the sink. | Poster split: sky + flock on top, sink + tiles below, giant shadda between | Top half irises in on "sky", bottom half on "sink" | Mask reveals |
| 8 | 27.5 to end | Follow Daily Arabic. You will never order pigeons again. | Sunset rooftop, wordmark Daily Arabic, Never order pigeons again., coral pill Follow @dailyarabicapp | Pill bounces in, shadda waves, pigeons lift off | CTA card |

## Hook and retention

- Frame 0 is the poster: WHERE'S THE BATHROOM? over the sunset rooftop with the pointing arm and the flock.
- New visual every 1 to 1.5 s: arm, sky stamp, word stamp, flock, push-in, shadda glow, character hop, clone, stress bars, sign swings, iris reveal, CTA pill.
- Payoff (the shadda reveals and doubles the meem) lands before 14.5 s.
- Open loop in the first second: why is he pointing at the sky.
- No dead air: music bed runs wall to wall, SFX on cues.

## Audio

- Voice: edge-tts en-US-AndrewMultilingualNeural at +13%, Arabic words voiced natively by ar-SA-HamedNeural at -6%.
- Music: original "Cairo Rooftop" bed (scripts/audio/make_music_v2.py), no vocals, 108 BPM, Hijaz colour, pickup fill in the first 0.45 s. Mixed at about 15% of the voice level (about -16 dB under the VO) with sidechain ducking.
- SFX: tick, pop, chime, whoosh on word cues.

## Check

- No em dashes anywhere.
- Fonts: Clash Display, Plus Jakarta Sans, Space Grotesk, Noto Naskh Arabic (licences vendored in public/fonts).
- Watermark: faded @dailyarabicapp centred at 75% down. No corner logo.
- Cover: frame 0, title inside the central 3:4 crop.
