export type PeelStep = {
  tag: string;
  letters?: string[];
  arabic: string;
  translit: string;
  english: string;
  noteArabic?: string;
  noteLatin?: string;
};

export type PeelEntry = {
  id: string;
  hookTop: string;
  hookAccent: string;
  rootDisplay: string;
  rootMeaning: string;
  word: string;
  steps: PeelStep[];
  sentenceEnglish: string;
  recap: Array<{ tag: string; arabic: string; translit: string; english: string }>;
  ctaLine: string;
  ctaAction: string;
};

export const PEEL_REELS: PeelEntry[] = [
  {
    id: "peel-01",
    hookTop: "This one Arabic word",
    hookAccent: "is a whole sentence.",
    rootDisplay: "ع-م-ل",
    rootMeaning: "to do, to work",
    word: "استعملناه",
    steps: [
      {
        tag: "ROOT",
        letters: ["ع", "م", "ل"],
        arabic: "ع-م-ل",
        translit: "ʿamila",
        english: "to do · to work",
        noteArabic: "جذر",
        noteLatin: "3 letters carry the core meaning",
      },
      {
        tag: "FORM X",
        arabic: "استعمل",
        translit: "istaʿmala",
        english: "to use",
        noteArabic: "اِسْتَفْعَلَ",
        noteLatin: "Form X pattern — “to seek to do”",
      },
      {
        tag: "+ WE",
        arabic: "استعملنا",
        translit: "istaʿmalnā",
        english: "we used",
        noteArabic: "ـنا",
        noteLatin: "attached pronoun: we",
      },
      {
        tag: "+ IT",
        arabic: "استعملناه",
        translit: "istaʿmalnāhu",
        english: "we used it",
        noteArabic: "ـه",
        noteLatin: "attached pronoun: him / it",
      },
    ],
    sentenceEnglish: "We used it.",
    recap: [
      { tag: "ROOT", arabic: "ع-م-ل", translit: "ʿamila", english: "to do, to work" },
      { tag: "FORM X", arabic: "استعمل", translit: "istaʿmala", english: "to use" },
      { tag: "WE", arabic: "استعملنا", translit: "istaʿmalnā", english: "we used" },
      { tag: "IT", arabic: "استعملناه", translit: "istaʿmalnāhu", english: "we used it" },
    ],
    ctaLine: "Tap any word in Daily Arabic to see its root and level.",
    ctaAction: "Link in bio.",
  },
];
