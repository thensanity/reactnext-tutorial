import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Learn | ReactNext Tutorial",
  description: "Full-stack learning path: Next.js frontend + FastAPI backend",
};

const phases = [
  {
    phase: "1–8",
    title: "Frontend foundation",
    topics: ["useState & events", "Todo list", "Routing", "Client fetch patterns", "Dynamic routes"],
    status: "done" as const,
  },
  {
    phase: "9–13",
    title: "Earlier Next-only backend (historical)",
    topics: ["In-app APIs / Server Actions", "Zod validation", "Cookie-style auth patterns", "Vitest + CI"],
    status: "done" as const,
  },
  {
    phase: "14",
    title: "Python FastAPI backend",
    topics: [
      "Separate backend folder",
      "SQLAlchemy + SQLite",
      "JWT auth (register/login)",
      "Next.js fetch → FastAPI REST",
      "CORS between :3000 and :8000",
    ],
    status: "done" as const,
  },
  {
    phase: "15",
    title: "Edit quotes (FE + BE together)",
    topics: [
      "PATCH /api/quotes/{id} + ownership checks",
      "Edit page at /quotes/[id]/edit",
      "api.updateQuote in the Next.js client",
      "pytest smoke tests for create/update/delete",
    ],
    status: "done" as const,
  },
  {
    phase: "16",
    title: "Pagination (FE + BE together)",
    topics: [
      "GET /api/quotes?page=&limit= returns a page envelope",
      "SQLAlchemy offset/limit + total count",
      "Prev/Next controls on the Quotes page",
      "pytest for multi-page lists",
    ],
    status: "done" as const,
  },
  {
    phase: "17",
    title: "Search (FE + BE together)",
    topics: [
      "GET /api/quotes?q= filters text and author",
      "SQLAlchemy ilike + OR filter",
      "Search form on the Quotes page (works with pagination)",
      "pytest for text/author matches",
    ],
    status: "done" as const,
  },
  {
    phase: "18",
    title: "Consistent error envelopes",
    topics: [
      "Errors always return { error, fields?, code? }",
      "FastAPI exception handlers (HTTP + validation)",
      "api.ts ApiError parses the envelope",
      "pytest for 401 / 404 / 422 shapes",
    ],
    status: "done" as const,
  },
  {
    phase: "19",
    title: "Env-based config",
    topics: [
      "pydantic-settings: AUTH_SECRET, DATABASE_URL, CORS_ORIGINS",
      "backend/.env.example + root .env.example",
      "NEXT_PUBLIC_API_URL on the frontend",
      "Health returns database kind (no secrets)",
    ],
    status: "done" as const,
  },
  {
    phase: "20",
    title: "Alembic migrations + lifespan",
    topics: [
      "Alembic tracks schema changes as versioned scripts",
      "alembic upgrade head / revision --autogenerate",
      "FastAPI lifespan replaces deprecated on_event",
      "FE stays the same — DB shape is a backend concern",
    ],
    status: "done" as const,
  },
  {
    phase: "21",
    title: "My quotes filter (FE + BE)",
    topics: [
      "GET /api/quotes?mine=true requires JWT",
      "Filters by quote.user_id == current user",
      "Quotes page toggle: All vs My quotes",
      "Works with search + pagination",
    ],
    status: "done" as const,
  },
  {
    phase: "22",
    title: "Polish: sort",
    topics: [
      "GET /api/quotes?sort=id_asc|newest|author_asc|...",
      "Server-side ORDER BY (not client sort)",
      "Sort select on the Quotes page",
      "Works with search, mine, and pagination",
    ],
    status: "done" as const,
  },
  {
    phase: "23",
    title: "Polish: soft delete",
    topics: [
      "quotes.deleted_at column + Alembic migration",
      "DELETE sets deleted_at instead of removing the row",
      "List/get hide soft-deleted quotes (404)",
      "FE Remove button — same API, safer data",
    ],
    status: "done" as const,
  },
  {
    phase: "24",
    title: "Polish: loading & empty states",
    topics: [
      "Skeleton on first load vs keep-list refresh",
      "Contextual empty states (search / mine / offline)",
      "Error panel with Retry",
      "aria-busy + aria-live for accessibility",
    ],
    status: "done" as const,
  },
  {
    phase: "25",
    title: "Ops: logging + rate limits",
    topics: [
      "Request logging middleware (method, path, status, ms)",
      "In-memory rate limit per IP (429 RATE_LIMITED)",
      "RATE_LIMIT_PER_MINUTE / RATE_LIMIT_ENABLED env",
      "Health endpoint exempt from rate limit",
    ],
    status: "done" as const,
  },
  {
    phase: "26",
    title: "Ops: Docker Compose",
    topics: [
      "Dockerfile for FastAPI + Next.js standalone",
      "docker compose up --build (web + api)",
      "Browser uses localhost:8000 (not Docker DNS)",
      "SQLite volume + alembic on container start",
    ],
    status: "done" as const,
  },
  {
    phase: "27",
    title: "Prod: refresh tokens",
    topics: [
      "Short-lived access JWT + longer refresh JWT",
      "POST /api/auth/refresh rotates both tokens",
      "AuthProvider restores session via refresh on 401",
      "Refresh tokens rejected as Bearer for /me",
    ],
    status: "done" as const,
  },
  {
    phase: "28",
    title: "Prod: Postgres + deploy",
    topics: [
      "DATABASE_URL → Postgres (psycopg3)",
      "docker compose --profile postgres",
      "Deploy guide: Render / Railway / Fly (DEPLOY.md)",
      "CORS_ORIGINS + NEXT_PUBLIC_API_URL for real hosts",
    ],
    status: "done" as const,
  },
  {
    phase: "29",
    title: "Quality: Vitest API mocks + Playwright",
    topics: [
      "api.test.ts mocks fetch (quotes, auth, errors)",
      "Playwright smoke: home / learn / quotes+API",
      "CI runs vitest, pytest, and e2e",
      "npm test · npm run test:e2e",
    ],
    status: "done" as const,
    href: "/quotes",
  },
  {
    phase: "30",
    title: "AuthZ hardening (roles + can_edit)",
    topics: [
      "users.role (user|admin) via ADMIN_EMAILS",
      "Server computes can_edit (owner or admin)",
      "FE trusts can_edit for Edit/Remove UI — BE still enforces 403",
      "IDOR tests + admin moderation path",
    ],
    status: "done" as const,
    href: "/quotes",
  },
  {
    phase: "31",
    title: "Optimistic concurrency on PATCH",
    topics: [
      "quotes.version increments on each successful update",
      "Client sends expected version; stale writes → 409 VERSION_CONFLICT",
      "Edit form explains reload-on-conflict UX",
      "pytest for conflict + version bump",
    ],
    status: "done" as const,
    href: "/quotes",
  },
  {
    phase: "32",
    title: "Threat model one-pager",
    topics: [
      "Document assets, threats, and mitigations",
      "Token storage tradeoffs (localStorage vs httpOnly)",
      "AuthZ / IDOR / rate limits called out explicitly",
      "See THREAT_MODEL.md",
    ],
    status: "current" as const,
    href: "/learn",
  },
];

