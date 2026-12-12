"use client";
import { applicableScenarios, trainingResult } from "@/lib/domain/azkar-training";
export function TrainingExercise({
  scheme,
  answers,
  onAnswer,
}: {
  scheme: string;
  answers: Record<string, number>;
  onAnswer: (id: string, answer: number) => void;
}) {
  const ss = applicableScenarios(scheme),
    result = trainingResult(scheme, answers);
  return (
    <div className="space-y-3 rounded-xl border border-slate-400/40 p-4">
      <h3 className="text-lg font-semibold">Scenario-based competency exercise</h3>
      <p className="text-sm">
        Practice assessment · {result.answered}/{result.total} answered · {result.score}% correct
        across all questions. Select an answer to reveal coaching feedback.
      </p>
      {ss.map((s, i) => (
        <details key={s.id} className="rounded-lg border p-3">
          <summary className="cursor-pointer font-medium">
            {i + 1}. {s.title} {answers[s.id] !== undefined ? " · Answered" : ""}
          </summary>
          <p className="my-3 text-sm">{s.situation}</p>
          <div className="space-y-2">
            {s.choices.map((c, j) => (
              <label key={j} className="flex gap-2 rounded border p-2 text-sm">
                <input
                  type="radio"
                  name={"exercise-" + s.id}
                  checked={answers[s.id] === j}
                  onChange={() => onAnswer(s.id, j)}
                />
                {c}
              </label>
            ))}
          </div>
          {answers[s.id] !== undefined && (
            <p className="mt-3 rounded bg-teal-500/10 p-3 text-sm">
              <strong>{answers[s.id] === s.answer ? "Correct" : "Review"}.</strong> {s.feedback}
            </p>
          )}
        </details>
      ))}
    </div>
  );
}
