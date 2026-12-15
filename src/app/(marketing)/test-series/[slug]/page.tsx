import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { auth } from "@/auth";
import { EnrolCta } from "@/components/enrol-cta";
import { EnquireNow } from "@/components/enquire-now";
import { JsonLd } from "@/components/json-ld";
import { clipDescription } from "@/lib/seo";
import { examDisplayName, exams } from "@/lib/exam-data";
import { formatPrice, testSeries } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { EXAM_TARGET_EXAM, SITE_URL } from "@/lib/site";
import { getPublishedTests, isDiagnosticTest, isSectionalTest, summariseTests } from "@/lib/tests-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const exam = exams.find((e) => e.slug === slug);
  if (!exam) return { title: "Test series not found | Percentile Lab" };

  const name = examDisplayName(exam);
  const title = `${name} Test Series: Mocks and Sectional Tests`;
  const description = clipDescription(`${name} test series: every full-length mock and sectional test listed by name, with percentile, section-wise and time-per-question analysis.`);

  return {
    title,
    description,
    alternates: { canonical: `/test-series/${exam.slug}` },
    openGraph: { type: "website", title, description },
  };
}

// "MBA CET Mock 6" before "MBA CET Mock 10", whatever order they were added in.
const byTitle = (a: { title: string }, b: { title: string }) =>
  a.title.localeCompare(b.title, "en", { numeric: true, sensitivity: "base" });

