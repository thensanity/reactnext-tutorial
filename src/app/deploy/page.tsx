import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Deploy | ReactNext Tutorial",
  description: "Local full-stack setup: Next.js + FastAPI",
};

const steps = [
  {
    title: "1. Start FastAPI (Python)",
    commands: [
      "cd backend",
      "py -m venv .venv",
      ".\\.venv\\Scripts\\Activate.ps1",
      "pip install -r requirements.txt",
      "uvicorn app.main:app --reload --port 8000",
    ],
    note: "Open http://localhost:8000/docs to explore the API.",
  },
  {
    title: "2. Start Next.js (frontend)",
    commands: ["npm run dev"],
    note: "Frontend calls NEXT_PUBLIC_API_URL (default http://localhost:8000).",
  },
  {
    title: "3. Learn the split",
    commands: [],
    note: "UI/routing lives in src/. Auth + quotes + DB live in backend/app/. This is how many production apps are structured.",
  },
];

export default function DeployPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col gap-10 px-6 py-12">
      <div className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Local full-stack
        </p>
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
          Run frontend + backend
        </h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          For this tutorial phase, we run both locally so you can learn each side clearly.
        </p>
      </div>

      <div className="space-y-8">
        {steps.map((step) => (
          <section key={step.title} className="space-y-3">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{step.title}</h2>
            {step.commands.length > 0 && (
              <pre className="overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-950 p-4 text-sm text-zinc-100 dark:border-zinc-800">
                {step.commands.join("\n")}
              </pre>
            )}
            <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">{step.note}</p>
          </section>
        ))}
      </div>

      <Link
        href="/learn"
        className="w-fit rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        Open learning roadmap →
      </Link>
    </main>
  );
}
