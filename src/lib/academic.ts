// Who teaches and how the question bank is kept honest - shown on the About
// page and the homepage. Only confirmed facts go here; a faculty list that is
// empty is simply not shown.
import { unstable_cache } from "next/cache";

import { prisma } from "@/lib/prisma";

export type Educator = {
  name: string;
  role: string;
  // e.g. "MBA CET 99 percentile", "8 years teaching Quant"
  credentials: string[];
  // Sections or subjects this person teaches or writes questions for.
  subjects?: string[];
  photo?: string;
};

export const founder: Educator = {
  name: "Satya Raj",
  role: "Founder",
  credentials: ["CET 99%iler"],
  photo: "/images/satya-raj-headshot.jpg",
};

// Add each faculty member once their details are confirmed.
export const faculty: Educator[] = [];

// Live numbers about the published question bank.
export const getQuestionBankStats = unstable_cache(
  async () => {
    const published = { section: { test: { published: true } } };
    const [questions, explained, tests] = await Promise.all([
      prisma.question.count({ where: published }),
      prisma.question.count({
        where: { ...published, explanation: { not: null }, NOT: { explanation: "" } },
      }),
      prisma.test.count({ where: { published: true } }),
    ]);
    return {
      questions,
      explained,
      tests,
      explainedShare: questions > 0 ? Math.round((explained / questions) * 100) : 0,
    };
  },
  ["question-bank-stats"],
  { revalidate: 600, tags: ["tests"] }
);
