// Marking rules for the score calculators, from each exam's published scheme
// (see exam-data.ts). CAT scores MCQs and type-in-the-answer (TITA) questions
// separately: wrong MCQs lose a mark, wrong TITAs lose nothing.
export type ScoreGroup = { key: string; label: string; correctMarks: number; wrongMarks: number };
export type ScoreRule = {
  slug: string;
  name: string;
  total: number;
  approxTotal?: boolean;
  scheme: string;
  groups: ScoreGroup[];
};

export const SCORE_RULES: ScoreRule[] = [
  {
    slug: "mah-cet",
    name: "MAH-CET (MBA/MMS)",
    total: 150,
    scheme: "+1 per correct answer, no negative marking",
    groups: [{ key: "all", label: "Questions", correctMarks: 1, wrongMarks: 0 }],
  },
  {
    slug: "cat",
    name: "CAT",
    total: 68,
    approxTotal: true,
    scheme: "+3 per correct answer, -1 per wrong MCQ, no negative marking on TITA",
    groups: [
      { key: "mcq", label: "MCQs", correctMarks: 3, wrongMarks: 1 },
      { key: "tita", label: "TITA (type-in answers)", correctMarks: 3, wrongMarks: 0 },
    ],
  },
  {
    slug: "mat",
    name: "MAT",
    total: 150,
    scheme: "+1 per correct answer, -0.25 per wrong answer",
    groups: [{ key: "all", label: "Questions", correctMarks: 1, wrongMarks: 0.25 }],
  },
  {
    slug: "atma",
    name: "ATMA",
    total: 180,
    scheme: "+1 per correct answer, -0.25 per wrong answer",
    groups: [{ key: "all", label: "Questions", correctMarks: 1, wrongMarks: 0.25 }],
  },
  {
    slug: "ug-bms-cet",
    name: "UG BMS CET",
    total: 100,
    scheme: "+1 per correct answer, no negative marking",
    groups: [{ key: "all", label: "Questions", correctMarks: 1, wrongMarks: 0 }],
  },
];

// The address of each exam's own calculator page, named the way students
// search for it ("mba-cet-score-calculator").
const PAGE_NAME: Record<string, string> = { "mah-cet": "mba-cet" };

export function calculatorPath(examSlug: string) {
  return `/tools/${PAGE_NAME[examSlug] ?? examSlug}-score-calculator`;
}

// "mba-cet-score-calculator" -> "mah-cet"
export function examSlugFromCalculator(calculator: string) {
  const base = calculator.replace(/-score-calculator$/, "");
  if (base === calculator) return null;
  const rule = SCORE_RULES.find((r) => (PAGE_NAME[r.slug] ?? r.slug) === base);
  return rule ? rule.slug : null;
}
