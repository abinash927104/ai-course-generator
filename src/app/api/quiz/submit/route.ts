import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateGuestUser } from "@/lib/guest-user";

export async function POST(req: Request) {
  try {
    const { userId, lessonId, answers } = await req.json();

    if (!lessonId || !Array.isArray(answers)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const user = await getOrCreateGuestUser(userId);
    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });

    if (!lesson?.contentJson) {
      return NextResponse.json({ error: "Lesson quiz not found" }, { status: 404 });
    }

    const content = lesson.contentJson as {
      quiz?: { id: string; correctIndex: number }[];
    };

    const quiz = content.quiz ?? [];
    let correctCount = 0;

    for (const answer of answers) {
      const question = quiz.find((q) => q.id === answer.questionId);
      const correct = question ? answer.selectedIndex === question.correctIndex : false;
      if (correct) correctCount++;

      await prisma.questionAttempt.create({
        data: {
          userId: user.id,
          lessonId,
          questionId: answer.questionId,
          correct,
          answer: { selectedIndex: answer.selectedIndex },
        },
      });
    }

    const score =
      quiz.length === 0 ? 0 : Math.round((correctCount / quiz.length) * 100);
    const passed = score >= 70;

    await prisma.progress.upsert({
      where: {
        userId_lessonId: { userId: user.id, lessonId },
      },
      create: {
        userId: user.id,
        lessonId,
        completed: passed,
        score,
        attempts: 1,
        startedAt: new Date(),
        completedAt: passed ? new Date() : null,
      },
      update: {
        score,
        completed: passed ? true : undefined,
        completedAt: passed ? new Date() : undefined,
        attempts: { increment: 1 },
      },
    });

    return NextResponse.json({
      score,
      correctCount,
      total: quiz.length,
      passed,
      userId: user.id,
    });
  } catch (error) {
    console.error("Quiz submit error:", error);
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 });
  }
}
