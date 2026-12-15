import type { Metadata } from "next";
import Link from "next/link";

import { auth } from "@/auth";
import { EnquireNow } from "@/components/enquire-now";
import { JsonLd } from "@/components/json-ld";
import { exams } from "@/lib/exam-data";
import { coursePrices, formatPrice, freeAccountFeatures, testSeries } from "@/lib/plans";
import { calculatorPath } from "@/lib/score-rules";
import { clipDescription } from "@/lib/seo";
import { EXAM_TARGET_EXAM, SITE_URL } from "@/lib/site";
import { getPublishedTests, isDiagnosticTest, isSectionalTest, summariseTests } from "@/lib/tests-data";

const PATH = "/free-mba-cet-mock-test";
const TITLE = "Free MBA CET Mock Tests 2027 with Percentile Analysis";
const DESCRIPTION = clipDescription(
  "Take free MBA CET (MAH-CET) mock tests online: full-length 150-question mocks, diagnostics and sectional tests with percentile, analysis and solutions. Free account."
);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "website", title: TITLE, description: DESCRIPTION },
};

const exam = exams.find((e) => e.slug === "mah-cet")!;
const targetExam = EXAM_TARGET_EXAM[exam.slug];

// "MBA CET Mock 7" before "MBA CET Mock 10", whatever order they were added in.
const byTitle = (a: { title: string }, b: { title: string }) =>
  a.title.localeCompare(b.title, "en", { numeric: true, sensitivity: "base" });

const linkClass = "font-semibold text-brand-navy underline decoration-brand-gold underline-offset-2 hover:text-brand-gold";

