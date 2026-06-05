export type SkillLevel = "beginner" | "intermediate" | "advanced";

export type GenerateCourseRequest = {
  topic: string;
  skillLevel?: SkillLevel;
  language?: string;
  objectives?: string;
  documentId?: string;
  useRag?: boolean;
};

export type CourseOutline = {
  title: string;
  description: string;
  modules: {
    title: string;
    lessons: string[];
  }[];
};

export type LessonSection = {
  heading: string;
  content: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type LessonContent = {
  sections: LessonSection[];
  quiz: QuizQuestion[];
  summary?: string;
};

export const SKILL_LEVELS: { value: SkillLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export const LANGUAGES: { value: string; label: string }[] = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "hi", label: "Hindi" },
  { value: "zh", label: "Chinese" },
  { value: "ja", label: "Japanese" },
];
