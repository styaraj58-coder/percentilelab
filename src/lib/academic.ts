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
  // A short written profile, shown on the About page.
  bio?: string;
  expertise?: string[];
};

export const founder: Educator = {
  name: "Satya Raj",
  role: "Founder, Product Manager and Aptitude Trainer",
  credentials: [
    "99+ percentile in MAH MBA CET",
    "5+ years in test preparation",
    "Mentored 2,000+ students",
    "PGDM, Marketing & Finance",
  ],
  subjects: ["Quantitative Aptitude", "Logical Reasoning"],
  photo: "/images/satya-raj-headshot.jpg",
  bio: "Satya Raj started Percentile Lab after scoring 99+ percentile in MAH MBA CET. In more than 5 years in test preparation he has taught Quantitative Aptitude and Logical Reasoning and mentored over 2,000 students, and he leads a team of exam-preparation experts who check every question.",
  expertise: [
    "MAH MBA CET preparation",
    "Competitive exam strategy",
    "Career guidance and counselling",
    "Marketing",
  ],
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
