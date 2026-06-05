import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractTextFromPdf } from "@/lib/pdf";
import { indexDocument } from "@/lib/rag";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "PDF file is required" }, { status: 400 });
    }

    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      return NextResponse.json(
        { error: "Only PDF files are supported" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const rawText = await extractTextFromPdf(buffer);

    if (!rawText || rawText.length < 50) {
      return NextResponse.json(
        { error: "Could not extract enough text from the PDF" },
        { status: 400 }
      );
    }

    const document = await prisma.sourceDocument.create({
      data: {
        filename: file.name,
        rawText,
      },
    });

    await indexDocument(document.id, rawText);

    return NextResponse.json({
      documentId: document.id,
      filename: document.filename,
      charCount: rawText.length,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to process PDF" }, { status: 500 });
  }
}
