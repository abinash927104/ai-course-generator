import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateJson } from "@/lib/ai";
import { courseOutlinePrompt } from "@/lib/prompts";
import { formatRagContext, retrieveRelevantChunks } from "@/lib/rag";
import type { CourseOutline, GenerateCourseRequest, SkillLevel } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as GenerateCourseRequest;
    const topic = body.topic?.trim();

    if (!topic) {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    const skillLevel = (body.skillLevel ?? "beginner") as SkillLevel;
    const language = body.language ?? "en";
    const objectives = body.objectives?.trim();
    const useRag = Boolean(body.useRag && body.documentId);
    const normalizedTopic = topic.toLowerCase();

    let ragContext = "";
    if (useRag && body.documentId) {
      const chunks = await retrieveRelevantChunks(
        body.documentId,
        `${topic} ${objectives ?? ""} course outline`
      );
      ragContext = formatRagContext(chunks);
    }

    const existingCourse = await prisma.course.findFirst({
      where: {
        topic: normalizedTopic,
        skillLevel,
        language,
        useRag,
        documentId: body.documentId ?? null,
      },
      orderBy: { createdAt: "desc" },
    });

    if (existingCourse) {
      return NextResponse.json({
        courseId: existingCourse.id,
        cached: true,
      });
    }

    const outline = await generateJson<CourseOutline>(
      courseOutlinePrompt({
        topic,
        skillLevel,
        language,
        objectives,
        ragContext: ragContext || undefined,
      })
    );

    const savedCourse = await prisma.course.create({
      data: {
        topic: normalizedTopic,
        title: outline.title,
        description: outline.description,
        skillLevel,
        language,
        objectives: objectives ?? null,
        useRag,
        documentId: body.documentId ?? null,
      },
    });

    await prisma.$transaction(async (tx) => {
      for (let m = 0; m < outline.modules.length; m++) {
        const mod = outline.modules[m];
        const savedModule = await tx.module.create({
          data: {
            title: mod.title,
            position: m,
            courseId: savedCourse.id,
          },
        });

        for (let l = 0; l < mod.lessons.length; l++) {
          await tx.lesson.create({
            data: {
              title: mod.lessons[l],
              position: l,
              moduleId: savedModule.id,
              estimatedMinutes: 12,
              difficulty: skillLevel,
            },
          });
        }
      }
    });

    return NextResponse.json({
      courseId: savedCourse.id,
      cached: false,
    });
  } catch (error) {
    console.error("Generate Course Error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown error";
    const isApiKeyIssue =
      message.includes("ByteString") ||
      message.includes("401") ||
      message.includes("Incorrect API key");
    const isPoolTimeout =
      message.includes("connection pool") ||
      message.includes("P2024");

    return NextResponse.json(
      {
        error: isApiKeyIssue
          ? "OpenAI API key is invalid. Check OPENAI_API_KEY in .env uses plain ASCII quotes (no curly “ ” quotes)."
          : isPoolTimeout
            ? "Database connection limit reached. Use Neon pooled URL in DATABASE_URL (see README) and restart the dev server."
            : "Failed to generate course",
        detail:
          process.env.NODE_ENV === "development" ? message : undefined,
      },
      { status: 500 }
    );
  }
}
