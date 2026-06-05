# TextToCourse

AI-powered learning platform that turns any topic into a structured course — with lessons, quizzes, progress tracking, an AI tutor, and optional PDF-based RAG.

## Features

- **Course generation** from a topic with skill level, language, and learning goals
- **PDF upload + RAG** to ground courses in your own material
- **Lesson content & quizzes** generated on demand
- **Progress tracking** for guest learners
- **AI tutor** chat per course/lesson
- **Print / PDF export** via browser print on lesson pages

## Prerequisites

- Node.js 20+
- PostgreSQL database
- OpenAI API key

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

```bash
cp .env.example .env
```

Set `DATABASE_URL` and `OPENAI_API_KEY` in `.env`.

**Neon users:** In the Neon dashboard, copy the **Pooled** connection string (host contains `-pooler`). Append `&connection_limit=5&pool_timeout=20` if not present. This avoids `P2024` connection pool timeouts in dev.

3. Apply database migrations:

```bash
npx prisma migrate deploy
npx prisma generate
```

4. Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

- `src/app/` — pages and API routes
- `src/components/` — UI (course form, lesson viewer, tutor, quiz)
- `src/lib/` — OpenAI, RAG, PDF parsing, Prisma helpers
- `prisma/schema.prisma` — PostgreSQL schema

See [PLAN.md](./PLAN.md) for the full implementation plan.
