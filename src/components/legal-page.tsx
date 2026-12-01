import Link from "next/link";

// Shared layout for the policy pages: a title, the date it last changed and
// numbered sections of plain text.
export type LegalSection = { title: string; body: React.ReactNode };

export function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: React.ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-brand-ink/60">Last updated: {updated}</p>
      <div className="mt-6 space-y-3 text-brand-ink/80">{intro}</div>

      <ol className="mt-10 space-y-8">
        {sections.map((section, i) => (
          <li key={section.title}>
            <h2 className="text-lg font-semibold text-brand-navy">
              {i + 1}. {section.title}
            </h2>
            <div className="mt-2 space-y-3 text-sm leading-relaxed text-brand-ink/80 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
              {section.body}
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-12 text-sm text-brand-ink/60">
        See also: <Link href="/refund-policy" className="font-semibold text-brand-navy hover:text-brand-gold">Refund policy</Link>
        {" · "}
        <Link href="/privacy-policy" className="font-semibold text-brand-navy hover:text-brand-gold">Privacy policy</Link>
        {" · "}
        <Link href="/about" className="font-semibold text-brand-navy hover:text-brand-gold">Contact us</Link>
      </p>
    </div>
  );
}
