import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { auth } from "@/auth";
import { EnrolCta } from "@/components/enrol-cta";
import { EnquireNow } from "@/components/enquire-now";
import { JoinBatchButton } from "@/components/join-batch-button";
import { JsonLd } from "@/components/json-ld";
import { clipDescription } from "@/lib/seo";
import { examDisplayName, exams } from "@/lib/exam-data";
import { courseDetailLabels, courseDetails, courseIncludesFor, coursePrices, courseRegularPrices, formatPrice, REFUND_DAYS } from "@/lib/plans";
import { EXAM_TARGET_EXAM, SITE_NAME, SITE_URL } from "@/lib/site";
import { getPublishedTests, summariseTests } from "@/lib/tests-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const exam = exams.find((e) => e.slug === slug);
  if (!exam) return { title: "Course not found | Percentile Lab" };

  const name = examDisplayName(exam);
  const price = coursePrices[exam.slug];
  const title = `${name} Preparation Course${price != null ? ` - ${formatPrice(price)}` : ""} | ${SITE_NAME}`;
  const description = clipDescription(`${name} preparation course: live lectures, recordings, mocks and doubt solving. See what is included, batch details and how to enrol.`);

  return {
    title,
    description,
    alternates: { canonical: `/courses/${exam.slug}` },
    openGraph: { type: "website", title, description },
  };
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;
  const exam = exams.find((e) => e.slug === slug);
  if (!exam) notFound();

  const name = examDisplayName(exam);
  const price = coursePrices[exam.slug];
  const details = courseDetails[exam.slug];
  const [session, tests] = await Promise.all([auth(), getPublishedTests()]);
  const summary = summariseTests(tests, EXAM_TARGET_EXAM[exam.slug], exam.pattern);
  const examDates = exam.datesAnnouncement
    ? exam.tentativeDates.filter((d) => /exam day/i.test(d.label))
    : [];

  // No start date yet: show a "Join batch" button (opens the enquiry form)
  // in place of "Batch starts: Coming soon".
  const batchOpen = !details?.batchStart || /coming soon/i.test(details.batchStart);
  const regularPrice = courseRegularPrices[exam.slug];

  const facts = [
    ...courseDetailLabels
      .filter(({ key }) => details?.[key] && !(key === "batchStart" && batchOpen))
      .map(({ key, label }) => ({ label, value: details![key]! })),
    ...(examDates.length
      ? [{ label: `${exam.shortName} exam dates`, value: examDates.map((d) => d.window).join(" and ") }]
      : []),
    { label: "Exam pattern", value: `${exam.pattern.totalQuestions} in ${exam.pattern.duration}` },
  ];

  const steps = [
    session?.user ? "You are logged in, so you can skip creating an account." : "Create a free Percentile Lab account. It takes a minute.",
    "Tap the enrol button on this page to send us your enrolment request.",
    "Our team contacts you on your registered phone number to confirm your seat and share the payment details.",
    "Once payment is confirmed, your course access is switched on in your student portal.",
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
            { "@type": "ListItem", position: 2, name: "Courses", item: `${SITE_URL}/courses` },
            { "@type": "ListItem", position: 3, name: `${name} course`, item: `${SITE_URL}/courses/${exam.slug}` },
          ],
        }}
      />
      {price != null && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Course",
            name: `${name} Preparation Course`,
            description: `Live lectures, recordings, mock tests and doubt solving for ${exam.fullName}.`,
            provider: { "@type": "Organization", name: SITE_NAME, sameAs: SITE_URL },
            offers: { "@type": "Offer", price, priceCurrency: "INR", category: "Paid" },
          }}
        />
      )}

      <nav aria-label="Breadcrumb" className="text-xs text-brand-ink/50">
        <Link href="/" className="hover:text-brand-navy">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/courses" className="hover:text-brand-navy">Courses</Link>
        <span className="mx-2">/</span>
        <span className="text-brand-ink/70">{name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">{name} course</p>
          <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">{name} Preparation Course</h1>
          <p className="mt-3 max-w-2xl text-brand-ink/70">
            For students preparing for the {exam.fullName} who want live
            teaching, recordings of every class and timed practice with
            percentile analysis, all in one place.
          </p>

          <dl className="mt-8 grid gap-3 sm:grid-cols-2">
            {(batchOpen || details?.batchRunning) && (
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-brand-gold bg-brand-cream px-4 py-3">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-brand-gold">
                    {details?.batchRunning ? "Batches running now" : "Next batch"}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-brand-navy">
                    {details?.batchRunning
                      ? "Live batches are on right now. Leave your details and our team will call you with the schedule and how to join."
                      : "Seats are open. Leave your details and we will call you."}
                  </dd>
                </div>
                <JoinBatchButton
                  courseName={`${name} course`}
                  className="self-start rounded-md bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
                />
              </div>
            )}
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-xl border border-brand-navy/10 bg-white px-4 py-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-gold">{fact.label}</dt>
                <dd className="mt-1 text-sm font-semibold text-brand-navy">{fact.value}</dd>
              </div>
            ))}
          </dl>

          {details?.demoLecture && (
            <div className="mt-6 rounded-xl border border-brand-navy/10 bg-white px-5 py-4">
              <h2 className="text-lg font-bold text-brand-navy">Free demo lectures</h2>
              <p className="mt-1 text-sm text-brand-ink/75">
                Not sure yet? Attend a free demo lecture before you pay anything. Request a slot and our team will
                send you the date and how to join.
              </p>
              <JoinBatchButton
                courseName={`${name} course`}
                label="Book a free demo lecture"
                message={`I want to book a free demo lecture for the ${name} course.`}
                className="mt-3 rounded-md bg-brand-gold px-5 py-2.5 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-gold-light"
              />
            </div>
          )}
        </div>

        <aside className="rounded-2xl border border-brand-gold bg-brand-navy p-6 text-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">Course fee</p>
          {price != null ? (
            <>
              <p className="mt-2 text-4xl font-bold text-brand-gold">
                {formatPrice(price)}
                {regularPrice != null && regularPrice > price && (
                  <span className="ml-2 text-lg font-medium text-white/50 line-through">{formatPrice(regularPrice)}</span>
                )}
              </p>
              <p className="mt-1 text-xs text-white/60">{regularPrice != null && regularPrice > price ? "Offer price, total payable" : "Total payable"}</p>
              <div className="mt-6">
                <EnrolCta
                  plan="course"
                  examSlug={exam.slug}
                  label="Enrol in this course"
                  loggedIn={Boolean(session?.user)}
                  dark
                />
              </div>
            </>
          ) : (
            <>
              <p className="mt-2 text-3xl font-bold text-white/40">N/A</p>
              <p className="mt-1 text-sm text-white/70">This course is not open for enrolment yet.</p>
            </>
          )}
        </aside>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold text-brand-navy">What is included</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {courseIncludesFor(exam.slug).map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-brand-gold">✓</span>
                <span className="text-brand-ink/80">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-brand-navy">Mock tests in this course</h2>
          {summary.total > 0 ? (
            <p className="mt-4 text-sm text-brand-ink/75">
              <span className="font-semibold text-brand-navy">Available now:</span>{" "}
              {summary.fullLength} full-length {summary.fullLength === 1 ? "mock" : "mocks"}
              {summary.sectional > 0 && `, ${summary.sectional} sectional ${summary.sectional === 1 ? "test" : "tests"}`}
              {summary.diagnostic > 0 && ` and ${summary.diagnostic} diagnostic ${summary.diagnostic === 1 ? "test" : "tests"}`}
              .
            </p>
          ) : (
            <p className="mt-4 text-sm text-brand-ink/75">
              {name} mock tests are being added and are released during the course.
            </p>
          )}
          {summary.total > 0 && (
            <Link
              href={`/test-series/${exam.slug}`}
              className="mt-3 inline-block text-sm font-semibold text-brand-navy underline hover:text-brand-gold"
            >
              See every {name} test by name
            </Link>
          )}
        </section>
      </div>

      <section className="mt-14">
        <h2 className="text-xl font-bold text-brand-navy">Syllabus covered</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exam.syllabus.map((group) => (
            <div key={group.category} className="rounded-xl border border-black/5 bg-white p-5">
              <h3 className="font-semibold text-brand-navy">{group.category}</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-brand-ink/75">
                {group.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-brand-ink/70">
          Full exam pattern, dates and colleges:{" "}
          <Link href={`/exams/${exam.slug}`} className="font-semibold text-brand-navy underline hover:text-brand-gold">
            {name} exam guide
          </Link>
          .
        </p>
      </section>

      <section className="mt-14 rounded-2xl border border-black/5 bg-brand-cream p-6 sm:p-8">
        <h2 className="text-xl font-bold text-brand-navy">How to enrol</h2>
        <ol className="mt-4 space-y-3 text-sm text-brand-ink/80">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-navy text-xs font-semibold text-white">
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-brand-ink/70">
          Changed your mind? You get a full refund if you ask before the batch
          starts or within {REFUND_DAYS} days of the batch start date -{" "}
          <Link href="/refund-policy" className="font-semibold text-brand-navy underline hover:text-brand-gold">
            refund policy
          </Link>
          .
        </p>
        {price != null && (
          <div className="mt-6">
            <EnrolCta
              plan="course"
              examSlug={exam.slug}
              label="Enrol in this course"
              loggedIn={Boolean(session?.user)}
            />
          </div>
        )}
        <p className="mt-6 text-sm text-brand-ink/70">
          Only want practice, without live classes? See the{" "}
          <Link href={`/test-series/${exam.slug}`} className="font-semibold text-brand-navy underline hover:text-brand-gold">
            {name} Test Series
          </Link>
          , or{" "}
          <Link href="/sample-test" className="font-semibold text-brand-navy underline hover:text-brand-gold">
            try 10 free questions
          </Link>{" "}
          first.
        </p>
      </section>
    </div>
  );
}
