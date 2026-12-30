const HARAKAT = /[\u064B-\u065F\u0670\u0640]/g;

export const fitArabic = (text: string, preferredSize: number, maxWidth: number): number => {
  const base = text.replace(HARAKAT, '');
  const letters = [...base].filter((c) => c !== ' ').length;
  const spaces = base.length - letters;
  const widthEm = letters * 0.42 + spaces * 0.3;
  return Math.floor(Math.min(preferredSize, maxWidth / Math.max(widthEm, 0.5)));
};
