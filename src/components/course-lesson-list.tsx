"use client";

import Link from "next/link";
import { useLessonCompletion } from "@/components/course-progress";
import { cn } from "@/lib/utils";

type Lesson = { id: string; title: string; position: number };
type Module = { id: string; title: string; position: number; lessons: Lesson[] };

function LessonRow({ lesson }: { lesson: Lesson }) {
  const done = useLessonCompletion(lesson.id);

  return (
    <Link
      href={`/lesson/${lesson.id}`}
      className={cn(
        "flex items-center justify-between rounded-xl border p-4 hover:bg-indigo-50 hover:border-indigo-300 transition",
        done && "border-emerald-200 bg-emerald-50/50"
      )}
    >
      <span className="flex items-center gap-3 font-medium text-slate-800">
        <span className="text-indigo-600">→</span>
        {lesson.title}
      </span>
      {done && (
        <span className="text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
          Done
        </span>
      )}
    </Link>
  );
}

function ModuleList({ modules }: { modules: Module[] }) {
  return (
    <div className="mt-10 grid gap-6">
      {modules.map((module, index) => (
        <div
          key={module.id}
          className="bg-white rounded-2xl border shadow-sm p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
              {index + 1}
            </div>
            <h2 className="text-2xl font-semibold text-slate-800">
              {module.title}
            </h2>
          </div>

          <div className="space-y-3">
            {[...module.lessons]
              .sort((a, b) => a.position - b.position)
              .map((lesson) => (
                <LessonRow key={lesson.id} lesson={lesson} />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function CourseLessonList({ modules }: { modules: Module[] }) {
  return <ModuleList modules={modules} />;
}
