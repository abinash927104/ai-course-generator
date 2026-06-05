import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateJson } from "@/lib/ai";
import { lessonContentPrompt } from "@/lib/prompts";
import { formatRagContext, retrieveRelevantChunks } from "@/lib/rag";
import type { LessonContent, SkillLevel } from "@/lib/types";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: {
        module: {
          include: { course: true },
        },
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    if (lesson.contentJson) {
      return NextResponse.json({
        content: lesson.contentJson,
        cached: true,
      });
    }

    const course = lesson.module.course;
    let ragContext = "";

    if (course.useRag && course.documentId) {
      const chunks = await retrieveRelevantChunks(
        course.documentId,
        `${lesson.title} ${course.title}`
      );
      ragContext = formatRagContext(chunks);
    }

    const content = await generateJson<LessonContent>(
      lessonContentPrompt({
        courseTitle: course.title,
        moduleTitle: lesson.module.title,
        lessonTitle: lesson.title,
        skillLevel: course.skillLevel as SkillLevel,
        language: course.language,
        ragContext: ragContext || undefined,
      })
    );

    content.quiz = content.quiz.map((q, i) => ({
      ...q,
      id: q.id || `q-${i + 1}`,
    }));

    await prisma.lesson.update({
      where: { id },
      data: { contentJson: content },
    });

    return NextResponse.json({ content, cached: false });
  } catch (error) {
    console.error("Lesson content error:", error);
    return NextResponse.json(
      { error: "Failed to generate lesson content" },
      { status: 500 }
    );
  }
}
