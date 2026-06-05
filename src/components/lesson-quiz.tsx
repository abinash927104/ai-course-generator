"use client";

import { useState } from "react";
import type { QuizQuestion } from "@/lib/types";
import { getStoredUserId, setStoredUserId } from "@/hooks/use-guest-user";
import { cn } from "@/lib/utils";

export function LessonQuiz({
  lessonId,
  questions,
  onComplete,
}: {
  lessonId: string;
  questions: QuizQuestion[];
  onComplete?: (score: number, passed: boolean) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
    correctCount: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (Object.keys(answers).length < questions.length) return;

    setLoading(true);
    const payload = questions.map((q) => ({
      questionId: q.id,
      selectedIndex: answers[q.id],
    }));

    const res = await fetch("/api/quiz/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId,
        userId: getStoredUserId(),
        answers: payload,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      if (data.userId) setStoredUserId(data.userId);
      setResult({
        score: data.score,
        passed: data.passed,
        correctCount: data.correctCount,
      });
      setSubmitted(true);
      onComplete?.(data.score, data.passed);
    }
  }

  if (questions.length === 0) return null;

  return (
    <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900 mb-1">Lesson quiz</h2>
      <p className="text-sm text-slate-500 mb-6">
        Score 70% or higher to mark this lesson complete.
      </p>

      <div className="space-y-8">
        {questions.map((q, qi) => (
          <div key={q.id}>
            <p className="font-medium text-slate-800 mb-3">
              {qi + 1}. {q.question}
            </p>
            <div className="space-y-2">
              {q.options.map((opt, oi) => {
                const selected = answers[q.id] === oi;
                const showResult = submitted && result;
                const isCorrect = oi === q.correctIndex;
                const isWrong = selected && !isCorrect;

                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={submitted}
                    onClick={() =>
                      setAnswers((a) => ({ ...a, [q.id]: oi }))
                    }
                    className={cn(
                      "w-full text-left rounded-xl border px-4 py-3 text-sm transition",
                      selected && !submitted && "border-indigo-400 bg-indigo-50",
                      !selected && !submitted && "border-slate-200 hover:border-slate-300",
                      showResult && isCorrect && "border-emerald-400 bg-emerald-50",
                      showResult && isWrong && "border-red-300 bg-red-50"
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p className="mt-2 text-sm text-slate-600">{q.explanation}</p>
            )}
          </div>
        ))}
      </div>

      {!submitted ? (
        <button
          type="button"
          onClick={submit}
          disabled={
            loading || Object.keys(answers).length < questions.length
          }
          className="mt-8 rounded-xl bg-indigo-600 text-white px-6 py-2.5 font-medium hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? "Submitting…" : "Submit quiz"}
        </button>
      ) : result && (
        <div
          className={cn(
            "mt-8 rounded-xl px-5 py-4 text-sm font-medium",
            result.passed
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-amber-50 text-amber-800 border border-amber-200"
          )}
        >
          {result.passed
            ? `Great work! You scored ${result.score}% (${result.correctCount}/${questions.length}). Lesson complete.`
            : `You scored ${result.score}%. Review the lesson and try again.`}
        </div>
      )}
    </section>
  );
}
