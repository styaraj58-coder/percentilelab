import type { Metadata } from "next";
import Link from "next/link";

import { prisma } from "@/lib/prisma";

import { SampleQuiz, type SampleQuestion } from "./sample-quiz";

export const metadata: Metadata = {
  title: "Free Sample Test - 10 Practice Questions, No Signup | Percentile Lab",
  description:
    "Try 10 free management entrance practice questions - quant, reasoning and verbal ability - with instant results and a written explanation for every question. No signup needed.",
  alternates: { canonical: "/sample-test" },
};

// A different random set on every visit.
export const dynamic = "force-dynamic";

function shuffle<T>(items: T[]) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const SAMPLE_SIZE = 10;

// Section names vary between tests ("Quants", "Verbal Ability & RC", ...), so
// group them into the three areas the sample is balanced across.
function areaOf(sectionName: string) {
  const name = sectionName.toLowerCase();
  if (/quant/.test(name)) return "quant";
  if (/reason/.test(name)) return "reasoning";
  return "verbal";
}

async function pickQuestions(): Promise<SampleQuestion[]> {
  // Plain-text, standalone questions with a written explanation, from
  // free-preview tests only. The page promises explanations, so a question
  // without one never makes the cut.
  const rows = await prisma.question.findMany({
    where: {
      passageId: null,
      imageUrl: null,
      explanation: { not: null },
      NOT: { explanation: "" },
      section: { test: { published: true, isFreePreview: true } },
    },
    select: {
      id: true,
      text: true,
      section: { select: { name: true } },
      options: {
        orderBy: { order: "asc" },
        select: { id: true, text: true, imageUrl: true, isCorrect: true },
      },
    },
  });

  // Sectional tests are copied once per exam, so the same question can appear
  // several times in the pool; keep one copy of each.
  const seen = new Set<string>();
  const usable = shuffle(rows).filter((q) => {
    const key = q.text.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return (
      q.text.length <= 600 &&
      q.options.length >= 4 &&
      q.options.length <= 5 &&
      q.options.filter((o) => o.isCorrect).length === 1 &&
      q.options.every((o) => !o.imageUrl && o.text.trim().length > 0)
    );
  });

  // Take questions from quant, reasoning and verbal in turn so every set is
  // a mix, falling back to whatever is left if one area runs short.
  const byArea = new Map<string, typeof usable>();
  for (const q of usable) {
    const area = areaOf(q.section.name);
    byArea.set(area, [...(byArea.get(area) ?? []), q]);
  }
  const queues = [...byArea.values()];
  const picked: typeof usable = [];
  while (picked.length < SAMPLE_SIZE && queues.some((queue) => queue.length > 0)) {
    for (const queue of queues) {
      const next = queue.shift();
      if (next && picked.length < SAMPLE_SIZE) picked.push(next);
    }
  }

  return shuffle(picked).map((q) => ({
    id: q.id,
    text: q.text,
    sectionName: q.section.name,
    options: q.options.map((o) => ({ id: o.id, text: o.text })),
  }));
}

export default async function SampleTestPage() {
  const questions = await pickQuestions();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 [&>*]:max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">
        Free sample test
      </p>
      <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">
        Try 10 questions - no signup needed
      </h1>
      <p className="mt-3 text-brand-ink/70">
        A quick taste of the practice on Percentile Lab: 10 questions drawn from
        our free tests across quant, reasoning and verbal ability, each with a
        written explanation. Submit to see your score, the correct answers and
        explanations. You get a fresh set every time you reload.
      </p>

      <p className="mt-3 text-sm text-brand-ink/70">
        Prefer to read at your own pace?{" "}
        <Link href="/practice-questions" className="font-semibold text-brand-navy underline hover:text-brand-gold">
          Browse free practice questions with answers
        </Link>
        .
      </p>

      <div className="mt-10">
        {questions.length > 0 ? (
          <SampleQuiz questions={questions} />
        ) : (
          <p className="rounded-xl border border-dashed border-brand-navy/20 bg-white p-8 text-center text-brand-ink/60">
            Sample questions aren&apos;t available right now - please check back soon.
          </p>
        )}
      </div>
    </div>
  );
}
