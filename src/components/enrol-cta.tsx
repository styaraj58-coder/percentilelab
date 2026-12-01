"use client";

import Link from "next/link";
import { useActionState } from "react";

import { requestEnrolment } from "@/app/(marketing)/courses/enrol-actions";
import { planPath, type PlanKind } from "@/lib/plans";

// The main action on a course or test-series page. Logged-out students go to
// registration with the plan carried along; logged-in students send an
// enrolment request straight from the page.
export function EnrolCta({
  plan,
  examSlug,
  label,
  loggedIn,
  dark = false,
}: {
  plan: PlanKind;
  examSlug: string;
  label: string;
  loggedIn: boolean;
  dark?: boolean;
}) {
  const [state, formAction, pending] = useActionState(requestEnrolment, undefined);
  const buttonClass = dark
    ? "rounded-md bg-brand-gold px-6 py-3 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-gold-light disabled:opacity-60"
    : "rounded-md bg-brand-navy px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light disabled:opacity-60";
  const noteClass = dark ? "text-white/70" : "text-brand-ink/60";

  if (!loggedIn) {
    const query = `exam=${examSlug}&plan=${plan}`;
    return (
      <div>
        <Link href={`/register?${query}`} className={`inline-block ${buttonClass}`}>
          {label}
        </Link>
        <p className={`mt-2 text-xs ${noteClass}`}>
          Create a free account first.{" "}
          <Link
            href={`/login?next=${encodeURIComponent(planPath(plan, examSlug))}`}
            className="font-semibold underline"
          >
            Already registered? Log in
          </Link>
        </p>
      </div>
    );
  }

  if (state?.success) {
    return (
      <p
        className={`rounded-md px-4 py-3 text-sm ${
          dark ? "bg-white/10 text-white" : "bg-brand-cream text-brand-navy"
        }`}
      >
        Request sent. Our team will contact you on your registered phone number
        to confirm your seat and share the payment details.
      </p>
    );
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="plan" value={plan} />
      <input type="hidden" name="exam" value={examSlug} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Sending..." : label}
      </button>
      {state?.error ? (
        <p className="mt-2 text-xs text-red-600">{state.error}</p>
      ) : (
        <p className={`mt-2 text-xs ${noteClass}`}>
          We will call you to confirm your seat and payment. Nothing is charged online.{" "}
          <Link href="/refund-policy" className="font-semibold underline">
            Refund policy
          </Link>
        </p>
      )}
    </form>
  );
}
