# Adal pitch: 4 a.m., AI agents, and the Global Credit Passport (3D low-poly, first person)

- **Slug:** `adal-pitch-3d`
- **Format:** `adalpitch3d` (Remotion composition `AdalPitch`), Three.js scene rendered inside Remotion
- **Use:** personal pitch video for Dinassyl Smadil's QSTP Accelerate 2027 application, 2 minutes max
- **Voice:** `en-US-AndrewMultilingualNeural` for narration
- **Music:** original generated "Blue Hour Build" bed, `assets/music/adal-pitch-bed.mp3` (no vocals, lift in the first 0.5 s), mixed ~15% of the voice
- **Fonts:** Space Grotesk (display + numbers), Plus Jakarta Sans (captions + body). OFL, vendored in `public/fonts/`
- **Look:** Reel B craft. A low-poly world in warm light, walking point-of-view camera with head bob, one continuous lane from a 4 a.m. desk through an agent workshop, campus, Terminal 3, embassy, product shelf, a border arch, a giant passport, a Qatari bank tower, and a sunrise over the Doha skyline. Animated overlays, word-synced burned-in captions, SFX, grain and vignette.
- **Length target:** 100 to 115 s, strictly under 2:00

## Angle

Me at 4 a.m., filling in the QSTP Accelerate 2027 form, filming the pitch the form asked for, and letting AI agents build the video while I talk. The tiredness is the running joke, the clock ticks toward 4:00 a.m., the 4 AM stamp lands, and the video ends at sunrise.

## Storyboard

| Beat | Scene id | Spoken line (VO) | On screen (3D + overlay) | Tool |
| --- | --- | --- | --- | --- |
| 1. Hook | `four` | "It is four a.m. I am filling out the QSTP Accelerate 2027 form. They want a two minute personal pitch video." | Low-poly 4 a.m. room: desk, glowing laptop with the form open, a big wall clock ticking to 4:00, cold coffee, night window. Poster title on frame 0: IT IS 4 A.M. + clock chip + coral stamp 4:00 AM. | Three.js room, Space Grotesk |
| 2. The bit | `here` | "So here I am. Filming at four a.m. Honestly, me at four a.m. is the better version of this pitch." | Camera pushes past the desk and out the door into the lane; 3D second hand jumps to 12. Stamp: THE BETTER VERSION. | Three.js camera path |
| 3. Agents | `agents1` | "And I am not doing this alone. AI agents are making this video right now. They run on my laptop." | Agent workshop: three low-poly robots at work (coder with floating code blocks, builder placing scene blocks on a mini set, mixer at a pulsing desk). Pill: AI AGENTS. | Three.js robots |
| 4. Ship fast | `agents2` | "They write the code, build the scenes, and mix the sound. I tell them what to ship. That is how I work. I ship fast." | Three chips spring in on each word: writes the code / builds the scenes / mixes the sound. SHIP FAST stamp. | Overlay |
| 5. Who | `who` | "I am Dinassyl Smadil. Georgetown University in Qatar. International Economics, 4.0 GPA. Born in Kazakhstan, based in Doha." | Campus arch GU-Q, palms, hall. ID card: DINASSYL SMADIL, Georgetown University in Qatar, International Economics, GPA 4.0, Kazakhstan to Doha. | Three.js arch, ID card |
| 6. Terminal 3 | `t3` | "I was the first hire of Terminal 3's Qatar branch. Deep tech AI. I cold called accounts across MENA. I learned how to secure AI agents." | Glass T3 tower on the left, two low-poly planes crossing the sky. T3 card + chips: first hire, cold outreach MENA, securing agents. | Three.js tower + planes |
| 7. Embassy | `embassy` | "Before that, I interned at Kazakhstan's embassies in Saudi Arabia and the UAE. Visa documents, translations, identity checks, sensitive casework." | Embassy gate on the right, Kazakhstan flag, paper documents floating through a scanner beam. Consular card + four chips. | Three.js gate + sheets |
| 8. Products | `products` | "I also build my own. Tuyan Invest, Yarkab, Spark Cards, Desipli, Honoris. An economics olympiad in Saudi. And 24,000 followers." | Six lit plinths light up on each name, plus a 24,000 pillar and counter card. | Three.js plinths, overlay chips |
| 9. Problem | `pitch1` | "Here is the idea. Your credit history does not move with you. Someone pays back ten years of loans in India, Egypt, Pakistan or Kazakhstan. They land in Qatar, and they look like a thin file." | A traveller walks ahead of the camera carrying a glowing 10 YEARS ON TIME file. At the border arch the file greys out and flips to THIN FILE. Statement card. | Three.js traveller + arch |
| 10. Market | `pitch2` | "Qatar has 2.3 million migrants. The biggest corridors? India, Bangladesh, Nepal, Pakistan and Egypt." | Giant 2.3M card with 5 corridor flag chips dropping in on each name. The arch carries the same five flags. | Overlay flags |
| 11. Product | `pitch3` | "Adal is the Global Credit Passport. With consent, we retrieve your credit data from home, verify it, standardise it, and give the Qatari lender a source attributed, lender ready report. Or an API." | Giant low-poly passport book opens on the lane. Glowing data cards arc from the passport into the Qatari bank tower. Pipeline chips: consent, retrieve, verify, standardise, report or API. | Three.js passport + arc |
| 12. Model | `pitch4` | "The bank pays. The newcomer is the user." | Bank lobby glows as the report lands. Split card: THE BANK PAYS / THE NEWCOMER IS THE USER. Source attributed stamp. | Three.js bank tower, overlay |
| 13. The ask | `ask` | "So here is the ask. One bank design partner in Qatar, and one pilot corridor. If you lend in Qatar, let's talk." | Bank portico with the open door. Three ask cards: 1 BANK DESIGN PARTNER, 1 PILOT CORRIDOR, LET'S TALK. | Three.js portico, overlay |
| 14. Sign off | `sign` | "Adal. Global Credit Passport. Your history moves with you. I am Dinassyl Smadil. Back to sleep." | Camera looks down the lane to the Doha skyline, sun rises, sky turns dawn. Brand card: ADAL, GLOBAL CREDIT PASSPORT, Your history moves with you. Dinassyl Smadil, QSTP Accelerate 2027. | Three.js skyline + sunrise, overlay |