const runCommands = [
  { label: "Frontend", command: "npm run dev" },
  { label: "Backend (venv first)", command: "cd backend && py -m venv .venv && .\\.venv\\Scripts\\Activate.ps1 && pip install -r requirements.txt" },
  { label: "Migrate DB", command: "cd backend && alembic upgrade head" },
  { label: "Backend server", command: "cd backend && uvicorn app.main:app --reload --port 8000" },
  { label: "Docker SQLite", command: "docker compose up --build" },
  { label: "FE unit tests", command: "npm test" },
  { label: "E2E smoke", command: "npm run test:e2e" },
  { label: "Backend tests", command: "cd backend && pytest" },
  { label: "API docs", command: "http://localhost:8000/docs" },
];

export default function LearnPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col gap-10 px-6 py-12">
      <div className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Full-stack FE + BE
        </p>
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
          Next.js + FastAPI learning path
        </h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Frontend is React/Next.js. Backend is Python FastAPI. They talk over HTTP JSON —
          the classic full-stack split used in many jobs.
        </p>
      </div>

      <section className="space-y-4 rounded-2xl border border-zinc-900 bg-zinc-50 p-6 dark:border-zinc-100 dark:bg-zinc-900">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Phase 32 — threat model · current
        </p>
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          How the pieces connect
        </h2>
        <pre className="overflow-x-auto rounded-xl bg-zinc-950 p-4 text-xs leading-6 text-zinc-100">
{`AuthZ: owner or ADMIN_EMAILS → can_edit / mutate
PATCH: send version; mismatch → 409 VERSION_CONFLICT
Read: THREAT_MODEL.md for interview-ready tradeoffs

npm test · cd backend && pytest · npm run test:e2e`}
        </pre>
        <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
          {runCommands.map((item) => (
            <li key={item.command}>
              <span className="font-medium">{item.label}:</span>{" "}
              <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs dark:bg-zinc-950">
                {item.command}
              </code>
            </li>
          ))}
        </ul>
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Read backend code in <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-950">backend/app/</code>{" "}
          and frontend API client in{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-950">src/lib/api.ts</code>.
        </p>
        <Link href="/quotes" className="inline-block text-sm font-medium underline">
          Open Quotes →
        </Link>
      </section>

      <div className="space-y-4">
        {phases.map((item) => (
          <article
            key={item.phase}
            className={`rounded-2xl border p-6 ${
              item.status === "current"
                ? "border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-900"
                : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Phase {item.phase}: {item.title}
              </h2>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide ${
                  item.status === "done"
                    ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                    : "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                }`}
              >
                {item.status}
              </span>
            </div>
            <ul className="space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
              {item.topics.map((topic) => (
                <li key={topic}>• {topic}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </main>
  );
}