export default async function FreeMbaCetMockTestPage() {
  const [session, allTests] = await Promise.all([auth(), getPublishedTests()]);

  const free = allTests.filter((t) => t.targetExam === targetExam && t.isFreePreview).sort(byTitle);
  const questionsIn = (t: (typeof free)[number]) => t.sections.reduce((sum, s) => sum + s._count.questions, 0);
  const groups = [
    { title: "Full-length mocks", items: free.filter((t) => !isSectionalTest(t.title) && !isDiagnosticTest(t.title)) },
    { title: "Diagnostic tests", items: free.filter((t) => !isSectionalTest(t.title) && isDiagnosticTest(t.title)) },
    { title: "Sectional tests", items: free.filter((t) => isSectionalTest(t.title)) },
  ].filter((group) => group.items.length > 0);
  const [fullLength, diagnostic, sectional] = ["Full-length mocks", "Diagnostic tests", "Sectional tests"].map(
    (title) => groups.find((g) => g.title === title)?.items.length ?? 0
  );
  // The free full-length mocks match the real paper only if every one is 150
  // questions in 120 minutes; say so only when that is true.
  const freeSummary = summariseTests(free, targetExam, exam.pattern);
  const followsPattern = freeSummary.fullLength > 0 && freeSummary.onCurrentPattern === freeSummary.fullLength;

  const examDays = exam.tentativeDates.filter((d) => /exam day/i.test(d.label));
  const startHref = session?.user ? "/student" : `/register?exam=${exam.slug}`;
  const startLabel = session?.user ? "Open your free tests" : "Create free account and start";

  const facts = [
    { label: "Free full-length mocks", value: String(fullLength) },
    { label: "Free sectional tests", value: String(sectional) },
    { label: "Free diagnostic tests", value: String(diagnostic) },
    { label: "Cost", value: "₹0 with a free account" },
    { label: "Real paper", value: `${exam.pattern.totalQuestions} in ${exam.pattern.duration}` },
  ].filter((fact) => !/^0$/.test(fact.value));

  const faqs = [
    {
      question: "Are these MBA CET mock tests really free?",
      answer: `Yes. Every test listed on this page is free with a free Percentile Lab account. Registration does not ask for payment details. The other ${exam.shortName} mocks are in the Test Series (${formatPrice(testSeries.price)}) and the live course, and you never need either to use the free tests.`,
    },
    {
      question: "Do I need to sign up to take a free MBA CET mock test?",
      answer:
        "Yes, the full mocks, diagnostics and sectional tests run inside your student portal, so you need a free account. If you would rather not sign up yet, the 10 free sample questions need no account at all.",
    },
    {
      question: "How many questions and how much time does the real MBA CET have?",
      answer: `The MBA CET (MAH-CET) paper is ${exam.pattern.totalQuestions} in ${exam.pattern.duration}: ${exam.pattern.sections.map((s) => `${s.name} (${s.questions})`).join(", ")}. Marking is ${exam.pattern.markingScheme}. Confirm the pattern on the official CET Cell notification.`,
    },
    {
      question: "When is MBA CET 2027?",
      answer: examDays.length
        ? `The State CET Cell's provisional schedule has ${examDays.map((d) => `${d.label.replace(/^Exam day - /, "")} on ${d.window}`).join(" and ")}. Dates can change, so check cetcell.mahacet.org for the final timetable.`
        : "Check cetcell.mahacet.org for the official MBA CET dates.",
    },
    {
      question: "What do I get after a free MBA CET mock test?",
      answer: `After every free mock you get: ${freeAccountFeatures.slice(2).map((f) => f.toLowerCase()).join("; ")}. You can see a sample report before you start.`,
    },
    {
      question: "How is my percentile worked out?",
      answer:
        "It compares your score with the best scores of the other students who took the same test on Percentile Lab. It is a practice estimate, not the CET Cell's official percentile. Retakes are allowed, and your best attempt is the one that counts.",
    },
    {
      question: "Which free MBA CET mock test should I start with?",
      answer:
        "Start with a diagnostic test to see where you stand, then take a full-length mock under the real timer, and use the sectional tests to work on the sections where you lost marks.",
    },
  ];

  const steps = [
    { title: "Create a free account", text: `Register and choose ${exam.shortName} as your exam. It takes a minute.` },
    { title: "Open your student portal", text: "The free MBA CET mock tests are listed there, ready to start." },
    { title: "Take a timed test, then read the analysis", text: "Your score, percentile, section-wise breakdown and a solution for every question." },
  ];

  const paper = exam.pattern.sections;

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <EnquireNow />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Free MBA CET mock tests", item: `${SITE_URL}${PATH}` },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-brand-ink/50">
        <Link href="/" className="hover:text-brand-navy">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-brand-ink/70">Free MBA CET mock tests</span>
      </nav>

      <div className="mt-6 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">MBA CET (MAH-CET) 2027</p>
        <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">Free MBA CET mock tests</h1>
        <p className="mt-3 text-brand-ink/70">
          Practise the MBA CET (MAH-CET) online with free mock tests that run under a live timer, like exam day.
          {fullLength > 0 && ` Take ${fullLength} free full-length ${fullLength === 1 ? "mock" : "mocks"}`}
          {diagnostic > 0 && `, ${diagnostic} diagnostic ${diagnostic === 1 ? "test" : "tests"}`}
          {sectional > 0 && ` and ${sectional} sectional ${sectional === 1 ? "test" : "tests"}`}
          {fullLength > 0 && ", each with your percentile, a section-wise breakdown and written solutions."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={startHref}
            className="rounded-md bg-brand-navy px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
          >
            {startLabel}
          </Link>
          <Link
            href="/sample-test"
            className="rounded-md border border-brand-navy/20 px-6 py-3 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-cream"
          >
            Try 10 free questions, no signup
          </Link>
        </div>
      </div>

      <dl className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {facts.map((fact) => (
          <div key={fact.label} className="rounded-xl border border-brand-navy/10 bg-white px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-brand-gold">{fact.label}</dt>
            <dd className="mt-1 text-sm font-semibold text-brand-navy">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-14" aria-labelledby="free-tests-heading">
        <h2 id="free-tests-heading" className="text-2xl font-bold text-brand-navy">
          Free MBA CET mock tests you can take today
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-brand-ink/70">
          Every test below is free with a free account. They open in your student portal.
          {followsPattern && ` The full-length mocks follow the real paper: ${exam.pattern.totalQuestions} in ${exam.pattern.duration}.`}
        </p>
        {groups.length > 0 ? (
          <div className="mt-6 space-y-8">
            {groups.map((group) => (
              <div key={group.title}>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-ink/50">
                  Free {group.title.toLowerCase()} ({group.items.length})
                </h3>
                <ul className="mt-3 grid divide-y divide-black/5 rounded-xl border border-black/5 bg-white sm:grid-cols-2 sm:divide-y-0">
                  {group.items.map((test) => (
                    <li
                      key={test.id}
                      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-black/5 px-4 py-3 text-sm sm:border-b"
                    >
                      <span className="font-medium text-brand-navy">{test.title}</span>
                      <span className="text-xs text-brand-ink/60">
                        {questionsIn(test)} questions · {test.durationMinutes} min
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-brand-ink/70">New free MBA CET mocks are being added. Check back soon.</p>
        )}
        <div className="mt-6">
          <Link
            href={startHref}
            className="inline-block rounded-md bg-brand-navy px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
          >
            {startLabel}
          </Link>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="how-heading">
        <h2 id="how-heading" className="text-2xl font-bold text-brand-navy">
          How to take a free MBA CET mock test
        </h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-black/10 bg-white p-6">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gold/15 text-sm font-bold text-brand-gold">
                {i + 1}
              </span>
              <h3 className="mt-3 font-semibold text-brand-navy">{step.title}</h3>
              <p className="mt-1 text-sm text-brand-ink/70">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 grid gap-8 lg:grid-cols-2" aria-labelledby="included-heading">
        <div>
          <h2 id="included-heading" className="text-2xl font-bold text-brand-navy">
            What a free account includes
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-brand-ink/80">
            {freeAccountFeatures.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-brand-gold">✓</span>
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm">
            <Link href="/sample-report" className={linkClass}>
              See a sample analysis report &rarr;
            </Link>
          </p>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-brand-navy">MBA CET exam pattern</h2>
          <p className="mt-2 text-sm text-brand-ink/70">
            {exam.pattern.totalQuestions} in {exam.pattern.duration}. {exam.pattern.markingScheme}.
          </p>
          <ul className="mt-4 divide-y divide-black/5 rounded-xl border border-black/5 bg-white text-sm">
            {paper.map((section) => (
              <li key={section.name} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <span className="font-medium text-brand-navy">{section.name}</span>
                <span className="text-brand-ink/60">{section.questions}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-brand-ink/60">
            Confirm on the official CET Cell notification.{" "}
            <Link href={`/exams/${exam.slug}`} className={linkClass}>
              Full MBA CET syllabus and dates
            </Link>
          </p>
        </div>
      </section>

      <section className="mt-14 rounded-2xl border border-black/5 bg-brand-cream p-6 sm:p-8">
        <h2 className="text-xl font-bold text-brand-navy">Want more than the free MBA CET mocks?</h2>
        <p className="mt-2 max-w-2xl text-sm text-brand-ink/75">
          The Test Series ({formatPrice(testSeries.price)}) unlocks the rest of the {exam.shortName} mocks and sectional
          tests. The live course{coursePrices[exam.slug] != null ? ` (${formatPrice(coursePrices[exam.slug])})` : ""}{" "}
          adds classes, recordings and doubt solving. Neither is needed for the free tests above.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/test-series/${exam.slug}`}
            className="rounded-md border border-brand-navy/20 px-6 py-3 text-sm font-semibold text-brand-navy transition-colors hover:bg-white"
          >
            See the MBA CET test series
          </Link>
          <Link
            href={`/courses/${exam.slug}`}
            className="rounded-md border border-brand-navy/20 px-6 py-3 text-sm font-semibold text-brand-navy transition-colors hover:bg-white"
          >
            See the MBA CET course
          </Link>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-2xl font-bold text-brand-navy">
          Free MBA CET mock test FAQs
        </h2>
        <div className="mt-6 max-w-3xl divide-y divide-black/10 rounded-2xl border border-black/10 bg-white">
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

      <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-black/5 bg-white p-6 text-sm">
        <Link href="/practice-questions" className={linkClass}>
          Free MBA CET practice questions &rarr;
        </Link>
        <Link href={calculatorPath(exam.slug)} className={linkClass}>
          MBA CET score calculator &rarr;
        </Link>
        <Link href="/colleges" className={linkClass}>
          MBA colleges and fees &rarr;
        </Link>
        <Link href="/blog" className={linkClass}>
          MBA CET preparation articles &rarr;
        </Link>
      </div>
    </div>
  );
}
