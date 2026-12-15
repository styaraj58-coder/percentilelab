import Image from "next/image";
import Link from "next/link";

import { auth } from "@/auth";
import { AnimatedCounter } from "@/components/animated-counter";
import { EnquireNow } from "@/components/enquire-now";
import { FreeTestPicker } from "@/components/free-test-picker";
import { HeroVideo } from "@/components/hero-video";
import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import { Testimonials } from "@/components/testimonials";
import { founder, getQuestionBankStats } from "@/lib/academic";
import { examDisplayName, exams, postgraduateExams, undergraduateExams, type ExamInfo } from "@/lib/exam-data";
import {
  courseDetailLabels,
  courseDetails,
  courseIncludes,
  coursePrices,
  formatPrice,
  testSeries,
} from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { EXAM_TARGET_EXAM } from "@/lib/site";
import { countTestsByType, getPublishedTests, summariseTests } from "@/lib/tests-data";
import { getTestimonials } from "@/lib/testimonials-data";

// What a student sees after every mock (section 3), with a link to the full
// sample report.
const analysisFeatures: { title: string; description: string; icon: React.ReactNode }[] = [
  {
    title: "Percentile",
    description:
      "Where you stand against every other student who has taken the same test, not just a raw score.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 19V13M11 19V5M18 19v-7" />
      </svg>
    ),
  },
  {
    title: "Section-wise score",
    description: "Accuracy and marks for each section, so you know which one is pulling your score down.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v9l7.8 4.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.5 12a8.5 8.5 0 1 1-4.25-7.36" />
      </svg>
    ),
  },
  {
    title: "Time on every question",
    description: "The questions you rushed, the ones you got stuck on, and the ones you left blank.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <circle cx="12" cy="13" r="7.75" strokeLinecap="round" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4l3 1.75M9.5 2.5h5" />
      </svg>
    ),
  },
  {
    title: "Answer review with solutions",
    description: "Every question after you submit: your answer, the correct one and the written solution.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <circle cx="12" cy="12" r="8.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 12.25 2.5 2.5 5-5.25" />
      </svg>
    ),
  },
];

const steps = [
  {
    step: "1",
    title: "Take a timed test",
    description: "Start with a free test under a live timer, just like exam day.",
  },
  {
    step: "2",
    title: "Review your mistakes",
    description: "Read your percentile, section scores, time per question and the solution to every question.",
  },
  {
    step: "3",
    title: "Practise what it points to",
    description: "Take sectional tests and practice questions on the sections and topics your analysis flagged.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
  dark = false,
  id,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  dark?: boolean;
  id?: string;
}) {
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">{eyebrow}</p>
      <h2 id={id} className={`mt-3 text-3xl font-bold ${dark ? "text-white" : "text-brand-navy"}`}>
        {title}
      </h2>
      {description && (
        <p className={`mx-auto mt-3 max-w-2xl ${dark ? "text-white/70" : "text-brand-ink/70"}`}>{description}</p>
      )}
    </>
  );
}

const check = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold">
    <path strokeLinecap="round" strokeLinejoin="round" d="m5 12.5 4.5 4.5L19 7" />
  </svg>
);

