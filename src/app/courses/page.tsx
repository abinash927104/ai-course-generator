import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      modules: { include: { lessons: true } },
      document: { select: { filename: true } },
    },
  });

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold text-slate-900">My courses</h1>
      <p className="mt-2 text-slate-600">All courses you have generated</p>

      {courses.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <p className="text-slate-600">No courses yet.</p>
          <Link
            href="/"
            className="inline-block mt-4 text-indigo-600 font-medium hover:text-indigo-800"
          >
            Generate your first course →
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {courses.map((course) => {
            const lessonCount = course.modules.reduce(
              (n, m) => n + m.lessons.length,
              0
            );
            return (
              <Link
                key={course.id}
                href={`/course/${course.id}`}
                className="group rounded-2xl bg-white border border-slate-200 p-6 hover:border-indigo-300 hover:shadow-md transition"
              >
                <h2 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-700">
                  {course.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 line-clamp-2">
                  {course.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600 capitalize">
                    {course.skillLevel}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                    {lessonCount} lessons
                  </span>
                  {course.useRag && course.document && (
                    <span className="rounded-full bg-violet-50 text-violet-700 px-2.5 py-1">
                      PDF: {course.document.filename}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
