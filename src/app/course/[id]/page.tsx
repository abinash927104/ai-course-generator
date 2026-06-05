import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  CourseProgressBar,
  CourseProgressProvider,
} from "@/components/course-progress";
import { CourseLessonList } from "@/components/course-lesson-list";

export default async function CoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      modules: {
        orderBy: { position: "asc" },
        include: {
          lessons: { orderBy: { position: "asc" } },
        },
      },
      document: { select: { filename: true } },
    },
  });

  if (!course) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h1 className="text-2xl font-semibold text-slate-800">Course not found</h1>
        <Link href="/" className="mt-4 inline-block text-indigo-600">
          ← Back home
        </Link>
      </div>
    );
  }

  const firstLesson = course.modules[0]?.lessons[0];

  return (
    <CourseProgressProvider courseId={course.id}>
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="bg-white rounded-2xl shadow-sm p-8 border border-slate-200">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="text-xs font-medium capitalize rounded-full bg-indigo-50 text-indigo-700 px-3 py-1">
              {course.skillLevel}
            </span>
            <span className="text-xs font-medium rounded-full bg-slate-100 text-slate-600 px-3 py-1">
              {course.language.toUpperCase()}
            </span>
            {course.useRag && course.document && (
              <span className="text-xs font-medium rounded-full bg-violet-50 text-violet-700 px-3 py-1">
                RAG · {course.document.filename}
              </span>
            )}
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900">
            {course.title}
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed">
            {course.description}
          </p>

          {course.objectives && (
            <p className="mt-4 text-sm text-slate-500">
              <span className="font-medium text-slate-700">Goals:</span>{" "}
              {course.objectives}
            </p>
          )}

          <CourseProgressBar />

          {firstLesson && (
            <Link
              href={`/lesson/${firstLesson.id}`}
              className="inline-flex mt-8 rounded-xl bg-indigo-600 text-white px-6 py-3 font-semibold hover:bg-indigo-500 transition"
            >
              Start learning →
            </Link>
          )}
        </div>

        <CourseLessonList modules={course.modules} />
      </div>
    </div>
    </CourseProgressProvider>
  );
}
