import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { faculty, founder, getQuestionBankStats, type Educator } from "@/lib/academic";
import { SITE_EMAIL, SITE_INSTAGRAM, SITE_LINKEDIN, SITE_PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Percentile Lab: Founder, Teaching and Question Quality",
  description:
    "Who builds Percentile Lab, how the mocks and analysis are designed, and how the question bank and written solutions are kept accurate.",
  alternates: { canonical: "/about" },
};

const approach = [
  {
    title: "Built around your exam",
    text: "Each test is set up section by section for one exam - MBA CET, CAT, MAT, ATMA or UG BMS CET - with that exam's marking scheme, including negative marking where the exam has it.",
  },
  {
    title: "Analysis first",
    text: "A raw score does not say what went wrong. Every attempt gets a section-wise score, time on every question, weak topics where questions are tagged, and a written solution to review.",
  },
  {
    title: "Practise what it points to",
    text: "The report ends with a recommended next step - a section, a topic or your pacing - so the next practice session goes where the marks are.",
  },
];

function EducatorCard({ person }: { person: Educator }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-black/10 bg-white p-6 sm:flex-row">
      {person.photo ? (
        <Image
          src={person.photo}
          alt={`${person.name}, ${person.role} at Percentile Lab`}
          width={731}
          height={731}
          className="h-20 w-20 shrink-0 rounded-full object-cover ring-2 ring-brand-gold/30"
        />
      ) : (
        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-brand-navy text-2xl font-bold text-white">
          {person.name.charAt(0)}
        </span>
      )}
      <div>
        <p className="text-lg font-semibold text-brand-navy">{person.name}</p>
        <p className="text-sm text-brand-ink/60">{person.role}</p>
        {person.bio && <p className="mt-3 text-sm leading-relaxed text-brand-ink/80">{person.bio}</p>}
        <ul className="mt-3 space-y-1 text-sm text-brand-ink/80">
          {person.credentials.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        {person.subjects && person.subjects.length > 0 && (
          <p className="mt-3 text-xs text-brand-ink/60">{person.subjects.join(", ")}</p>
        )}
        {person.expertise && person.expertise.length > 0 && (
          <p className="mt-1 text-xs text-brand-ink/60">Areas of expertise: {person.expertise.join(", ")}</p>
        )}
      </div>
    </div>
  );
}

export default async function AboutPage() {
  const bank = await getQuestionBankStats();

  const quality = [
    {
      title: "Every question is double-checked",
      text: "A team of exam-preparation experts double-checks every question, so the wording, options and answer are verified before students rely on them.",
    },
    {
      title: "Written solutions",
      text: `${bank.explained.toLocaleString("en-IN")} published questions have a written solution, so you can see how each one is solved when you review a test.`,
    },
    {
      title: "The free sample only uses solved questions",
      text: "Every question in the 10-question free sample has a written solution - a question without one is never picked.",
    },
    {
      title: "Difficulty from real answers",
      text: "The difficulty % next to each question in your review is the share of students who answered it wrongly, so it reflects how the question actually played, not a guess.",
    },
    {
      title: "Errors are corrected by hand",
      text: `If a mistake is found, our team corrects it manually. Spotted one? Write to ${SITE_EMAIL} with the test name and question number and we will check it.`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">About us</p>
        <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">
          Built for one goal: a higher percentile, on any MBA entrance exam
        </h1>
        <p className="mt-4 text-brand-ink/80">
          <strong className="font-semibold text-brand-navy">Percentile Lab (percentilelab.in)</strong> is an online
          MBA CET test-prep platform founded by Satya Raj. It offers timed mock tests with percentile and
          section-wise analysis for MBA CET (MAH-CET), CAT, MAT, ATMA and UG BMS CET, along with live courses and
          exam guides.
        </p>
        <p className="mt-4 text-brand-ink/80">
          Percentile Lab exists because generic mock tests don&apos;t tell you
          what actually went wrong. A raw score doesn&apos;t tell you whether you
          lost marks to a weak section, slow pacing, or mistakes on questions you
          already knew how to solve - and every entrance exam scores you a little
          differently.
        </p>
      </div>

      <section className="mt-14" aria-labelledby="team-heading">
        <h2 id="team-heading" className="text-2xl font-bold text-brand-navy">
          {faculty.length > 0 ? "Founder and faculty" : "Founder"}
        </h2>
        <div className={`mt-6 grid gap-4 ${faculty.length > 0 ? "md:grid-cols-2" : "max-w-3xl"}`}>
          <EducatorCard person={founder} />
          {faculty.map((person) => (
            <EducatorCard key={person.name} person={person} />
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="classroom-heading">
        <h2 id="classroom-heading" className="text-2xl font-bold text-brand-navy">In the classroom</h2>
        <figure className="mt-6 max-w-3xl">
          <Image
            src="/images/aptitude-training-sessions.webp"
            alt="Aptitude training sessions: trainers teaching students in classrooms and a lecture hall"
            width={1068}
            height={1088}
            sizes="(max-width: 768px) 100vw, 768px"
            className="h-auto w-full rounded-2xl border border-black/10"
          />
          <figcaption className="mt-2 text-xs text-brand-ink/60">
            Aptitude training sessions in college classrooms and lecture halls.
          </figcaption>
        </figure>
      </section>

      <section className="mt-14" aria-labelledby="approach-heading">
        <h2 id="approach-heading" className="text-2xl font-bold text-brand-navy">How we teach</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {approach.map((item, i) => (
            <div key={item.title} className="rounded-2xl border border-black/10 bg-white p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-gold text-sm font-bold text-brand-navy">
                {i + 1}
              </span>
              <h3 className="mt-4 font-semibold text-brand-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-ink/75">{item.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm">
          <Link href="/sample-report" className="font-semibold text-brand-navy hover:text-brand-gold">
            See a sample mock report &rarr;
          </Link>
        </p>
      </section>

      <section className="mt-14 rounded-2xl bg-brand-cream p-6 sm:p-8" aria-labelledby="quality-heading">
        <h2 id="quality-heading" className="text-2xl font-bold text-brand-navy">How we keep questions accurate</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {quality.map((item) => (
            <div key={item.title} className="rounded-xl bg-white p-5">
              <h3 className="font-semibold text-brand-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-ink/75">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="contact-heading">
        <h2 id="contact-heading" className="text-2xl font-bold text-brand-navy">Contact</h2>
        <ul className="mt-4 space-y-2 text-sm text-brand-ink/80">
          <li>
            Email:{" "}
            <a href={`mailto:${SITE_EMAIL}`} className="font-semibold text-brand-navy hover:text-brand-gold">
              {SITE_EMAIL}
            </a>
          </li>
          <li>
            Phone and WhatsApp:{" "}
            <a href={`tel:${SITE_PHONE}`} className="font-semibold text-brand-navy hover:text-brand-gold">
              +91 80531 34016
            </a>
          </li>
          <li>
            <a href={SITE_INSTAGRAM} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-navy hover:text-brand-gold">
              Instagram
            </a>
            {" · "}
            <a href={SITE_LINKEDIN} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-navy hover:text-brand-gold">
              LinkedIn
            </a>
          </li>
        </ul>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link
          href="/register"
          className="inline-block rounded-md bg-brand-navy px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
        >
          Create your free account
        </Link>
        <Link
          href="/courses"
          className="inline-block rounded-md border border-brand-navy/20 px-6 py-3 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-cream"
        >
          See the courses
        </Link>
      </div>
    </div>
  );
}
