import Link from "next/link";

import { DateAlertBox } from "@/components/date-alert-box";
import { examDisplayName, type ExamInfo } from "@/lib/exam-data";

const primary =
  "inline-block rounded-md bg-brand-gold px-5 py-2.5 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-gold-light";
const secondary =
  "inline-block rounded-md border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10";

// Where the free account button goes: straight to the dashboard for someone
// who is already logged in, otherwise to sign-up with the article's exam chosen.
function accountLink(exam: ExamInfo, loggedIn: boolean) {
  return loggedIn
    ? { href: "/student", label: "Open your free tests" }
    : { href: `/register?exam=${exam.slug}`, label: `Free ${examDisplayName(exam)} mocks - create account` };
}

// A short prompt placed in the middle of an article.
export function ArticleInlineCta({ exam }: { exam: ExamInfo }) {
  return (
    <aside className="not-prose my-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-gold/40 bg-brand-cream px-5 py-4">
      <p className="text-sm text-brand-navy">
        <span className="font-semibold">Practise while it&apos;s fresh:</span> 10 free {examDisplayName(exam)}-style
        questions with solutions, no signup.
      </p>
      <Link
        href="/sample-test"
        className="shrink-0 rounded-md bg-brand-navy px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
      >
        Try them now
      </Link>
    </aside>
  );
}

// A card beside the article on wide screens.
export function ArticleSideCta({ exam, loggedIn }: { exam: ExamInfo; loggedIn: boolean }) {
  const account = accountLink(exam, loggedIn);
  return (
    <div className="rounded-2xl bg-brand-navy p-6 text-white">
      <p className="text-lg font-bold">
        Practise <span className="text-brand-gold">{examDisplayName(exam)}</span> free
      </p>
      <p className="mt-1 text-sm text-white/75">Timed mocks with your percentile, section scores and written solutions.</p>
      <div className="mt-4 flex flex-col gap-2">
        <Link href="/sample-test" className={`${primary} text-center`}>
          Try 10 free questions
        </Link>
        <Link href={account.href} className={`${secondary} text-center`}>
          {account.label}
        </Link>
        <Link href="/sample-report" className="pt-1 text-center text-xs font-semibold text-white/80 underline hover:text-brand-gold">
          See a sample report
        </Link>
      </div>
    </div>
  );
}

// The block at the end of an article: three next steps and the date-alert box.
export function ArticleCta({ exam, loggedIn }: { exam: ExamInfo; loggedIn: boolean }) {
  const account = accountLink(exam, loggedIn);
  const name = examDisplayName(exam);
  return (
    <section className="mt-14 space-y-5" aria-label={`Practise ${name}`}>
      <div className="rounded-2xl bg-brand-navy p-6 text-white sm:p-8">
        <p className="text-xl font-bold">Turn what you just read into marks</p>
        <p className="mt-2 max-w-xl text-sm text-white/75">
          Reading helps; timed practice is what moves your percentile. Start free - the analysis after every test shows
          what to fix next.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/sample-test" className={primary}>
            Try 10 free questions
          </Link>
          <Link href={account.href} className={secondary}>
            {account.label}
          </Link>
          <Link href="/sample-report" className={secondary}>
            See a sample report
          </Link>
        </div>
        <p className="mt-4 text-xs text-white/60">
          Want live classes too? See the{" "}
          <Link href={`/courses/${exam.slug}`} className="underline hover:text-brand-gold">
            {name} course
          </Link>{" "}
          or the{" "}
          <Link href={`/test-series/${exam.slug}`} className="underline hover:text-brand-gold">
            test series
          </Link>
          .
        </p>
      </div>
      <DateAlertBox examSlug={exam.slug} />
    </section>
  );
}
