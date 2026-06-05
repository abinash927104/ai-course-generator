import type { SkillLevel } from "@/lib/types";

const languageNames: Record<string, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  hi: "Hindi",
  zh: "Chinese",
  ja: "Japanese",
};

export function courseOutlinePrompt(params: {
  topic: string;
  skillLevel: SkillLevel;
  language: string;
  objectives?: string;
  ragContext?: string;
}) {
  const lang = languageNames[params.language] ?? params.language;

  return `Generate a complete structured course on "${params.topic}".

Audience: ${params.skillLevel} learners
Language: Write all titles and descriptions in ${lang}
${params.objectives ? `Learning objectives: ${params.objectives}` : ""}
${params.ragContext ? `\nUse the following reference material as primary source context. Align modules and lesson titles with this material:\n\n${params.ragContext}` : ""}

Requirements:
- Exactly 4 modules progressing from foundations to application
- Exactly 4 lessons per module (lesson titles only in lessons array)
- Practical, accurate, and pedagogically sound
- Return ONLY valid JSON, no markdown, no code fences

Schema:
{
  "title": string,
  "description": string,
  "modules": [
    {
      "title": string,
      "lessons": string[]
    }
  ]
}`;
}

export function lessonContentPrompt(params: {
  courseTitle: string;
  moduleTitle: string;
  lessonTitle: string;
  skillLevel: SkillLevel;
  language: string;
  ragContext?: string;
}) {
  const lang = languageNames[params.language] ?? params.language;

  return `Write a full lesson for the course "${params.courseTitle}".

Module: ${params.moduleTitle}
Lesson: ${params.lessonTitle}
Level: ${params.skillLevel}
Language: ${lang} (all content in this language)
${params.ragContext ? `\nReference material:\n${params.ragContext}` : ""}

Requirements:
- 3-5 sections with clear headings and rich educational content (markdown-friendly paragraphs, lists, examples)
- 3 quiz questions with 4 options each, one correct answer
- Return ONLY valid JSON, no markdown fences

Schema:
{
  "sections": [{ "heading": string, "content": string }],
  "quiz": [{
    "id": string,
    "question": string,
    "options": string[],
    "correctIndex": number,
    "explanation": string
  }],
  "summary": string
}`;
}

export function tutorSystemPrompt(params: {
  courseTitle: string;
  lessonTitle?: string;
  language: string;
  ragContext?: string;
}) {
  const lang = languageNames[params.language] ?? params.language;

  return `You are a supportive AI tutor for the course "${params.courseTitle}".
${params.lessonTitle ? `The student is studying: ${params.lessonTitle}.` : ""}
Respond in ${lang}. Be concise, encouraging, and accurate.
${params.ragContext ? `Use this reference when relevant:\n${params.ragContext}` : ""}`;
}
