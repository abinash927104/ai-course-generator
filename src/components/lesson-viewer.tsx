"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { LessonContent } from "@/lib/types";
import { LessonQuiz } from "@/components/lesson-quiz";
import { TutorChat } from "@/components/tutor-chat";
import { getStoredUserId } from "@/hooks/use-guest-user";

type LessonData = {
  lesson: {
    id: string;
    title: string;
    contentJson: LessonContent | null;
    estimatedMinutes: number | null;
  };
  course: { id: string; title: string };
  module: { title: string };
  navigation: {
    prevLessonId: string | null;
    nextLessonId: string | null;
  };
};

export function LessonViewer({ lessonId }: { lessonId: string }) {
  const [data, setData] = useState<LessonData | null>(null);
  const [content, setContent] = useState<LessonContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/lessons/${lessonId}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to load");
        setLoading(false);
        return;
      }
      setData(json);
      if (json.lesson.contentJson) {
        setContent(json.lesson.contentJson as LessonContent);
        setLoading(false);
        return;
      }

      setGenerating(true);
      const contentRes = await fetch(`/api/lessons/${lessonId}/content`, {
        method: "POST",
      });
      const contentJson = await contentRes.json();
      setGenerating(false);
      setLoading(false);

      if (contentRes.ok) {
        setContent(contentJson.content as LessonContent);
      } else {
        setError(contentJson.error ?? "Failed to generate content");
      }
    }
    load();
  }, [lessonId]);

  function handlePrint() {
    window.print();
  }

  if (loading || generating) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <span className="h-10 w-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-600">
          {generating ? "Writing your lesson with AI…" : "Loading lesson…"}
        </p>
      </div>
    );
  }

  if (error || !data || !content) {
    return (
      <div className="p-8 text-center text-red-600">{error ?? "Lesson unavailable"}</div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link href={`/course/${data.course.id}`} className="hover:text-indigo-600">
          {data.course.title}
        </Link>
        <span>/</span>
        <span>{data.module.title}</span>
      </div>

      <div className="grid lg:grid-cols-[1fr_340px] gap-8">
        <article className="min-w-0">
          <header className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
              {data.lesson.title}
            </h1>
            {data.lesson.estimatedMinutes && (
              <p className="mt-2 text-slate-500">
                ~{data.lesson.estimatedMinutes} min read
              </p>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="mt-4 text-sm text-indigo-600 hover:text-indigo-800 print:hidden"
            >
              Export / Print as PDF
            </button>
          </header>

          <div className="prose-lesson space-y-8">
            {content.sections.map((section, i) => (
              <section key={i} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-slate-900 mb-3">
                  {section.heading}
                </h2>
                <div className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {section.content}
                </div>
              </section>
            ))}
          </div>

          {content.summary && (
            <div className="mt-8 rounded-2xl bg-indigo-50 border border-indigo-100 p-6">
              <h3 className="font-semibold text-indigo-900 mb-2">Key takeaway</h3>
              <p className="text-indigo-800/90 text-sm leading-relaxed">{content.summary}</p>
            </div>
          )}

          <LessonQuiz
            lessonId={lessonId}
            questions={content.quiz}
            onComplete={() => {
              const uid = getStoredUserId();
              fetch("/api/progress", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  userId: uid,
                  lessonId,
                  completed: true,
                }),
              });
            }}
          />

          <nav className="mt-10 flex justify-between print:hidden">
            {data.navigation.prevLessonId ? (
              <Link
                href={`/lesson/${data.navigation.prevLessonId}`}
                className="text-indigo-600 hover:text-indigo-800 font-medium"
              >
                ← Previous lesson
              </Link>
            ) : (
              <span />
            )}
            {data.navigation.nextLessonId ? (
              <Link
                href={`/lesson/${data.navigation.nextLessonId}`}
                className="text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Next lesson →
              </Link>
            ) : (
              <Link
                href={`/course/${data.course.id}`}
                className="text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Back to course
              </Link>
            )}
          </nav>
        </article>

        <aside className="print:hidden lg:sticky lg:top-24 h-fit">
          <TutorChat courseId={data.course.id} lessonId={lessonId} />
        </aside>
      </div>
    </div>
  );
}
