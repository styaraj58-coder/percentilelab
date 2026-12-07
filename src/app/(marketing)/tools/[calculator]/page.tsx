import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DateAlertBox } from "@/components/date-alert-box";
import { JsonLd } from "@/components/json-ld";
import { examDisplayName, exams } from "@/lib/exam-data";
import { calculatorPath, examSlugFromCalculator, SCORE_RULES } from "@/lib/score-rules";
import { SITE_URL } from "@/lib/site";
import { clipDescription } from "@/lib/seo";

import { PercentileCalculator } from "../score-calculator/percentile-calculator";
import { ScoreCalculator } from "../score-calculator/score-calculator";

type Props = { params: Promise<{ calculator: string }> };

// The name students search for: "MBA CET", "CAT", "UG BMS CET".
const searchName = (slug: string) => (slug === "mah-cet" ? "MBA CET" : (exams.find((e) => e.slug === slug)?.shortName ?? slug));

export function generateStaticParams() {
  return SCORE_RULES.map((rule) => ({ calculator: calculatorPath(rule.slug).replace("/tools/", "") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = examSlugFromCalculator((await params).calculator);
  const rule = SCORE_RULES.find((r) => r.slug === slug);
  if (!slug || !rule) return { title: "Calculator not found | Percentile Lab" };
  const name = searchName(slug);
  const title = `${name} Score Calculator 2027: Calculate Your Marks`;
  const description = clipDescription(`Free ${name} score calculator: enter correct and wrong answers to get your raw score under the real marking scheme. Includes a percentile calculator.`);
  return {
    title,
    description,
    alternates: { canonical: calculatorPath(slug) },
    openGraph: { type: "website", title, description },
  };
}

// A short worked example from the exam's own scheme, using its first group of questions.
function workedExample(slug: string) {
  const rule = SCORE_RULES.find((r) => r.slug === slug)!;
  const g = rule.groups[0];
  const correct = Math.round((rule.total * 0.6) / 5) * 5 || 30;
  const wrong = Math.round((rule.total * 0.2) / 5) * 5 || 10;
  const marks = correct * g.correctMarks - wrong * g.wrongMarks;
  const wrongPart = g.wrongMarks > 0 ? ` - ${wrong} x ${g.wrongMarks}` : "";
  const label = rule.groups.length > 1 ? `${correct} correct ${g.label}` : `${correct} correct`;
  return `${label}${g.wrongMarks > 0 ? ` and ${wrong} wrong` : ""}: ${correct} x ${g.correctMarks}${wrongPart} = ${Number.isInteger(marks) ? marks : marks.toFixed(2)} marks`;
}

export default async function ScoreCalculatorExamPage({ params }: Props) {
  const slug = examSlugFromCalculator((await params).calculator);
  const rule = SCORE_RULES.find((r) => r.slug === slug);
  const exam = exams.find((e) => e.slug === slug);
  if (!slug || !rule || !exam) notFound();

  const name = searchName(slug);
  const display = examDisplayName(exam);
  const negative = rule.groups.some((g) => g.wrongMarks > 0);
  const others = SCORE_RULES.filter((r) => r.slug !== slug);

  const faqs = [
    {
      question: `How is the ${name} score calculated?`,
      answer: `${rule.scheme.charAt(0).toUpperCase()}${rule.scheme.slice(1)}. The paper has ${exam.pattern.totalQuestions} in ${exam.pattern.duration}. Enter your correct and wrong answers above to get your raw score.`,
    },
    {
      question: `Is there negative marking in ${name}?`,
      answer: negative
        ? `Yes. ${rule.scheme.charAt(0).toUpperCase()}${rule.scheme.slice(1)}. Unattempted questions never lose marks.`
        : `No. ${name} has no negative marking, so a wrong answer costs nothing and it is worth answering every question.`,
    },
    {
      question: `How do I convert my ${name} marks to a percentile?`,
      answer: `A percentile depends on how every other candidate scored, so marks alone cannot give an exact percentile. Once you know your rank and the number of candidates, use the percentile calculator on this page. To see where you stand among real test-takers before the exam, take a timed mock on Percentile Lab.`,
    },
    {
      question: `What is the difference between raw score and percentile?`,
      answer: `The raw score is the marks you earned under the marking scheme. The percentile is the share of candidates who scored below you. Colleges usually shortlist on percentile.`,
    },
    {
      question: `How many questions are there in ${name}?`,
      answer: `${exam.pattern.totalQuestions} in ${exam.pattern.duration}.`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 [&>*]:max-w-3xl">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Free tools", item: `${SITE_URL}/tools/score-calculator` },
            { "@type": "ListItem", position: 3, name: `${name} score calculator`, item: `${SITE_URL}${calculatorPath(slug)}` },
          ],
        }}
      />

      <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">Free tool</p>
      <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">{name} score calculator 2027</h1>
      <p className="mt-3 text-brand-ink/70">
        Work out your raw {display} score from your correct and wrong answers, using the real marking scheme:{" "}
        <strong>{rule.scheme}</strong>. The paper has {exam.pattern.totalQuestions} in {exam.pattern.duration}.
      </p>

      <div className="mt-8">
        <ScoreCalculator fixedSlug={slug} />
      </div>

      <section className="mt-12" aria-labelledby="how-heading">
        <h2 id="how-heading" className="text-2xl font-bold text-brand-navy">How the {name} score is calculated</h2>
        <p className="mt-3 text-sm leading-relaxed text-brand-ink/80">
          {rule.scheme.charAt(0).toUpperCase()}
          {rule.scheme.slice(1)}. {negative ? "Questions you leave blank never lose marks." : "Because there is no negative marking, leave nothing blank."}
        </p>
        <p className="mt-3 rounded-xl bg-brand-cream p-4 text-sm text-brand-navy">
          <span className="font-semibold">Example - </span>
          {workedExample(slug)}
        </p>
      </section>

      <section className="mt-12" aria-labelledby="percentile-heading">
        <h2 id="percentile-heading" className="text-2xl font-bold text-brand-navy">From score to {name} percentile</h2>
        <p className="mt-3 text-sm leading-relaxed text-brand-ink/80">
          Marks do not map to one fixed percentile: it depends on how everyone else scored. If you know your rank and the
          number of candidates, this calculator gives your percentile, or the rank you need for a target.
          {slug === "mah-cet" && (
            <>
              {" "}
              For the full picture, read{" "}
              <Link href="/blog/mba-cet-percentile-vs-marks-how-percentile-is-calculated" className="font-semibold text-brand-navy underline hover:text-brand-gold">
                MBA CET percentile vs marks
              </Link>
              .
            </>
          )}
        </p>
        <div className="mt-5">
          <PercentileCalculator examName={name} />
        </div>
      </section>

      <section className="mt-12 rounded-2xl bg-brand-navy p-6 text-white sm:p-8">
        <h2 className="text-xl font-bold">See where you really stand</h2>
        <p className="mt-2 text-sm text-white/75">
          A calculator gives you marks. A timed {name} mock gives you a percentile against other students, a section-wise
          breakdown and your time per question.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/sample-test" className="rounded-md bg-brand-gold px-5 py-2.5 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-gold-light">
            Try 10 free questions
          </Link>
          <Link href={`/register?exam=${slug}`} className="rounded-md border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
            Free {name} mocks
          </Link>
          <Link href={`/exams/${slug}`} className="rounded-md border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
            {name} exam guide
          </Link>
        </div>
      </section>

      <DateAlertBox examSlug={slug} className="mt-8" />

      <section className="mt-12" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-2xl font-bold text-brand-navy">{name} score calculator FAQs</h2>
        <div className="mt-5 divide-y divide-black/10 rounded-2xl border border-black/10 bg-white">
          {faqs.map((faq) => (
            <details key={faq.question} className="group px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-brand-navy">
                {faq.question}
                <span className="text-xl leading-none text-brand-gold transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-brand-ink/75">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="mt-10 text-sm text-brand-ink/70">
        Other calculators:{" "}
        {others.map((r, i) => (
          <span key={r.slug}>
            {i > 0 && " · "}
            <Link href={calculatorPath(r.slug)} className="font-semibold text-brand-navy hover:text-brand-gold">
              {searchName(r.slug)}
            </Link>
          </span>
        ))}
        {" · "}
        <Link href="/tools/percentile-calculator" className="font-semibold text-brand-navy hover:text-brand-gold">
          Percentile calculator
        </Link>
      </p>
    </div>
  );
}
