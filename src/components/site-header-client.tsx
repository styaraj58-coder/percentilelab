"use client";

import Link from "next/link";
import { useState } from "react";

import { FreeTestPicker } from "@/components/free-test-picker";
import { Logo } from "@/components/logo";
import { signOutAction } from "@/lib/actions";
import { mainNav } from "@/lib/site-nav";

const navLinkClass =
  "relative whitespace-nowrap text-sm font-medium text-brand-ink/80 transition-colors hover:text-brand-navy after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-brand-gold after:transition-all after:duration-200 hover:after:w-full";

type SessionInfo = {
  name: string;
  role: string;
} | null;

const chevron = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:rotate-180"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
  </svg>
);

export function SiteHeaderClient({
  session,
  freeExamSlugs,
}: {
  session: SessionInfo;
  freeExamSlugs: string[];
}) {
  const [open, setOpen] = useState(false);
  const dashboardHref = session?.role === "ADMIN" ? "/admin" : "/student";

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-4 lg:flex xl:gap-6">
          {mainNav.map((item) =>
            item.groups ? (
              <div key={item.href} className="group relative">
                <Link href={item.href} className={`${navLinkClass} inline-flex items-center gap-1`}>
                  {item.label}
                  {chevron}
                </Link>
                <div className="invisible absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-3 opacity-0 transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="rounded-xl border border-black/5 bg-white p-2 shadow-xl">
                    {item.groups.map((group, i) => (
                      <div key={group.heading ?? i} className={i > 0 ? "mt-1 border-t border-black/5 pt-1" : ""}>
                        {group.heading && (
                          <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-brand-gold">
                            {group.heading}
                          </p>
                        )}
                        {group.links.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            className="block rounded-md px-3 py-2 text-sm font-medium text-brand-navy transition-colors hover:bg-brand-cream"
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link key={item.href} href={item.href} className={navLinkClass}>
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          {session ? (
            <div className="group relative">
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-full py-1.5 pl-1.5 pr-3 text-brand-navy transition-colors hover:bg-brand-cream"
                aria-label="Account menu"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-navy text-xs font-semibold text-white">
                  {session.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[140px] truncate text-sm font-medium">
                  {session.name}
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:rotate-180"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                </svg>
              </button>
              <div className="invisible absolute right-0 top-full z-50 w-44 pt-3 opacity-0 transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <div className="overflow-hidden rounded-xl bg-brand-navy py-2 shadow-lg">
                  <Link
                    href={dashboardHref}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 3.75h6v6h-6v-6ZM14.25 3.75h6v6h-6v-6ZM3.75 14.25h6v6h-6v-6ZM14.25 14.25h6v6h-6v-6Z"
                      />
                    </svg>
                    Dashboard
                  </Link>
                  {session.role !== "ADMIN" && (
                    <Link
                      href="/student/profile"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.25a7.5 7.5 0 0 1 15 0"
                        />
                      </svg>
                      Edit profile
                    </Link>
                  )}
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M21 12H9M18 15l3-3-3-3"
                        />
                      </svg>
                      Sign out
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ) : (
            <>
              <Link href="/login" className={navLinkClass}>
                Log In
              </Link>
              <FreeTestPicker loggedIn={false} freeExamSlugs={freeExamSlugs} />
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {!session && <FreeTestPicker loggedIn={false} freeExamSlugs={freeExamSlugs} shortLabel="Free test" />}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-md text-brand-navy"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-black/5 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3">
            {mainNav.map((item) =>
              item.groups ? (
                <details key={item.href} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-brand-ink/80 hover:text-brand-navy">
                    {item.label}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 transition-transform group-open:rotate-180"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                    </svg>
                  </summary>
                  <div className="mt-2 space-y-1 border-l-2 border-brand-gold/40 pl-3">
                    {item.groups.map((group, i) => (
                      <div key={group.heading ?? i}>
                        {group.heading && (
                          <p className="pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-brand-gold">
                            {group.heading}
                          </p>
                        )}
                        {group.links.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="block py-1.5 text-sm text-brand-ink/80 hover:text-brand-navy"
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </details>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium text-brand-ink/80 hover:text-brand-navy"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>
          <div className="mt-4 flex flex-col gap-3 border-t border-black/5 pt-4">
            {session ? (
              <>
                <p className="text-sm text-brand-ink/60">
                  Signed in as{" "}
                  <span className="font-semibold text-brand-navy">{session.name}</span>
                </p>
                <Link
                  href={dashboardHref}
                  className="rounded-md bg-brand-navy px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Dashboard
                </Link>
                {session.role !== "ADMIN" && (
                  <Link
                    href="/student/profile"
                    className="text-sm font-medium text-brand-navy"
                  >
                    Edit profile
                  </Link>
                )}
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="cursor-pointer text-sm font-medium text-brand-navy"
                  >
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="text-sm font-medium text-brand-navy">
                  Log In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-md border border-brand-navy/20 px-4 py-2 text-center text-sm font-semibold text-brand-navy"
                >
                  Create free account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
