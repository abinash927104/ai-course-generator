import { CourseForm } from "@/components/course-form";

const features = [
  {
    title: "Topic → Full course",
    desc: "AI builds modules, lessons, and a clear learning path in minutes.",
  },
  {
    title: "Interactive quizzes",
    desc: "Test understanding after each lesson with instant feedback.",
  },
  {
    title: "AI tutor",
    desc: "Ask questions anytime while you study — grounded in your course.",
  },
  {
    title: "PDF + RAG",
    desc: "Upload your syllabus or notes so lessons align with your material.",
  },
];

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-200 h-125 bg-linear-to-br from-indigo-200/40 via-violet-200/30 to-transparent rounded-full blur-3xl" />
      </div>

      <section className="max-w-6xl mx-auto px-6 pt-16 pb-8 text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium px-4 py-1.5 mb-6 border border-indigo-100">
          AI-powered personalized learning
        </p>
        <h1 className="text-4xl sm:text-6xl font-bold text-slate-900 tracking-tight max-w-3xl mx-auto leading-tight">
          Learn anything with a course built{" "}
          <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            just for you
          </span>
        </h1>
        <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
          Enter a topic, set your level and language, optionally upload a PDF —
          get structured lessons, quizzes, progress tracking, and an AI tutor.
        </p>
      </section>

      <section className="max-w-xl mx-auto px-6 pb-20">
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xl shadow-slate-200/50 p-8">
          <CourseForm />
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl bg-white border border-slate-200 p-6 hover:shadow-md transition"
            >
              <h3 className="font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
