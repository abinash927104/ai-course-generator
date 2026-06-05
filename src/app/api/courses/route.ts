import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        modules: {
          include: {
            lessons: {
              select: { id: true },
            },
          },
        },
        document: {
          select: { filename: true },
        },
      },
    });

    return NextResponse.json({
      courses: courses.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        topic: c.topic,
        skillLevel: c.skillLevel,
        language: c.language,
        useRag: c.useRag,
        sourceFile: c.document?.filename ?? null,
        lessonCount: c.modules.reduce((n, m) => n + m.lessons.length, 0),
        moduleCount: c.modules.length,
        createdAt: c.createdAt,
      })),
    });
  } catch (error) {
    console.error("Courses list error:", error);
    return NextResponse.json({ error: "Failed to load courses" }, { status: 500 });
  }
}
