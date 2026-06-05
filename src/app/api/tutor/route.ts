import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateText } from "@/lib/ai";
import { getOrCreateGuestUser } from "@/lib/guest-user";
import { tutorSystemPrompt } from "@/lib/prompts";
import { formatRagContext, retrieveRelevantChunks } from "@/lib/rag";

export async function POST(req: Request) {
  try {
    const { message, courseId, lessonId, userId, sessionId } = await req.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    if (!courseId) {
      return NextResponse.json({ error: "courseId is required" }, { status: 400 });
    }

    const user = await getOrCreateGuestUser(userId);
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { document: true },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    let lessonTitle: string | undefined;
    if (lessonId) {
      const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
      lessonTitle = lesson?.title;
    }

    let ragContext = "";
    if (course.useRag && course.documentId) {
      const chunks = await retrieveRelevantChunks(course.documentId, message);
      ragContext = formatRagContext(chunks);
    }

    let session = sessionId
      ? await prisma.chatSession.findUnique({
          where: { id: sessionId },
          include: {
            messages: { orderBy: { createdAt: "asc" }, take: 20 },
          },
        })
      : null;

    if (!session) {
      session = await prisma.chatSession.create({
        data: {
          userId: user.id,
          courseId,
          lessonId: lessonId ?? null,
        },
        include: { messages: true },
      });
    }

    const history = session.messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    const reply = await generateText(
      tutorSystemPrompt({
        courseTitle: course.title,
        lessonTitle,
        language: course.language,
        ragContext: ragContext || undefined,
      }),
      [...history, { role: "user" as const, content: message }]
    );

    await prisma.chatMessage.createMany({
      data: [
        { sessionId: session.id, role: "user", content: message },
        { sessionId: session.id, role: "assistant", content: reply },
      ],
    });

    return NextResponse.json({
      reply,
      sessionId: session.id,
      userId: user.id,
    });
  } catch (error) {
    console.error("Tutor error:", error);
    return NextResponse.json({ error: "Tutor unavailable" }, { status: 500 });
  }
}
