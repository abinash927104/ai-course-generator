"use client";

import { useState } from "react";
import { getStoredUserId, setStoredUserId } from "@/hooks/use-guest-user";
import { cn } from "@/lib/utils";

type Message = { role: "user" | "assistant"; content: string };

export function TutorChat({
  courseId,
  lessonId,
}: {
  courseId: string;
  lessonId?: string;
}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your AI tutor. Ask me to explain concepts, give examples, or quiz you on this lesson.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }]);
    setLoading(true);

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          courseId,
          lessonId,
          userId: getStoredUserId(),
          sessionId,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (data.userId) setStoredUserId(data.userId);
      if (data.sessionId) setSessionId(data.sessionId);

      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: "Sorry, I couldn't respond right now. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full min-h-105 rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 border-b bg-linear-to-r from-indigo-50 to-violet-50">
        <h3 className="font-semibold text-slate-800">AI Tutor</h3>
        <p className="text-xs text-slate-500">Interactive learning support</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              "max-w-[90%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
              msg.role === "user"
                ? "ml-auto bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-800"
            )}
          >
            {msg.content}
          </div>
        ))}
        {loading && (
          <div className="text-sm text-slate-400 animate-pulse">Thinking…</div>
        )}
      </div>

      <div className="p-3 border-t flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask a question…"
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          disabled={loading}
        />
        <button
          type="button"
          onClick={send}
          disabled={loading || !input.trim()}
          className="rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}
