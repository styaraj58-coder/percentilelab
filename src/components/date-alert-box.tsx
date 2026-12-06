"use client";

import { useActionState, useEffect, useState } from "react";

import { captureDateAlertLead } from "@/app/(marketing)/lead-actions";
import { examDisplayName, exams } from "@/lib/exam-data";

const inputClass =
  "w-full rounded-md border border-black/10 bg-white px-3 py-2.5 text-sm text-brand-ink focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy";

// A one-field way to stay in touch for people who are not ready to sign up:
// a WhatsApp number or email, for date alerts and new free mocks. On an exam
// page the exam is fixed; elsewhere the visitor picks theirs.
export function DateAlertBox({
  examSlug,
  className = "",
}: {
  examSlug?: string;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(captureDateAlertLead, undefined);
  const [page, setPage] = useState("");
  const [chosen, setChosen] = useState(examSlug ?? "mah-cet");
  const exam = exams.find((e) => e.slug === chosen) ?? exams[0];
  const name = examDisplayName(exam);

  useEffect(() => {
    setPage(window.location.pathname + window.location.search);
  }, []);

  if (state?.success) {
    return (
      <div className={`rounded-2xl border border-green-200 bg-green-50 p-5 text-sm text-green-900 ${className}`}>
        <p className="font-semibold">You&apos;re on the list.</p>
        <p className="mt-1">
          We&apos;ll {state.contactKind === "email" ? "email" : "message"} you when {name} registration opens,
          admit cards are out and results are announced - and when new free mocks go live.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className={`rounded-2xl border border-brand-gold/40 bg-brand-cream p-5 ${className}`}>
      <p className="font-semibold text-brand-navy">Get {name} date alerts</p>
      <p className="mt-1 text-sm text-brand-ink/70">
        Registration, admit card and result dates, plus new free mocks - sent to your WhatsApp or email. No spam.
      </p>
      <input type="hidden" name="page" value={page} />
      {examSlug ? (
        <input type="hidden" name="exam" value={examSlug} />
      ) : (
        <div className="mt-3">
          <label htmlFor="alert-exam" className="sr-only">
            Your exam
          </label>
          <select id="alert-exam" name="exam" value={chosen} onChange={(e) => setChosen(e.target.value)} className={inputClass}>
            {exams.map((e) => (
              <option key={e.slug} value={e.slug}>
                {examDisplayName(e)}
              </option>
            ))}
          </select>
        </div>
      )}
      {/* Real visitors never see this; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="alert-contact" className="sr-only">
          WhatsApp number or email
        </label>
        <input
          id="alert-contact"
          name="contact"
          required
          autoComplete="email tel"
          placeholder="WhatsApp number or email"
          className={inputClass}
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-md bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light disabled:opacity-60"
        >
          {pending ? "Saving..." : "Alert me"}
        </button>
      </div>
      {state?.error && <p className="mt-2 text-xs text-red-700">{state.error}</p>}
    </form>
  );
}
