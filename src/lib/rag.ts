import { openai } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { cosineSimilarity } from "@/lib/utils";

const CHUNK_SIZE = 1200;
const CHUNK_OVERLAP = 200;
const TOP_K = 6;

export function chunkText(text: string): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + CHUNK_SIZE, text.length);
    const slice = text.slice(start, end).trim();
    if (slice.length > 0) chunks.push(slice);
    if (end >= text.length) break;
    start = end - CHUNK_OVERLAP;
  }

  return chunks;
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];

  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: texts,
  });

  return response.data.map((item) => item.embedding);
}

export async function indexDocument(
  documentId: string,
  rawText: string
): Promise<void> {
  const chunks = chunkText(rawText);
  const embeddings = await embedTexts(chunks);

  await prisma.documentChunk.deleteMany({ where: { documentId } });

  await prisma.documentChunk.createMany({
    data: chunks.map((content, index) => ({
      documentId,
      index,
      content,
      embedding: embeddings[index] ?? null,
    })),
  });
}

export async function retrieveRelevantChunks(
  documentId: string,
  query: string,
  limit = TOP_K
): Promise<string[]> {
  const chunks = await prisma.documentChunk.findMany({
    where: { documentId },
    orderBy: { index: "asc" },
  });

  if (chunks.length === 0) return [];

  const [queryEmbedding] = await embedTexts([query]);
  if (!queryEmbedding) return chunks.slice(0, limit).map((c) => c.content);

  const scored = chunks
    .map((chunk) => {
      const embedding = chunk.embedding as number[] | null;
      if (!embedding) return { content: chunk.content, score: 0 };
      return {
        content: chunk.content,
        score: cosineSimilarity(queryEmbedding, embedding),
      };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((s) => s.content);
}

export function formatRagContext(chunks: string[]): string {
  if (chunks.length === 0) return "";
  return chunks
    .map((chunk, i) => `[Source ${i + 1}]\n${chunk}`)
    .join("\n\n");
}