## Script (spoken)

1. It is four a.m. I am filling out the QSTP Accelerate 2027 form. They want a two minute personal pitch video.
2. So here I am. Filming at four a.m. Honestly, me at four a.m. is the better version of this pitch.
3. And I am not doing this alone. AI agents are making this video right now. They run on my laptop.
4. They write the code, build the scenes, and mix the sound. I tell them what to ship. That is how I work. I ship fast.
5. I am Dinassyl Smadil. Georgetown University in Qatar. International Economics, 4.0 GPA. Born in Kazakhstan, based in Doha.
6. I was the first hire of Terminal 3's Qatar branch. Deep tech AI. I cold called accounts across MENA. I learned how to secure AI agents.
7. Before that, I interned at Kazakhstan's embassies in Saudi Arabia and the UAE. Visa documents, translations, identity checks, sensitive casework.
8. I also build my own. Tuyan Invest, Yarkab, Spark Cards, Desipli, Honoris. An economics olympiad in Saudi. And 24,000 followers.
9. Here is the idea. Your credit history does not move with you. Someone pays back ten years of loans in India, Egypt, Pakistan or Kazakhstan. They land in Qatar, and they look like a thin file.
10. Qatar has 2.3 million migrants. The biggest corridors? India, Bangladesh, Nepal, Pakistan and Egypt.
11. Adal is the Global Credit Passport. With consent, we retrieve your credit data from home, verify it, standardise it, and give the Qatari lender a source attributed, lender ready report. Or an API.
12. The bank pays. The newcomer is the user.
13. So here is the ask. One bank design partner in Qatar, and one pilot corridor. If you lend in Qatar, let's talk.
14. Adal. Global Credit Passport. Your history moves with you. I am Dinassyl Smadil. Back to sleep.

## QA checklist

- 100 to 115 s, under 2:00, 1080x1920, 30 fps, H.264 + AAC.
- Hook on frame 0: IT IS 4 A.M., clock stamp, walking motion, music lift in the first half second.
- Every line follows the script, captions are word-synced, no em dashes anywhere.
- Music bed at ~15% of voice, ducked; SFX on key words.
- Payoff (the passport opens) before 75 s, ask lands, brand card readable at the end.
- Day arc: night at 4 a.m. to sunrise at the sign off.
