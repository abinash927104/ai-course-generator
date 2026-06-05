# TextToCourse — Implementation Plan

## Vision (from product overview)

AI platform that turns any topic into a structured, personalized course with lessons, quizzes, progress tracking, and an AI tutor. Optional PDF upload grounds generation in user material via RAG.

## Architecture

```
User → Next.js App Router
         ├── Home (topic + preferences + PDF upload)
         ├── Course outline page (modules / lessons + progress)
         ├── Lesson page (content + quiz + tutor)
         └── APIs
              ├── /api/upload          → PDF text + chunk embeddings
              ├── /api/generate-course → OpenAI outline → Prisma
              ├── /api/lessons/[id]/content → lazy lesson body + quiz
              ├── /api/tutor           → chat with RAG context
              ├── /api/progress        → guest progress tracking
              └── /api/quiz/submit     → scoring + completion
```

## Data model (PostgreSQL + Prisma)

| Model | Purpose |
|-------|---------|
| Course | Topic, preferences, optional document link |
| SourceDocument | Uploaded PDF raw text |
| DocumentChunk | RAG chunks + embedding JSON |
| Module / Lesson | Structure; lesson `contentJson` holds sections + quiz |
| User | Guest learners (localStorage id) |
| Progress | Per-lesson completion |
| ChatSession / ChatMessage | AI tutor history |

## Feature checklist

- [x] Topic-to-course generation (skill level, language, goals)
- [x] AI lesson content (on-demand per lesson)
- [x] Interactive quizzes + pass threshold (70%)
- [x] Progress tracking (guest user)
- [x] Saved courses list
- [x] AI tutor chat (course/lesson scoped, RAG-aware)
- [x] PDF upload + RAG for course & lesson generation
- [x] Print / export lesson as PDF (browser print)
- [x] Multilingual course output (language selector)
- [ ] Full auth (email/OAuth) — deferred
- [ ] Server-side PDF export — using print for now
- [ ] Deployment — intentionally omitted

## Local setup

1. Copy `.env.example` → `.env` and set `DATABASE_URL`, `OPENAI_API_KEY`
2. `npm install`
3. `npx prisma migrate deploy` (or `migrate dev`)
4. `npx prisma generate`
5. `npm run dev`

## Suggested next steps

- Add real authentication (Clerk / NextAuth)
- pgvector for large document libraries
- Streaming responses for tutor and lesson generation
- Course-wide PDF export via a library such as `@react-pdf/renderer`
