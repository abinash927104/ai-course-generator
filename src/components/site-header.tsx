import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="h-9 w-9 rounded-xl bg-linear-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center text-sm font-bold shadow-lg shadow-indigo-200">
            TC
          </span>
          <span className="font-semibold text-slate-900 group-hover:text-indigo-700 transition">
            TextToCourse
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/courses" className="hover:text-indigo-600 transition">
            My Courses
          </Link>
        </nav>
      </div>
    </header>
  );
}
