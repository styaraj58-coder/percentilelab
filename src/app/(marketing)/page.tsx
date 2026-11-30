import Image from "next/image";
import Link from "next/link";

import { HeroVideo } from "@/components/hero-video";
import { MockTestPopup } from "@/components/mock-test-popup";
import { EnquireNow } from "@/components/enquire-now";
import { Reveal } from "@/components/reveal";
import { Testimonials } from "@/components/testimonials";
import { AnimatedCounter } from "@/components/animated-counter";
import { exams } from "@/lib/exam-data";
import { prisma } from "@/lib/prisma";
import { countTestsByType, getPublishedTests } from "@/lib/tests-data";
import { getTestimonials } from "@/lib/testimonials-data";

const features: { title: string; id?: string; description: string; icon: React.ReactNode }[] = [
  {
    title: "Full-length MBA entrance exam mocks",
    description:
      "Full-length mocks and short sectional tests in Quant, Verbal and Logical Reasoning, taken under a live timer just like exam day.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 3.5h9l3 3v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 11h6M9 14.5h6M9 18h3.5" />
      </svg>
    ),
  },
  {
    title: "Percentile-based scoring",
    id: "percentile-analytics",
    description:
      "See exactly where you stand against every other student who has taken the same test, not just a raw score.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 19V13M11 19V5M18 19v-7" />
      </svg>
    ),
  },
  {
    title: "Section-wise breakdown",
    description:
      "Know which section is pulling your score down - accuracy and marks broken out by section, every time.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v9l7.8 4.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.5 12a8.5 8.5 0 1 1-4.25-7.36" />
      </svg>
    ),
  },
  {
    title: "Time-per-question analysis",
    description:
      "Find out where you're losing time: questions you rushed, questions you got stuck on, and questions you left blank.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <circle cx="12" cy="13" r="7.75" strokeLinecap="round" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4l3 1.75M9.5 2.5h5" />
      </svg>
    ),
  },
  {
    title: "Answer review with solutions",
    id: "answer-review",
    description:
      "Go back through every question after submitting, see the correct answer, and read the explanation.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <circle cx="12" cy="12" r="8.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 12.25 2.5 2.5 5-5.25" />
      </svg>
    ),
  },
  {
    title: "Timed, exam-like conditions",
    description:
      "A single running clock per test keeps practice honest and builds real exam pressure and pacing.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 2.75h8M9.5 21.25h5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 2.75c0 4 1.8 6 5 6s5-2 5-6M7 21.25c0-4 1.8-6 5-6s5 2 5 6" />
      </svg>
    ),
  },
];

const steps = [
  {
    step: "1",
    title: "Create your free account",
    description: "Sign up in under a minute - no payment required to get started.",
  },
  {
    step: "2",
    title: "Take a mock test",
    description: "Pick a published test and attempt it under a live timer, just like exam day.",
  },
  {
    step: "3",
    title: "Study your analysis",
    description:
      "Review your percentile, section-wise scores, time spent per question, and full answer explanations.",
  },
];

