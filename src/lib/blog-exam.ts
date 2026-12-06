import { exams } from "@/lib/exam-data";

// Which exam an article is about, from its address: "mba-cet-..." and
// "mah-cet-..." are MBA CET, "last-minute-cat-2026-..." is CAT, and so on.
// Articles that are not about one exam (MBA specialisations) default to MBA CET,
// the exam most readers come for.
export function examForPost(slug: string) {
  const padded = `-${slug}-`;
  const slugs: [string, RegExp][] = [
    ["ug-bms-cet", /-ug-bms-cet-|-bms-/],
    ["atma", /-atma-/],
    ["mat", /-mat-/],
    ["cat", /-cat-/],
    ["mah-cet", /-(mba|mah)-cet-/],
  ];
  const match = slugs.find(([, test]) => test.test(padded));
  return exams.find((e) => e.slug === (match?.[0] ?? "mah-cet")) ?? exams[0];
}
