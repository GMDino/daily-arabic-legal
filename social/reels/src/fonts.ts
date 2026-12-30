import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

const interWeights: Array<[string, string]> = [
  ['400', 'Inter-Regular.woff2'],
  ['500', 'Inter-Medium.woff2'],
  ['600', 'Inter-SemiBold.woff2'],
  ['700', 'Inter-Bold.woff2'],
];

for (const [weight, file] of interWeights) {
  loadFont({family: 'Inter', url: staticFile(`fonts/${file}`), weight});
}

loadFont({family: 'Instrument Serif', url: staticFile('fonts/InstrumentSerif-Regular.ttf'), weight: '400', style: 'normal'});
loadFont({family: 'Instrument Serif', url: staticFile('fonts/InstrumentSerif-Italic.ttf'), weight: '400', style: 'italic'});

loadFont({
  family: 'Space Grotesk',
  url: staticFile('fonts/SpaceGrotesk-Variable.ttf'),
  weight: '300 700',
});

loadFont({
  family: 'Noto Naskh Arabic',
  url: staticFile('fonts/NotoNaskhArabic-Variable.ttf'),
  weight: '400 700',
});
