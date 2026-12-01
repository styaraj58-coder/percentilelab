// Report blocks shared by the student results page and the public sample
// report, so both always look the same.
import type { AttemptReport } from "@/lib/attempt-report";
import { formatMarks } from "@/lib/marking";

export function RecommendedAction({ recommendations }: { recommendations: string[] }) {
  return (
    <section className="mt-10 rounded-xl border border-brand-gold/30 bg-brand-cream/40 p-5">
      <h2 className="text-lg font-semibold text-brand-navy">Recommended action</h2>
      <ul className="mt-3 space-y-2 text-sm text-brand-ink/80">
        {recommendations.map((rec, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-brand-gold">•</span>
            <span>{rec}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SectionPerformance({
  sections,
  showTime = false,
}: {
  sections: AttemptReport["sectionStats"];
  // The sample report also shows time spent per section.
  showTime?: boolean;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold text-brand-navy">Section performance</h2>
      <div className="mt-4 space-y-4">
        {sections.map((s) => (
          <div key={s.id} className="rounded-xl border border-black/5 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium text-brand-navy">{s.name}</p>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  s.accuracy >= 70
                    ? "bg-green-100 text-green-700"
                    : s.accuracy >= 40
                      ? "bg-amber-100 text-amber-700"
                      : "bg-red-100 text-red-700"
                }`}
              >
                {s.accuracy}% accuracy
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-brand-cream">
              <div
                className={`h-full rounded-full ${
                  s.accuracy >= 70 ? "bg-green-500" : s.accuracy >= 40 ? "bg-amber-500" : "bg-red-500"
                }`}
                style={{ width: `${s.accuracy}%` }}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-brand-ink/60">
              <span>Score: {formatMarks(s.correctMarks)}/{s.sectionTotalMarks}</span>
              <span>Correct: {s.correctCount}/{s.questionCount}</span>
              {s.penaltyMarks > 0 && (
                <span className="text-red-700">
                  Wrong: {s.wrongCount} (-{formatMarks(s.penaltyMarks)})
                </span>
              )}
              <span>Attempted: {s.answeredCount}/{s.questionCount}</span>
              {showTime && (
                <span>
                  Time: {Math.round(s.seconds / 60)} min ({s.questionCount > 0 ? Math.round(s.seconds / s.questionCount) : 0}s per question)
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function WeakTopics({ topics }: { topics: AttemptReport["weakTopics"] }) {
  if (topics.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold text-brand-navy">Weak topics</h2>
      <p className="mt-1 text-sm text-brand-ink/60">Topics where your accuracy fell below 60% (topics with at least 3 questions in this test).</p>
      <div className="mt-4 overflow-x-auto rounded-xl border border-black/5 bg-white">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead className="border-b border-black/5 bg-brand-cream/60 text-xs uppercase tracking-wide text-brand-ink/50">
            <tr>
              <th className="px-5 py-3 font-medium">Topic</th>
              <th className="px-5 py-3 font-medium">Accuracy</th>
              <th className="px-5 py-3 font-medium">Correct</th>
            </tr>
          </thead>
          <tbody>
            {topics.map((t) => (
              <tr key={t.topic} className="border-b border-black/5 last:border-0">
                <td className="px-5 py-3 font-medium text-brand-navy">{t.topic}</td>
                <td className="px-5 py-3 text-red-700">{t.accuracy}%</td>
                <td className="px-5 py-3 text-brand-ink/70">
                  {t.correct}/{t.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
