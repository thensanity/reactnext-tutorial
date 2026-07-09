import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Deploy | ReactNext Tutorial",
  description: "Build and deploy your Next.js app to production",
};

const steps = [
  {
    title: "1. Create a Neon Postgres database",
    commands: [],
    note: "SQLite does not work on Vercel. Create a free database at neon.tech → copy the pooled connection string.",
  },
  {
    title: "2. Add env vars in Vercel",
    commands: [
      "DATABASE_URL=postgresql://...@...-pooler...neon.tech/neondb?sslmode=require",
      "AUTH_SECRET=a-long-random-secret",
    ],
    note: "Vercel project → Settings → Environment Variables → add both for Production (and Preview). Then Redeploy.",
  },
  {
    title: "3. Push schema on deploy",
    commands: ["npm run build"],
    note: "Build runs prisma db push, so tables are created automatically when DATABASE_URL is set.",
  },
  {
    title: "4. Optional: seed production",
    commands: ["npx prisma db seed"],
    note: "Run locally with your Neon DATABASE_URL in .env if you want starter quotes in production.",
  },
];

export default function DeployPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col gap-10 px-6 py-12">
      <div className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Exercise 8: Deploy
        </p>
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">Ship it to production</h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Vercel hosts your Next.js app. A hosted Postgres database (Neon) stores your data.
        </p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-6 py-4 dark:border-amber-900 dark:bg-amber-950">
        <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
          Why not SQLite on Vercel?
        </p>
        <p className="mt-1 text-sm text-amber-800 dark:text-amber-300">
          Serverless functions have an ephemeral filesystem. A local{" "}
          <code className="rounded bg-amber-100 px-1.5 py-0.5 dark:bg-amber-900">.db</code> file
          disappears between requests. Use Neon, Supabase, or Vercel Postgres instead.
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

      <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">What you built</h2>
        <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
          <li>React components with state (Counter, TodoList)</li>
          <li>Multi-page routing (About, Contact, 404)</li>
          <li>Prisma + Postgres (Neon on Vercel)</li>
          <li>Auth, Server Actions, Zod validation</li>
          <li>Tests + GitHub Actions CI</li>
        </ul>
      </section>

      <Link
        href="/"
        className="w-fit rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        ← Back to home
      </Link>
    </main>
  );
}
