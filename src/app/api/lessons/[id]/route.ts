import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: {
        module: {
          include: {
            course: {
              include: { document: true },
            },
            lessons: { orderBy: { position: "asc" } },
          },
        },
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const course = lesson.module.course;
    const lessons = lesson.module.lessons;
    const currentIndex = lessons.findIndex((l) => l.id === lesson.id);
    const nextLesson = lessons[currentIndex + 1] ?? null;
    const prevLesson = lessons[currentIndex - 1] ?? null;

    return NextResponse.json({
      lesson: {
        id: lesson.id,
        title: lesson.title,
        contentJson: lesson.contentJson,
        estimatedMinutes: lesson.estimatedMinutes,
        difficulty: lesson.difficulty,
      },
      course: {
        id: course.id,
        title: course.title,
        language: course.language,
        skillLevel: course.skillLevel,
        documentId: course.documentId,
      },
      module: {
        id: lesson.module.id,
        title: lesson.module.title,
      },
      navigation: {
        prevLessonId: prevLesson?.id ?? null,
        nextLessonId: nextLesson?.id ?? null,
      },
    });
  } catch (error) {
    console.error("Lesson fetch error:", error);
    return NextResponse.json({ error: "Failed to load lesson" }, { status: 500 });
  }
}