const heroHighlightsBase = [
  {
    title: "Every major exam",
    href: "/exams",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.25 4 9.5l8 3.25 8-3.25-8-3.25Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 11v4.25c0 .9 2 2.25 4.5 2.25s4.5-1.35 4.5-2.25V11" />
      </svg>
    ),
  },
  {
    title: "Timed mock tests",
    href: "/tests",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <circle cx="12" cy="13" r="7.25" strokeLinecap="round" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.5V13l2.5 1.5M9.5 2.5h5" />
      </svg>
    ),
  },
  {
    title: "Percentile analytics",
    href: "#percentile-analytics",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 19V10M12 19V5M19 19v-6" />
      </svg>
    ),
  },
  {
    title: "Full answer review",
    href: "#answer-review",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="m5 12.5 4.5 4.5L19 7" />
      </svg>
    ),
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  dark?: boolean;
}) {
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
        {eyebrow}
      </p>
      <h2
        className={`mt-3 text-3xl font-bold ${
          dark ? "text-white" : "text-brand-navy"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p className="mx-auto mt-3 max-w-2xl text-brand-ink/70">{description}</p>
      )}
    </>
  );
}

export default async function HomePage() {
  const [tests, testimonials, explainedQuestionCount, submittedAttemptCount, studentCount] = await Promise.all([
    getPublishedTests(),
    getTestimonials(),
    prisma.question.count({
      where: { explanation: { not: null }, section: { test: { published: true } } },
    }),
    prisma.testAttempt.count({ where: { submittedAt: { not: null } } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
  ]);

  const testCounts = countTestsByType(tests);
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const otherTests = [
    testCounts.sectional > 0 ? plural(testCounts.sectional, "sectional test", "sectional tests") : null,
    testCounts.diagnostic > 0 ? plural(testCounts.diagnostic, "diagnostic test", "diagnostic tests") : null,
  ].filter(Boolean);

  const heroHighlights = [
    {
      ...heroHighlightsBase[0],
      value: null as number | null,
      text: exams.map((exam) => exam.shortName).join(", "),
    },
    {
      ...heroHighlightsBase[1],
      value: testCounts.fullLength,
      text: ` full-length ${testCounts.fullLength === 1 ? "mock" : "mocks"}${otherTests.length ? `, plus ${otherTests.join(" and ")}` : ""}, live now.`,
    },
    {
      ...heroHighlightsBase[2],
      value: submittedAttemptCount,
      text: " percentile reports generated.",
    },
    {
      ...heroHighlightsBase[3],
      value: explainedQuestionCount,
      text: " explained questions.",
    },
  ];

  // At-a-glance numbers: all taken from the live, published tests (cached list), never typed in by hand.
  const practiceQuestions = tests.reduce(
    (sum, test) => sum + test.sections.reduce((n, section) => n + section._count.questions, 0),
    0
  );
  // Shown as a round "N+" that is always at or below the real figure.
  const roundedQuestions = Math.floor(practiceQuestions / 100) * 100;
  // The student count only appears once it is big enough to be worth showing.
  const STUDENT_STAT_MIN = 100;
  const roundedStudents = studentCount >= 1000 ? Math.floor(studentCount / 100) * 100 : Math.floor(studentCount / 10) * 10;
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

  return (
    <div>
      <MockTestPopup />
      <EnquireNow />
      <section className="relative overflow-hidden bg-brand-cream">
        <div className="relative overflow-hidden">
          <Image
            src="/images/hero-student-bg.jpg"
            alt=""
            fill
            priority
            className="object-cover object-[70%_center] lg:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/85 to-brand-navy/25" />
          <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 pb-16 pt-16 text-center sm:px-6 sm:pb-20 md:pt-20 lg:max-w-6xl lg:items-start lg:text-left">
            <Reveal>
              <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl">
                Practice like it&apos;s exam day. <br />
                Know your <span className="text-brand-gold">percentile</span>{" "}
                before you walk in.
              </h1>
            </Reveal>
            <Reveal delay={150}>
              <div className="mt-5 h-1.5 w-16 rounded-full bg-brand-gold" />
            </Reveal>
            <Reveal delay={250}>
              <p className="mt-5 max-w-xl text-base text-white/80 sm:text-lg">
                Percentile Lab gives you timed mock tests for every major MBA
                entrance exam - CAT, MAH-CET, MAT, and ATMA - with section-wise
                scoring, time-per-question analysis, and full answer reviews.
              </p>
            </Reveal>
            <Reveal delay={400}>
              <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start">
                <Link
                  href="/tests"
                  className="inline-flex items-center gap-2 rounded-md bg-brand-gold px-6 py-3.5 text-sm font-semibold text-brand-navy transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-gold-light hover:shadow-lg"
                >
                  Start practicing free
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-md border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-4 w-4">
                    <circle cx="12" cy="12" r="8.5" />
                    <path fill="currentColor" stroke="none" d="M10.5 9.2v5.6l4.7-2.8-4.7-2.8Z" />
                  </svg>
                  Learn more
                </Link>
              </div>
            </Reveal>
            <Reveal delay={500}>
              <Link
                href="/sample-test"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-white/80 underline decoration-brand-gold decoration-2 underline-offset-4 transition-colors hover:text-white"
              >
                Not ready to sign up? Try 10 free questions
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </Reveal>
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pt-14">
          <Reveal delay={500}>
            <div className="grid grid-cols-2 gap-6 rounded-2xl bg-brand-navy p-6 shadow-lg sm:grid-cols-4 sm:p-7">
              {heroHighlights.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="flex items-start gap-3 rounded-lg -m-2 p-2 transition-colors hover:bg-white/5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-brand-gold">
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-white/60">
                      {item.value !== null ? (
                        <>
                          <AnimatedCounter value={item.value} />
                          {item.text}
                        </>
                      ) : (
                        item.text
                      )}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 pb-14 sm:px-6">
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

      <section aria-label="Percentile Lab at a glance" className="border-b border-black/5 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <Reveal>
            <dl
              className={`grid grid-cols-2 gap-x-4 gap-y-9 text-center ${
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
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Reveal className="text-center">
          <SectionHeading
            eyebrow="What you get"
            title="Everything you need to prep with intent"
            description="Every mock test comes with the analysis to back it up."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={(index % 3) * 100} className="h-full">
              <div
                id={feature.id}
                className="group scroll-mt-24 h-full rounded-2xl border border-black/[0.06] bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 hover:shadow-xl hover:shadow-brand-navy/10"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand-navy text-brand-gold ring-4 ring-brand-gold/15 transition-transform duration-300 group-hover:scale-105">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-brand-navy">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-ink/70">
                  {feature.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 sm:pb-24">
        <div className="grid gap-10 sm:grid-cols-2">
          <Reveal>
            <div className="group overflow-hidden rounded-2xl bg-brand-cream transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
              <div className="overflow-hidden">
                <Image
                  src="/images/student-taking-test.jpg"
                  alt="Student filling in an answer sheet during a timed mock test"
                  width={1200}
                  height={800}
                  className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-brand-navy">
                  Real exam pressure, right at home
                </h3>
                <p className="mt-1 text-sm text-brand-ink/70">
                  One running clock, no pausing - practice the way you&apos;ll
                  actually be tested.
                </p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <div className="group overflow-hidden rounded-2xl bg-brand-cream transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
              <div className="overflow-hidden">
                <Image
                  src="/images/student-thinking.jpg"
                  alt="Student thinking through an answer during a mock test"
                  width={1200}
                  height={800}
                  className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-brand-navy">
                  Think it through, then check yourself
                </h3>
                <p className="mt-1 text-sm text-brand-ink/70">
                  Every question gets a full explanation afterward - not just a
                  right or wrong.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-brand-navy py-20 text-white sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="text-center">
            <SectionHeading eyebrow="Simple by design" title="How it works" dark />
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
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-white/70">
                  {item.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Testimonials items={testimonials} className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 sm:pt-24" />

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-navy to-brand-navy-light px-6 py-14 text-center text-white shadow-xl shadow-brand-navy/20 sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-gold/15 blur-3xl"
            />
            <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
              Start today
            </p>
            <h2 className="relative mt-3 text-3xl font-bold">
              Ready to find your percentile?
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-white/75">
              Create a free account and take your first mock test today.
            </p>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-md bg-brand-gold px-8 py-3.5 text-sm font-semibold text-brand-navy transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-gold-light hover:shadow-lg"
              >
                Get started free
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
