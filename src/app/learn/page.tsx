import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Learn | ReactNext Tutorial",
  description: "Mid-level Next.js full-stack learning roadmap",
};

const phases = [
  {
    phase: "1–8",
    title: "Foundation (done)",
    topics: ["useState & events", "Todo list", "Routing & layouts", "Server/client fetch", "Dynamic routes", "POST API", "Deploy"],
    status: "done" as const,
  },
  {
    phase: "9",
    title: "Database with Prisma",
    topics: ["SQLite locally", "Schema & migrations", "CRUD with Prisma", "Data survives restarts"],
    status: "done" as const,
    href: "/quotes",
  },
  {
    phase: "10",
    title: "Validation with Zod",
    topics: ["Shared client/server schemas", "Better error messages", "Type-safe API inputs"],
    status: "done" as const,
    href: "/quotes",
  },
  {
    phase: "11",
    title: "Server Actions",
    topics: ["Replace POST fetch with forms", "revalidatePath / router.refresh", "Progressive enhancement"],
    status: "done" as const,
    href: "/quotes",
  },
  {
    phase: "12",
    title: "Authentication",
    topics: ["Sign in flow", "Protected routes", "Middleware", "Only owners can delete"],
    status: "done" as const,
    href: "/login",
  },
  {
    phase: "13",
    title: "Testing & CI",
    topics: [
      "Vitest + React Testing Library",
      "Unit tests for Counter, TodoList, Zod",
      "GitHub Actions: lint → test → build",
    ],
    status: "current" as const,
  },
];

const interviewTopics = [
  "Explain Server vs Client Components using your quotes page",
  "Design schema: users own many quotes",
  "Where do you validate — client, server, or both?",
  "How would you protect POST /api/quotes?",
  "Quote list is slow — how do you debug?",
  "Server Action vs REST API — when to use which?",
  "What do you test in a React component, and what do you leave to E2E?",
];

const phase13Commands = [
  { label: "Run all tests once", command: "npm test" },
  { label: "Watch mode while coding", command: "npm run test:watch" },
  { label: "CI runs on push/PR", command: ".github/workflows/ci.yml" },
];

export default function LearnPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col gap-10 px-6 py-12">
      <div className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Mid-level prep
        </p>
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
          Full-stack learning path
        </h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          You finished the basics. Phases 9–13 upgrade this project toward mid-level interview
          expectations — one feature at a time.
        </p>
      </div>

      <section className="space-y-4 rounded-2xl border border-zinc-900 bg-zinc-50 p-6 dark:border-zinc-100 dark:bg-zinc-900">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Phase 13 — current
        </p>
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          Testing & CI
        </h2>
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Tests live next to the code they cover. CI runs lint, tests, and build on every push so
          broken code never ships unnoticed.
        </p>
        <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
          {phase13Commands.map((item) => (
            <li key={item.command}>
              <span className="font-medium">{item.label}:</span>{" "}
              <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-950">
                {item.command}
              </code>
            </li>
          ))}
        </ul>
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Read:{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-950">
            Counter.test.tsx
          </code>
          ,{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-950">
            TodoList.test.tsx
          </code>
          ,{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-950">
            quote.test.ts
          </code>
        </p>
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
                    : item.status === "current"
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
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
            {"href" in item && item.href && (
              <Link
                href={item.href}
                className="mt-4 inline-block text-sm font-medium text-zinc-900 underline dark:text-zinc-100"
              >
                Go to Phase {item.phase} →
              </Link>
            )}
          </article>
        ))}
      </div>

      <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Practice explaining these aloud
        </h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          {interviewTopics.map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ol>
      </section>
    </main>
  );
}
