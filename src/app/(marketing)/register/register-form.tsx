"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useState, type FormEvent } from "react";

import { loginAction } from "@/app/(marketing)/login/actions";

import type { PlanKind } from "@/lib/plans";
import { MBA_ENTRANCE_EXAMS } from "@/lib/validation";

const inputClass =
  "mt-1 w-full rounded-md border border-black/10 px-3 py-2 text-sm focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy";

export function RegisterForm({
  defaultTargetExam,
  selected,
}: {
  defaultTargetExam?: string;
  selected?: { plan: PlanKind; examSlug: string; label: string; returnTo: string } | null;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");

    setPending(true);

    const payload = {
      name: formData.get("name"),
      email,
      password,
      phone: formData.get("phone"),
      targetExam: formData.get("targetExam"),
      ...(selected ? { interest: { plan: selected.plan, exam: selected.examSlug } } : {}),
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Something went wrong. Please try again.");
        setPending(false);
        return;
      }

      // Sign the new student straight in and take them where they were
      // going - the course or test series they picked, or their dashboard.
      const login = new FormData();
      login.set("email", String(email));
      login.set("password", String(password));
      if (selected) login.set("next", selected.returnTo);
      startTransition(async () => {
        const result = await loginAction(undefined, login);
        // Only reached if signing in did not redirect: fall back to the login page.
        if (result?.error) {
          router.push(
            selected
              ? `/login?registered=1&next=${encodeURIComponent(selected.returnTo)}`
              : "/login?registered=1"
          );
        }
      });
    } catch {
      setError("Something went wrong. Please try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-brand-ink">
          Full name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          autoComplete="name"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-brand-ink">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-brand-ink">
          Contact number
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="e.g. 9876543210"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="targetExam" className="block text-sm font-medium text-brand-ink">
          MBA entrance exam
        </label>
        <select id="targetExam" name="targetExam" required defaultValue={defaultTargetExam ?? ""} className={inputClass}>
          <option value="" disabled>
            Select an exam
          </option>
          {MBA_ENTRANCE_EXAMS.map((exam) => (
            <option key={exam} value={exam}>
              {exam}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-brand-ink">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            className={`${inputClass} pr-16`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-brand-navy hover:text-brand-gold"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <p className="mt-1 text-xs text-brand-ink/50">At least 8 characters.</p>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-brand-gold px-4 py-2.5 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-gold-light disabled:opacity-60"
      >
        {pending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-xs text-brand-ink/60">
        By creating an account you agree to our{" "}
        <Link href="/privacy-policy" className="font-medium text-brand-navy underline hover:text-brand-gold">
          privacy policy
        </Link>
        .
      </p>

      <p className="text-center text-sm text-brand-ink/70">
        Already have an account?{" "}
        <Link href="/login" className="inline-block py-2 font-medium text-brand-navy hover:text-brand-gold">
          Log in
        </Link>
      </p>
    </form>
  );
}
