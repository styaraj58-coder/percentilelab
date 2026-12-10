"use client";

import { useState } from "react";

import { JoinBatchButton } from "@/components/join-batch-button";
import { colleges, takesMbaCet, twoYearFee, type College } from "@/lib/colleges";

const budgets = [250000, 350000, 500000, 700000, 1000000, 1500000];
const cityOrder = ["Mumbai", "Navi Mumbai", "Thane", "Pune", "Nashik", "Nagpur"];
const cities = cityOrder.filter((city) => colleges.some((c) => c.city === city));

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
const lakhs = (amount: number) => `₹${Number((amount / 100000).toFixed(2))} lakh`;

const fieldClass =
  "mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm text-brand-ink focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy";
const labelClass = "block text-sm font-medium text-brand-ink";

const empty = { search: "", degree: "", city: "", type: "", budget: "", cet: "", sort: "name" };

// Colleges without a two-year figure go last whichever way fees are sorted.
function compare(sort: string) {
  return (a: College, b: College) => {
    if (sort !== "name") {
      const x = twoYearFee(a);
      const y = twoYearFee(b);
      if (x === null || y === null) {
        if (x !== y) return x === null ? 1 : -1;
      } else if (x !== y) {
        return sort === "fee-low" ? x - y : y - x;
      }
    }
    return a.name.localeCompare(b.name) || a.degree.localeCompare(b.degree);
  };
}

export function CollegeExplorer() {
  const [filters, setFilters] = useState(empty);
  const set = (key: keyof typeof empty) => (event: { target: { value: string } }) =>
    setFilters((current) => ({ ...current, [key]: event.target.value }));

  const term = filters.search.trim().toLowerCase();
  const shown = colleges
    .filter((college) => {
      const total = twoYearFee(college);
      return (
        (!term || college.name.toLowerCase().includes(term)) &&
        (!filters.degree || college.degree === filters.degree) &&
        (!filters.city || college.city === filters.city) &&
        (!filters.type || college.type === filters.type) &&
        (!filters.budget || (total !== null && total <= Number(filters.budget))) &&
        (!filters.cet || takesMbaCet(college))
      );
    })
    .sort(compare(filters.sort));

  const filtered = Object.entries(filters).some(([key, value]) => key !== "sort" && value !== "");

  return (
    <div className="mt-8">
      <div className="grid gap-4 rounded-2xl border border-black/10 bg-brand-cream p-5 sm:grid-cols-2 lg:grid-cols-3">
        <label className={labelClass}>
          College name
          <input type="search" value={filters.search} onChange={set("search")} placeholder="Search by name" className={fieldClass} />
        </label>
        <label className={labelClass}>
          City
          <select value={filters.city} onChange={set("city")} className={fieldClass}>
            <option value="">All cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Budget for 2 years
          <select value={filters.budget} onChange={set("budget")} className={fieldClass}>
            <option value="">Any budget</option>
            {budgets.map((limit) => (
              <option key={limit} value={limit}>Up to {lakhs(limit)}</option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Degree
          <select value={filters.degree} onChange={set("degree")} className={fieldClass}>
            <option value="">MMS, MBA and PGDM</option>
            <option value="MMS">MMS</option>
            <option value="MBA">MBA</option>
            <option value="PGDM">PGDM</option>
          </select>
        </label>
        <label className={labelClass}>
          Type
          <select value={filters.type} onChange={set("type")} className={fieldClass}>
            <option value="">Government and private</option>
            <option value="Government">Government and university</option>
            <option value="Private">Private</option>
          </select>
        </label>
        <label className={labelClass}>
          Sort by
          <select value={filters.sort} onChange={set("sort")} className={fieldClass}>
            <option value="name">Name (A to Z)</option>
            <option value="fee-low">Fees: low to high</option>
            <option value="fee-high">Fees: high to low</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-brand-ink sm:col-span-2 lg:col-span-3">
          <input
            type="checkbox"
            checked={filters.cet === "yes"}
            onChange={(event) => setFilters((current) => ({ ...current, cet: event.target.checked ? "yes" : "" }))}
            className="h-4 w-4 accent-brand-navy"
          />
          Only courses that accept MBA CET
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm font-medium text-brand-ink">
          Showing {shown.length} of {colleges.length} courses
        </p>
        {filtered && (
          <button
            type="button"
            onClick={() => setFilters({ ...empty, sort: filters.sort })}
            className="text-sm font-semibold text-brand-navy underline decoration-brand-gold underline-offset-2 hover:text-brand-gold"
          >
            Clear filters
          </button>
        )}
      </div>
      {filters.budget && (
        <p className="mt-1 text-sm text-brand-ink/60">
          Courses without a confirmed two-year fee are hidden while a budget is selected.
        </p>
      )}

      {shown.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-black/10 bg-white p-8 text-center text-sm text-brand-ink/70">
          No course matches these filters. Try a higher budget or another city.
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((college) => {
            const total = twoYearFee(college);
            return (
              <li key={`${college.degree}-${college.name}`} className="flex flex-col rounded-2xl border border-black/10 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-ink/50">
                  {college.area ? `${college.area}, ${college.city}` : college.city} · {college.degree} · {college.type}
                </p>
                <h2 className="mt-2 font-semibold text-brand-navy">{college.name}</h2>

                <div className="mt-3">
                  {college.fee === null ? (
                    <p className="text-sm text-brand-ink/60">Fee not available</p>
                  ) : (
                    <>
                      <p className="text-xl font-bold text-brand-navy">
                        {rupees(college.fee)}
                        {!college.feePeriodUnknown && (
                          <span className="text-sm font-medium text-brand-ink/60">
                            {college.feeIsTotal ? " for 2 years" : " per year"}
                          </span>
                        )}
                      </p>
                      {total !== null && !college.feeIsTotal && <p className="text-sm text-brand-ink/70">About {lakhs(total)} for 2 years</p>}
                      <p className="mt-1 text-xs text-brand-ink/50">
                        {college.feeSource === "fra" ? "Fees Regulating Authority" : "Published by the college"}
                        {college.feeYear ? `, ${college.feeYear}${college.feeIsTotal ? " batch" : ""}` : ""}
                      </p>
                    </>
                  )}
                  {college.note && <p className="mt-2 text-xs text-brand-ink/70">{college.note}</p>}
                  {college.exams && (
                    <p className="mt-2 text-xs text-brand-ink/70">
                      Accepts {college.exams.join(", ")}.
                      {!takesMbaCet(college) && <span className="font-semibold text-brand-ink"> MBA CET is not listed.</span>}
                    </p>
                  )}
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4">
                  <JoinBatchButton
                    courseName={college.name}
                    label="Enquire"
                    message={`I want to know about admission to ${college.name}.`}
                    className="rounded-md bg-brand-navy px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
                  />
                  {college.website && (
                    <a
                      href={college.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-brand-navy underline decoration-brand-gold underline-offset-2 hover:text-brand-gold"
                    >
                      College website
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
