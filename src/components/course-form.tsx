"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { LANGUAGES, SKILL_LEVELS } from "@/lib/types";
import type { SkillLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CourseForm() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [topic, setTopic] = useState("");
  const [skillLevel, setSkillLevel] = useState<SkillLevel>("beginner");
  const [language, setLanguage] = useState("en");
  const [objectives, setObjectives] = useState("");
  const [useRag, setUseRag] = useState(false);
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<string | null>(null);

  async function handleUpload(file: File) {
    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Upload failed");
      setUploading(false);
      return;
    }

    setDocumentId(data.documentId);
    setUploadedFile(data.filename);
    setUseRag(true);
    setUploading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!topic.trim()) {
      setError("Please enter a topic");
      return;
    }
    if (useRag && !documentId) {
      setError("Upload a PDF to use document-based generation");
      return;
    }

    setLoading(true);
    setError(null);
    setStep("Designing your personalized learning path…");

    try {
      const res = await fetch("/api/generate-course", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          skillLevel,
          language,
          objectives: objectives.trim() || undefined,
          useRag,
          documentId: documentId ?? undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed");

      router.push(`/course/${data.courseId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
      setStep(null);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          What do you want to learn?
        </label>
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Machine Learning, React, System Design"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition"
          disabled={loading}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Skill level
          </label>
          <select
            value={skillLevel}
            onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            disabled={loading}
          >
            {SKILL_LEVELS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            disabled={loading}
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Learning goals (optional)
        </label>
        <textarea
          value={objectives}
          onChange={(e) => setObjectives(e.target.value)}
          rows={2}
          placeholder="e.g. Pass interviews, build a portfolio project"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          disabled={loading}
        />
      </div>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-medium text-slate-800">Upload reference PDF (optional)</p>
            <p className="text-sm text-slate-500 mt-1">
              Enable RAG to ground your course in your own notes, syllabus, or textbook.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={useRag}
              onChange={(e) => setUseRag(e.target.checked)}
              className="sr-only peer"
              disabled={loading}
            />
            <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:bg-indigo-600 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
          </label>
        </div>

        {useRag && (
          <div className="mt-4">
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file);
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading || loading}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
            >
              {uploading
                ? "Processing PDF…"
                : uploadedFile
                  ? `Uploaded: ${uploadedFile}`
                  : "Choose PDF file"}
            </button>
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-2">
          {error}
        </p>
      )}

      {step && (
        <p className="text-sm text-indigo-600 flex items-center gap-2">
          <span className="inline-block h-4 w-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          {step}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className={cn(
          "w-full rounded-xl py-3.5 font-semibold text-white transition shadow-lg",
          loading
            ? "bg-indigo-400 cursor-not-allowed"
            : "bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-indigo-200"
        )}
      >
        {loading ? "Generating course…" : "Generate my course"}
      </button>
    </form>
  );
}
