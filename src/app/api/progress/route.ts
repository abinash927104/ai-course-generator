import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateGuestUser } from "@/lib/guest-user";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    const userId = searchParams.get("userId");

    if (!courseId) {
      return NextResponse.json({ error: "courseId is required" }, { status: 400 });
    }

    const user = await getOrCreateGuestUser(userId);
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          orderBy: { position: "asc" },
          include: {
            lessons: { orderBy: { position: "asc" } },
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));

    const progress = await prisma.progress.findMany({
      where: {
        userId: user.id,
        lessonId: { in: lessonIds },
      },
    });

    const completed = progress.filter((p) => p.completed).length;
    const total = lessonIds.length;

    return NextResponse.json({
      userId: user.id,
      completed,
      total,
      percent: total === 0 ? 0 : Math.round((completed / total) * 100),
      lessons: Object.fromEntries(
        progress.map((p) => [p.lessonId, p])
      ),
    });
  } catch (error) {
    console.error("Progress GET error:", error);
    return NextResponse.json({ error: "Failed to load progress" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId, lessonId, completed, score } = await req.json();

    if (!lessonId) {
      return NextResponse.json({ error: "lessonId is required" }, { status: 400 });
    }

    const user = await getOrCreateGuestUser(userId);

    const record = await prisma.progress.upsert({
      where: {
        userId_lessonId: {
          userId: user.id,
          lessonId,
        },
      },
      create: {
        userId: user.id,
        lessonId,
        completed: Boolean(completed),
        score: score ?? null,
        startedAt: new Date(),
        completedAt: completed ? new Date() : null,
      },
      update: {
        completed: completed ?? undefined,
        score: score ?? undefined,
        completedAt: completed ? new Date() : undefined,
      },
    });

    return NextResponse.json({ progress: record, userId: user.id });
  } catch (error) {
    console.error("Progress POST error:", error);
    return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
  }
}
