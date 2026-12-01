"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { examDisplayName, postgraduateExams, undergraduateExams } from "@/lib/exam-data";

const styles = {
  header:
    "rounded-md bg-brand-gold px-3 py-2 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-gold-light sm:px-4",
  hero:
    "inline-flex items-center gap-2 rounded-md bg-brand-gold px-6 py-3.5 text-sm font-semibold text-brand-navy transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-gold-light hover:shadow-lg",
};

// "Try a Free Test": the student picks an exam and goes straight to a free
// test - the no-signup sample, or the free full mocks for that exam.
export function FreeTestPicker({
  loggedIn,
  variant = "header",
  label = "Try a Free Test",
  shortLabel,
  align = "right",
  freeExamSlugs,
}: {
  loggedIn: boolean;
  // Exams that have at least one free test; only these are offered.
  freeExamSlugs: string[];
  variant?: keyof typeof styles;
  label?: string;
  // Shown instead of the label on phones, where the header is narrow.
  shortLabel?: string;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pgExams = postgraduateExams.filter((exam) => freeExamSlugs.includes(exam.slug));
  const ugExams = undergraduateExams.filter((exam) => freeExamSlugs.includes(exam.slug));
  const mockHref = (slug: string) => (loggedIn ? "/student" : `/register?exam=${slug}`);
  const linkClass =
    "block rounded-md px-3 py-2 text-sm font-medium text-brand-navy transition-colors hover:bg-brand-cream";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        className={styles[variant]}
      >
        {shortLabel ? (
          <>
            <span className="sm:hidden">{shortLabel}</span>
            <span className="hidden sm:inline">{label}</span>
          </>
        ) : (
          label
        )}
      </button>

      {open && (
        <div
          className={`absolute top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-black/10 bg-white p-3 text-left shadow-xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <p className="px-3 text-xs font-semibold uppercase tracking-wide text-brand-gold">Quick try</p>
          <Link href="/sample-test" onClick={() => setOpen(false)} className={linkClass}>
            10 questions with solutions
            <span className="block text-xs font-normal text-brand-ink/60">No signup - instant score and solutions</span>
          </Link>

          {pgExams.length + ugExams.length > 0 && (
            <>
              <p className="mt-3 border-t border-black/5 px-3 pt-3 text-xs font-semibold uppercase tracking-wide text-brand-gold">
                Free tests for your exam
              </p>
              <p className="px-3 pb-1 text-xs text-brand-ink/60">
                {loggedIn ? "Listed in your student portal." : "Create a free account, then start your exam's free tests."}
              </p>
              <div className="grid grid-cols-2 gap-1">
                {pgExams.map((exam) => (
                  <Link key={exam.slug} href={mockHref(exam.slug)} onClick={() => setOpen(false)} className={linkClass}>
                    {examDisplayName(exam)}
                  </Link>
                ))}
              </div>
              {ugExams.length > 0 && (
                <>
                  <p className="mt-2 px-3 text-[11px] font-semibold uppercase tracking-wide text-brand-ink/50">
                    Undergraduate
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {ugExams.map((exam) => (
                      <Link key={exam.slug} href={mockHref(exam.slug)} onClick={() => setOpen(false)} className={linkClass}>
                        {examDisplayName(exam)}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
