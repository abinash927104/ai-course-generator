import { openai } from "@/lib/openai";
import { parseJsonFromModel } from "@/lib/utils";

export async function generateJson<T>(prompt: string): Promise<T> {
  const response = await openai.responses.create({
    model: "gpt-4.1-mini",
    input: prompt,
  });

  return parseJsonFromModel<T>(response.output_text);
}

export async function generateText(
  system: string,
  messages: { role: "user" | "assistant"; content: string }[]
): Promise<string> {
  const response = await openai.responses.create({
    model: "gpt-4.1-mini",
    instructions: system,
    input: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });

  return response.output_text;
}