export default async function HomePage() {
  const [session, tests, testimonials, studentCount, latestPosts, bank] = await Promise.all([
    auth(),
    getPublishedTests(),
    getTestimonials(),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { slug: true, title: true },
    }),
    getQuestionBankStats(),
  ]);
  const loggedIn = Boolean(session?.user);

  const testCounts = countTestsByType(tests);
  const freeTests = tests.filter((t) => t.isFreePreview).length;
  const summaries = new Map(
    exams.map((exam) => [exam.slug, summariseTests(tests, EXAM_TARGET_EXAM[exam.slug], exam.pattern)])
  );
  const freeExamSlugs = exams.filter((exam) => (summaries.get(exam.slug)?.free ?? 0) > 0).map((exam) => exam.slug);
  const prices = Object.values(coursePrices).filter((p): p is number => typeof p === "number");
  const lowestCoursePrice = prices.length ? Math.min(...prices) : null;
  const highestCoursePrice = prices.length ? Math.max(...prices) : null;

  // At-a-glance numbers: all taken from the live, published tests (cached list), never typed in by hand.
  const practiceQuestions = tests.reduce(
    (sum, test) => sum + test.sections.reduce((n, section) => n + section._count.questions, 0),
    0
  );
  // Shown as a round "N+" that is always at or below the real figure.
  const roundedQuestions = Math.floor(practiceQuestions / 100) * 100;
  // The student count only appears once it is big enough to be worth showing.
  const STUDENT_STAT_MIN = 100;
  const roundedStudents =
    studentCount >= 1000 ? Math.floor(studentCount / 100) * 100 : Math.floor(studentCount / 10) * 10;
  const lastUpdatedMs = tests.reduce((latest, test) => Math.max(latest, new Date(test.updatedAt).getTime()), 0);
  const lastUpdated = lastUpdatedMs
    ? new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(lastUpdatedMs)
    : null;
  type GlanceItem = { value: React.ReactNode; label: string };
  const glance = ([
    roundedQuestions > 0
      ? { value: <AnimatedCounter value={roundedQuestions} suffix="+" />, label: "Practice questions" }
      : { value: <AnimatedCounter value={practiceQuestions} />, label: "Practice questions" },
    { value: <AnimatedCounter value={testCounts.fullLength} />, label: testCounts.fullLength === 1 ? "Full-length mock" : "Full-length mocks" },
    { value: <AnimatedCounter value={testCounts.sectional} />, label: testCounts.sectional === 1 ? "Sectional test" : "Sectional tests" },
    studentCount >= STUDENT_STAT_MIN
      ? { value: <AnimatedCounter value={roundedStudents} suffix="+" />, label: "Students registered" }
      : lastUpdated
        ? { value: lastUpdated, label: "Last updated" }
        : null,
  ] as (GlanceItem | null)[]).filter((item): item is GlanceItem => item !== null);

  const examCard = (exam: ExamInfo) => {
    const name = examDisplayName(exam);
    const summary = summaries.get(exam.slug)!;
    const price = coursePrices[exam.slug];
    return (
      <div key={exam.slug} className="flex h-full flex-col rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold text-brand-navy">{name}</h3>
        <p className="mt-1 text-sm text-brand-ink/60">{exam.fullName}</p>
        <p className="mt-4 text-sm text-brand-ink/80">
          {summary.total > 0 ? (
            <>
              {summary.fullLength} full-length · {summary.sectional} sectional
              {summary.free > 0 && <span className="text-green-700"> · {summary.free} free</span>}
            </>
          ) : (
            "Tests are being added"
          )}
        </p>
        <p className="mt-1 text-sm text-brand-ink/80">
          {typeof price === "number" ? `Live course ${formatPrice(price)}` : "Live course coming soon"}
        </p>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-5 text-sm font-semibold">
          <Link href={`/test-series/${exam.slug}`} className="text-brand-navy hover:text-brand-gold">
            Mock tests &rarr;
          </Link>
          <Link href={`/courses/${exam.slug}`} className="text-brand-navy hover:text-brand-gold">
            Course &rarr;
          </Link>
          <Link href={`/exams/${exam.slug}`} className="text-brand-navy hover:text-brand-gold">
            Exam guide &rarr;
          </Link>
        </div>
      </div>
    );
  };

  const faqs = [
    {
      question: "Is Percentile Lab free to use?",
      answer: `You can try 10 questions with solutions without signing up. A free account opens every test marked Free (${freeTests} of the ${tests.length} tests live today, across all exams), with the same percentile, section-wise and time-per-question analysis. The Test Series and the live courses are paid.`,
    },
    {
      question: "What do I get if I pay?",
      answer: `The ${testSeries.name} (${formatPrice(testSeries.price)}) unlocks every test marked "Test series" for your exam. A live course (${formatPrice(lowestCoursePrice)} to ${formatPrice(highestCoursePrice)}, depending on the exam) adds ${courseIncludes
        .slice(0, 2)
        .join(" and ")
        .toLowerCase()}, doubt solving and the course mocks. Each exam's course and test-series page lists exactly what is included and which tests are available now.`,
    },
    {
      question: "Which devices can I take the tests on?",
      answer:
        "Tests run in your web browser on a laptop, desktop, tablet or phone, with nothing to install. A laptop or desktop is closest to the computer-based exam itself.",
    },
    {
      question: "How do I enrol in a course or the test series?",
      answer:
        "Open the course or test-series page for your exam and tap Enrol. Our team calls you on your registered number to confirm your seat and share the payment details - nothing is charged online.",
    },
    {
      question: "Can I get a refund?",
      answer:
        "Yes. For a live course, you get a full refund if you ask before your batch starts or within 7 days of the batch start date. For the Test Series, you get a full refund if you ask within 7 days of paying and have not submitted any paid test. The refund policy page has the details.",
    },
    {
      question: "How do I begin?",
      answer:
        "Pick your exam above, take a free test and read your analysis. It shows which sections and question types to work on next, and you can decide on the test series or a course after that.",
    },
  ];

  return (
    <div>
      <EnquireNow />

      {/* 1. Hero */}
      {/* No overflow clipping here: the free-test picker opens below its button. */}
      <section className="relative bg-brand-cream">
        <div className="relative">
          <Image
            src="/images/hero-student-bg.jpg"
            alt=""
            fill
            priority
            className="object-cover object-[70%_center] lg:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/85 to-brand-navy/25" />
          <div className="relative z-20 mx-auto flex max-w-3xl flex-col items-center px-4 pb-16 pt-16 text-center sm:px-6 sm:pb-20 md:pt-20 lg:max-w-6xl lg:items-start lg:text-left">
            <Reveal>
              <h1 className="max-w-3xl text-4xl font-bold leading-tight text-white sm:text-5xl">
                Every mock should tell you <span className="text-brand-gold">what to fix next.</span>
              </h1>
            </Reveal>
            <Reveal delay={150}>
              <div className="mt-5 h-1.5 w-16 rounded-full bg-brand-gold" />
            </Reveal>
            <Reveal delay={250}>
              <p className="mt-5 max-w-xl text-base text-white/80 sm:text-lg">
                Prepare for MBA CET, CAT, MAT, ATMA and UG BMS CET with timed
                mocks, detailed performance analysis and guided courses.
              </p>
            </Reveal>
            <Reveal delay={400}>
              <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start">
                <FreeTestPicker
                  loggedIn={loggedIn}
                  freeExamSlugs={freeExamSlugs}
                  variant="hero"
                  label="Take a Free Test"
                  align="left"
                />
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 rounded-md border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Explore Courses
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            </Reveal>
            <Reveal delay={500}>
              <p className="mt-5 text-sm text-white/70">
                The 10-question sample needs no signup. Free full tests need a free account.{" "}
                <Link
                  href="/free-mba-cet-mock-test"
                  className="font-semibold text-white underline decoration-brand-gold decoration-2 underline-offset-4 hover:text-brand-gold"
                >
                  See the free MBA CET mock tests &rarr;
                </Link>
              </p>
            </Reveal>
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
          <Reveal>
            <dl
              className={`grid grid-cols-2 gap-x-4 gap-y-9 rounded-2xl bg-white px-4 py-8 text-center shadow-sm ${
                glance.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"
              } sm:gap-y-0 sm:divide-x sm:divide-black/10`}
            >
              {glance.map((item) => (
                <div key={item.label} className="flex flex-col-reverse justify-end px-3">
                  <dt className="mt-1.5 text-sm text-brand-ink/60">{item.label}</dt>
                  <dd className="text-3xl font-bold tabular-nums tracking-tight text-brand-navy sm:text-4xl">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <Reveal delay={150}>
            <div className="relative aspect-video w-full overflow-hidden rounded-3xl bg-black shadow-xl shadow-brand-navy/10">
              <HeroVideo src="https://vnjmcqyuoqbnxnpjbsod.supabase.co/storage/v1/object/public/uploads/47177fc5-2b48-4232-bf03-f5938c108529.mp4" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://vnjmcqyuoqbnxnpjbsod.supabase.co/storage/v1/object/public/uploads/f6412b1f-059b-474b-82d8-9b471806e475.png"
                alt="Percentile Lab"
                className="absolute bottom-[10%] right-[7%] w-[6%] aspect-square object-contain"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Choose your exam */}
      <section id="exams" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Reveal className="text-center">
          <SectionHeading
            eyebrow="Step one"
            title="Choose your exam"
            description="Each exam has its own mocks, test series and live course. Pick yours to see exactly what is available."
          />
        </Reveal>

        <h3 className="mt-12 text-sm font-semibold uppercase tracking-wide text-brand-ink/50">
          MBA / PGDM entrance exams
        </h3>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {postgraduateExams.map((exam, i) => (
            <Reveal key={exam.slug} delay={(i % 4) * 80} className="h-full">
              {examCard(exam)}
            </Reveal>
          ))}
        </div>

        {undergraduateExams.length > 0 && (
          <>
            <h3 className="mt-10 text-sm font-semibold uppercase tracking-wide text-brand-ink/50">
              Undergraduate entrance exams (BMS, BBA, BCA)
            </h3>
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {undergraduateExams.map((exam) => (
                <Reveal key={exam.slug} className="h-full">
                  {examCard(exam)}
                </Reveal>
              ))}
            </div>
          </>
        )}
      </section>

      {/* 3. See your mock analysis */}
      <section className="bg-brand-cream py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="text-center">
            <SectionHeading
              eyebrow="After every mock"
              title="See your mock analysis"
              description="Submit a test and you get four things straight away - the same for free and paid tests."
            />
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {analysisFeatures.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 80} className="h-full">
                <div className="h-full rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand-navy text-brand-gold ring-4 ring-brand-gold/15">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-brand-navy">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-ink/70">{feature.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/sample-report"
              className="inline-flex items-center gap-2 rounded-md bg-brand-navy px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
            >
              See a full sample report
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <Link
              href="/sample-test"
              className="text-sm font-semibold text-brand-navy underline decoration-brand-gold decoration-2 underline-offset-4 hover:text-brand-gold"
            >
              Or try 10 questions yourself &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Choose how you prepare */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Reveal className="text-center">
          <SectionHeading
            eyebrow="Three ways to prepare"
            title="Choose how you prepare"
            description="Start free. Add the test series for more mocks, or a live course for classes as well."
          />
        </Reveal>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {[
            {
              name: "Free Practice",
              price: "₹0",
              blurb: "See the questions and the analysis before you pay anything.",
              items: [
                "10 sample questions with solutions, no signup",
                "Your exam's free tests with a free account",
                "Free practice questions by topic",
                "Score calculator for every exam",
              ],
              href: "/sample-test",
              cta: "Try a free test",
              featured: false,
            },
            {
              name: testSeries.name,
              price: formatPrice(testSeries.price),
              regularPrice: testSeries.regularPrice != null ? formatPrice(testSeries.regularPrice) : undefined,
              blurb: testSeries.tagline,
              items: testSeries.features,
              href: "/test-series",
              cta: "View test series",
              featured: false,
            },
            {
              name: "Live Courses",
              price: `From ${formatPrice(lowestCoursePrice)}`,
              blurb: "Live classes for your exam, with the mocks and analysis included.",
              items: courseIncludes,
              href: "/courses",
              cta: "Explore courses",
              featured: true,
            },
          ].map((plan, i) => (
            <Reveal key={plan.name} delay={i * 100} className="h-full">
              <div
                className={`flex h-full flex-col rounded-2xl border p-7 ${
                  plan.featured ? "border-brand-gold bg-brand-navy text-white" : "border-black/10 bg-white"
                }`}
              >
                <h3 className={`text-lg font-semibold ${plan.featured ? "text-white" : "text-brand-navy"}`}>{plan.name}</h3>
                <p className="mt-2 text-3xl font-bold text-brand-gold">
                  {plan.price}
                  {plan.regularPrice && (
                    <span className="ml-2 text-base font-medium text-brand-ink/40 line-through">{plan.regularPrice}</span>
                  )}
                </p>
                <p className={`mt-2 text-sm ${plan.featured ? "text-white/70" : "text-brand-ink/70"}`}>{plan.blurb}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      {check}
                      <span className={plan.featured ? "text-white/90" : "text-brand-ink/80"}>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`mt-auto block rounded-md px-6 py-3 text-center text-sm font-semibold transition-colors ${
                    plan.featured
                      ? "mt-7 bg-brand-gold text-brand-navy hover:bg-brand-gold-light"
                      : "mt-7 bg-brand-navy text-white hover:bg-brand-navy-light"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 5. Available courses and batches */}
      <section className="border-y border-black/5 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="text-center">
            <SectionHeading
              eyebrow="Live courses"
              title="Available courses and batches"
              description="Batch dates are announced on each course page as they are confirmed."
            />
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...postgraduateExams, ...undergraduateExams].map((exam) => {
              const details = courseDetails[exam.slug];
              const facts = details
                ? courseDetailLabels.filter(({ key }) => details[key]).map(({ key, label }) => ({ label, value: details[key] }))
                : [];
              return (
                <Link
                  key={exam.slug}
                  href={`/courses/${exam.slug}`}
                  className="group flex flex-col rounded-2xl border border-black/10 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-brand-gold/60 hover:shadow-lg"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-lg font-semibold text-brand-navy">{examDisplayName(exam)} course</h3>
                    <span className="text-lg font-bold text-brand-gold">{formatPrice(coursePrices[exam.slug])}</span>
                  </div>
                  <dl className="mt-3 space-y-1 text-sm">
                    {facts.map((fact) => (
                      <div key={fact.label} className="flex gap-2">
                        <dt className="text-brand-ink/60">{fact.label}:</dt>
                        <dd className="font-medium text-brand-navy">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <span className="mt-auto pt-4 text-sm font-semibold text-brand-navy group-hover:text-brand-gold">
                    View course details &rarr;
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. How preparation works */}
      <section className="bg-brand-navy py-20 text-white sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="text-center">
            <SectionHeading eyebrow="Simple by design" title="How preparation works" dark />
          </Reveal>
          <div className="relative mt-14 grid gap-12 md:grid-cols-3">
            <div
              aria-hidden="true"
              className="absolute left-[16.66%] right-[16.66%] top-6 hidden border-t border-dashed border-brand-gold/40 md:block"
            />
            {steps.map((item, index) => (
              <Reveal key={item.step} delay={index * 150} className="relative text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-gold text-lg font-bold text-brand-navy ring-8 ring-brand-navy">
                  {item.step}
                </div>
                <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-white/70">{item.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Faculty and academic quality */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 sm:pt-24">
        <Reveal className="text-center">
          <SectionHeading
            eyebrow="Academic quality"
            title="Who builds the tests, and how they are checked"
          />
        </Reveal>
        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_2fr]">
          <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-white p-6">
            {founder.photo && (
              <Image
                src={founder.photo}
                alt={`${founder.name}, ${founder.role} of Percentile Lab`}
                width={731}
                height={731}
                className="h-20 w-20 shrink-0 rounded-full object-cover ring-2 ring-brand-gold/30"
              />
            )}
            <div>
              <p className="text-lg font-semibold text-brand-navy">{founder.name}</p>
              <p className="text-sm text-brand-ink/60">{founder.role}</p>
              <p className="mt-1 text-sm font-medium text-brand-ink/80">{founder.credentials.slice(0, 3).join(" · ")}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                value: bank.explained.toLocaleString("en-IN"),
                label: "questions with a written solution - and each exam's coverage is published on its test-series page",
              },
              { value: "Real", label: "difficulty % on every question, from how students actually answered it" },
              { value: "Exam-wise", label: "tests set section by section for each exam, with its own marking scheme" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl bg-brand-cream p-5">
                <p className="text-2xl font-bold text-brand-navy">{item.value}</p>
                <p className="mt-1 text-sm text-brand-ink/70">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-6 text-center">
          <Link href="/about" className="text-sm font-semibold text-brand-navy hover:text-brand-gold">
            About the team and how questions are checked &rarr;
          </Link>
        </p>
      </section>

      {/* 8. Student evidence (renders nothing until testimonials are approved) */}
      <Testimonials items={testimonials} className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 sm:pt-24" />

      {/* 9. Useful free resources */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Reveal className="text-center">
          <SectionHeading eyebrow="Free prep" title="Useful free resources" />
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/sample-test", title: "10 free questions", text: "Quant, reasoning and verbal, with a solution for each. No signup." },
            { href: "/practice-questions", title: "Practice questions", text: "Free MBA CET questions by topic, with answers." },
            { href: "/tools/score-calculator", title: "Score calculator", text: "Work out your score from your attempts for any exam." },
            { href: "/blog", title: "Preparation articles", text: "Exam patterns, cutoffs and preparation strategy." },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl border border-black/10 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-brand-gold/60 hover:shadow-lg"
            >
              <h3 className="font-semibold text-brand-navy group-hover:text-brand-gold">{item.title} &rarr;</h3>
              <p className="mt-2 text-sm text-brand-ink/70">{item.text}</p>
            </Link>
          ))}
        </div>
        {latestPosts.length > 0 && (
          <div className="mt-8 rounded-2xl bg-brand-cream p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">Latest articles</p>
            <ul className="mt-3 space-y-2">
              {latestPosts.map((post) => (
                <li key={post.slug}>
                  <Link href={`/blog/${post.slug}`} className="text-sm font-medium text-brand-navy hover:text-brand-gold">
                    {post.title} &rarr;
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 10. FAQs and final action */}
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
      <section className="mx-auto max-w-3xl px-4 pb-4 sm:px-6" aria-labelledby="home-faq-heading">
        <div className="text-center">
          <SectionHeading eyebrow="Questions" title="Frequently asked questions" id="home-faq-heading" />
        </div>
        <div className="mt-10 divide-y divide-black/10 rounded-2xl border border-black/10 bg-white">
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

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-navy to-brand-navy-light px-6 py-14 text-center text-white shadow-xl shadow-brand-navy/20 sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-gold/15 blur-3xl"
            />
            <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">Start today</p>
            <h2 className="relative mt-3 text-3xl font-bold">Find out what to fix first</h2>
            <p className="relative mx-auto mt-3 max-w-xl text-white/75">
              Take a free test today and read your analysis in minutes.
            </p>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href={loggedIn ? "/student" : "/register"}
                className="inline-flex items-center gap-2 rounded-md bg-brand-gold px-8 py-3.5 text-sm font-semibold text-brand-navy transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-gold-light hover:shadow-lg"
              >
                {loggedIn ? "Open your student portal" : "Create free account"}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link
                href="/sample-test"
                className="inline-flex items-center rounded-md border border-white/30 px-8 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10"
              >
                Try 10 free questions
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
