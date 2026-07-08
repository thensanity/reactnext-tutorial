import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Deploy | ReactNext Tutorial",
  description: "Build and deploy your Next.js app to production",
};

const steps = [
  {
    title: "1. Test a production build locally",
    commands: ["npm run build", "npm run start"],
    note: "Opens on http://localhost:3000 — this is how your app runs in production.",
  },
  {
    title: "2. Push code to GitHub",
    commands: ["git add .", 'git commit -m "Ready to deploy"', "git push"],
    note: "Vercel deploys from a Git repository. Create a repo on GitHub if you have not yet.",
  },
  {
    title: "3. Deploy on Vercel",
    commands: [],
    note: "Go to vercel.com → New Project → Import your GitHub repo → Deploy. Vercel auto-detects Next.js.",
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
          Your project already builds successfully. These are the steps to go live.
        </p>
      </div>

      <div className="rounded-2xl border border-green-200 bg-green-50 px-6 py-4 dark:border-green-900 dark:bg-green-950">
        <p className="text-sm font-medium text-green-800 dark:text-green-300">
          Build status: passing
        </p>
        <p className="mt-1 text-sm text-green-700 dark:text-green-400">
          <code className="rounded bg-green-100 px-1.5 py-0.5 dark:bg-green-900">npm run build</code>{" "}
          completed with no errors.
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
          <li>Server + client data fetching (Quotes)</li>
          <li>Dynamic routes (/quotes/[id])</li>
          <li>API routes (GET + POST /api/quotes)</li>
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
