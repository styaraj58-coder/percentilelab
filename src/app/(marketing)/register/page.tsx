import type { Metadata } from "next";

import { examDisplayName, exams } from "@/lib/exam-data";
import { isPlanKind, planName, planPath } from "@/lib/plans";
import { EXAM_TARGET_EXAM } from "@/lib/site";

import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Create account | Percentile Lab" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string; plan?: string }>;
}) {
  const params = await searchParams;
  // A course or test-series page sends ?exam=<slug>&plan=<kind>, so the
  // student's choice is pre-filled and they return to that page afterwards.
  const exam = exams.find((e) => e.slug === params.exam);
  const plan = exam && isPlanKind(params.plan) ? params.plan : null;
  const selected = exam && plan
    ? { plan, examSlug: exam.slug, label: planName(plan, examDisplayName(exam)), returnTo: planPath(plan, exam.slug) }
    : null;

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <h1 className="text-2xl font-bold text-brand-navy">Create your account</h1>
      <p className="mt-1 text-sm text-brand-ink/70">
        Start taking MBA entrance exam mock tests and track your percentile.
      </p>

      {selected && (
        <p className="mt-4 rounded-md bg-brand-cream px-4 py-3 text-sm text-brand-navy">
          You chose the <span className="font-semibold">{selected.label}</span>.
          Create your free account, and we will take you back to it to finish
          enrolling.
        </p>
      )}

      <div className="mt-8">
        <RegisterForm
          defaultTargetExam={exam ? EXAM_TARGET_EXAM[exam.slug] : undefined}
          selected={selected}
        />
      </div>
    </div>
  );
}
