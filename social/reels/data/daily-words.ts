export type DailyWordEntry = {
  id: string;
  level: string;
  arabic: string;
  translit: string;
  english: string;
  exampleArabic: string;
  exampleEnglish: string;
  outroTitle: string;
  outroLine: string;
};

export const DAILY_WORDS: DailyWordEntry[] = [
  {
    id: "word-01",
    level: "A2",
    arabic: "طائرة",
    translit: "ṭā'ira",
    english: "airplane",
    exampleArabic: "أَرَى الطَّائِرَةَ فِي السَّمَاءِ",
    exampleEnglish: "I see the airplane in the sky.",
    outroTitle: "Word 1 of your A2 sprint",
    outroLine: "Comment if you'd use it",
  },
  {
    id: "word-02",
    level: "A2",
    arabic: "كتاب",
    translit: "kitāb",
    english: "book",
    exampleArabic: "أَقْرَأُ كِتَابًا كُلَّ يَوْمٍ",
    exampleEnglish: "I read a book every day.",
    outroTitle: "Word 2 of your A2 sprint",
    outroLine: "Comment if you'd use it",
  },
  {
    id: "word-03",
    level: "A2",
    arabic: "مطر",
    translit: "maṭar",
    english: "rain",
    exampleArabic: "المَطَرُ جَمِيلٌ اليَوْمَ",
    exampleEnglish: "The rain is beautiful today.",
    outroTitle: "Word 3 of your A2 sprint",
    outroLine: "Comment if you'd use it",
  },
];
