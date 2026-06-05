"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ProgressBar } from "@/components/progress-bar";
import { getStoredUserId, setStoredUserId } from "@/hooks/use-guest-user";

type ProgressState = {
  percent: number;
  completed: number;
  total: number;
  lessonStatus: Record<string, { completed: boolean }>;
  loading: boolean;
};

const CourseProgressContext = createContext<ProgressState | null>(null);

export function CourseProgressProvider({
  courseId,
  children,
}: {
  courseId: string;
  children: ReactNode;
}) {
  const [state, setState] = useState<ProgressState>({
    percent: 0,
    completed: 0,
    total: 0,
    lessonStatus: {},
    loading: true,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const res = await fetch(
        `/api/progress?courseId=${courseId}&userId=${getStoredUserId() ?? ""}`
      );
      const data = await res.json();
      if (cancelled) return;

      if (res.ok) {
        if (data.userId) setStoredUserId(data.userId);
        setState({
          percent: data.percent,
          completed: data.completed,
          total: data.total,
          lessonStatus: Object.fromEntries(
            Object.entries(
              data.lessons as Record<string, { completed: boolean }>
            ).map(([id, p]) => [id, { completed: p.completed }])
          ),
          loading: false,
        });
      } else {
        setState((s) => ({ ...s, loading: false }));
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  return (
    <CourseProgressContext.Provider value={state}>
      {children}
    </CourseProgressContext.Provider>
  );
}

function useProgress() {
  const ctx = useContext(CourseProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used within CourseProgressProvider");
  }
  return ctx;
}

export function CourseProgressBar() {
  const { percent, completed, total, loading } = useProgress();

  if (loading || total === 0) return null;

  return (
    <div className="mt-6">
      <ProgressBar
        percent={percent}
        label={`${completed} of ${total} lessons completed`}
      />
    </div>
  );
}

export function useLessonCompletion(lessonId: string) {
  const { lessonStatus } = useProgress();
  return lessonStatus[lessonId]?.completed ?? false;
}