export default async function TestSeriesPage({ params }: Props) {
  const { slug } = await params;
  const exam = exams.find((e) => e.slug === slug);
  if (!exam) notFound();

  const name = examDisplayName(exam);
  const targetExam = EXAM_TARGET_EXAM[exam.slug];
  const [session, allTests, explained, totalQuestions] = await Promise.all([
    auth(),
    getPublishedTests(),
    prisma.question.count({
      where: { explanation: { not: null }, NOT: { explanation: "" }, section: { test: { published: true, targetExam } } },
    }),
    prisma.question.count({ where: { section: { test: { published: true, targetExam } } } }),
  ]);
  const tests = allTests.filter((t) => t.targetExam === targetExam).sort(byTitle);
  const summary = summariseTests(allTests, targetExam, exam.pattern);
  const explainedShare = totalQuestions > 0 ? Math.round((explained / totalQuestions) * 100) : 0;

  const groups = [
    { title: "Full-length mocks", items: tests.filter((t) => !isSectionalTest(t.title) && !isDiagnosticTest(t.title)) },
    { title: "Sectional tests", items: tests.filter((t) => isSectionalTest(t.title)) },
    { title: "Diagnostic tests", items: tests.filter((t) => !isSectionalTest(t.title) && isDiagnosticTest(t.title)) },
  ].filter((group) => group.items.length > 0);

  const facts = [
    { label: "Full-length mocks", value: String(summary.fullLength) },
    { label: "Sectional tests", value: String(summary.sectional) },
    { label: "Free to start", value: `${summary.free} of ${summary.total}` },
    { label: "Questions with written solutions", value: totalQuestions > 0 ? `${explainedShare}%` : "-" },
    { label: "Retakes", value: "Unlimited - every attempt keeps its own analysis" },
    ...(testSeries.validity ? [{ label: "Access validity", value: testSeries.validity }] : []),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <EnquireNow />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Test series", item: `${SITE_URL}/test-series` },
            { "@type": "ListItem", position: 3, name: `${name} test series`, item: `${SITE_URL}/test-series/${exam.slug}` },
          ],
        }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-brand-ink/50">
        <Link href="/" className="hover:text-brand-navy">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/test-series" className="hover:text-brand-navy">Test series</Link>
        <span className="mx-2">/</span>
        <span className="text-brand-ink/70">{name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">{name} test series</p>
          <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">{name} {testSeries.name}</h1>
          <p className="mt-3 max-w-2xl text-brand-ink/70">
            Timed {name} mocks and sectional tests with your percentile,
            section-wise score, time spent on every question and a written
            solution to review. No live classes - just practice and analysis.
          </p>

          <dl className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-xl border border-brand-navy/10 bg-white px-4 py-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-gold">{fact.label}</dt>
                <dd className="mt-1 text-sm font-semibold text-brand-navy">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 text-sm">
            <Link href="/sample-report" className="font-semibold text-brand-navy hover:text-brand-gold">
              See a sample report - what you get after every mock &rarr;
            </Link>
          </p>

          {summary.fullLength > 0 && summary.onCurrentPattern < summary.fullLength && (
            <p className="mt-4 max-w-2xl text-sm text-brand-ink/70">
              The current {name} paper is {exam.pattern.totalQuestions} in {exam.pattern.duration}.{" "}
              {summary.onCurrentPattern > 0
                ? `${summary.onCurrentPattern} of the ${summary.fullLength} full-length mocks follow it; the others use a different question count or time limit.`
                : "The full-length mocks below use a different question count or time limit, so they are good practice but are not timed exactly like the real paper."}
            </p>
          )}
        </div>

        <aside className="rounded-2xl border border-brand-gold bg-brand-navy p-6 text-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">{testSeries.name}</p>
          <p className="mt-2 text-4xl font-bold text-brand-gold">
            {formatPrice(testSeries.price)}
            {testSeries.regularPrice != null && (
              <span className="ml-2 text-lg font-medium text-white/50 line-through">
                {formatPrice(testSeries.regularPrice)}
              </span>
            )}
          </p>
          <p className="mt-1 text-xs text-white/60">
            Unlocks every test marked &ldquo;Test series&rdquo; in the list below.
          </p>
          <ul className="mt-5 space-y-2 text-sm">
            {testSeries.features.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-brand-gold">✓</span>
                <span className="text-white/90">{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <EnrolCta
              plan="test-series"
              examSlug={exam.slug}
              label="Get the test series"
              loggedIn={Boolean(session?.user)}
              dark
            />
          </div>
        </aside>
      </div>

      <section className="mt-14">
        <h2 className="text-xl font-bold text-brand-navy">Every {name} test, by name</h2>
        {groups.length > 0 ? (
          <div className="mt-6 space-y-8">
            {groups.map((group) => (
              <div key={group.title}>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-ink/50">
                  {group.title} ({group.items.length})
                </h3>
                <ul className="mt-3 divide-y divide-black/5 rounded-xl border border-black/5 bg-white">
                  {group.items.map((test) => {
                    const questions = test.sections.reduce((sum, s) => sum + s._count.questions, 0);
                    return (
                      <li key={test.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-sm">
                        <span className="font-medium text-brand-navy">{test.title}</span>
                        <span className="flex items-center gap-3 text-xs text-brand-ink/60">
                          {questions} questions · {test.durationMinutes} min
                          <span
                            className={`rounded-full px-2 py-0.5 font-semibold ${
                              test.isFreePreview ? "bg-green-100 text-green-700" : "bg-brand-gold/15 text-brand-gold"
                            }`}
                          >
                            {test.isFreePreview ? "Free" : "Test series"}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-brand-ink/70">{name} tests are being added - check back soon.</p>
        )}
      </section>

      <section className="mt-14 rounded-2xl border border-black/5 bg-brand-cream p-6 sm:p-8">
        <h2 className="text-xl font-bold text-brand-navy">Start with the free tests</h2>
        <p className="mt-2 max-w-2xl text-sm text-brand-ink/75">
          Tests marked Free are open to every registered student. Take one to
          see the analysis before you pay for anything.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={session?.user ? "/student" : `/register?exam=${exam.slug}&plan=test-series`}
            className="rounded-md bg-brand-navy px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
          >
            {session?.user ? "Open your student portal" : "Create free account"}
          </Link>
          {exam.slug === "mah-cet" && (
            <Link
              href="/free-mba-cet-mock-test"
              className="rounded-md border border-brand-navy/20 px-6 py-3 text-sm font-semibold text-brand-navy transition-colors hover:bg-white"
            >
              See the free MBA CET mock tests
            </Link>
          )}
          <Link
            href={`/courses/${exam.slug}`}
            className="rounded-md border border-brand-navy/20 px-6 py-3 text-sm font-semibold text-brand-navy transition-colors hover:bg-white"
          >
            Want live classes too? See the {name} course
          </Link>
        </div>
      </section>
    </div>
  );
}
