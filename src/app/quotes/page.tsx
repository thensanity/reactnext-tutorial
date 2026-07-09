import type { Metadata } from "next";
import AddQuoteForm from "@/components/AddQuoteForm";
import ClientQuoteList from "@/components/ClientQuoteList";
import QuoteList from "@/components/QuoteList";
import { getSessionUser } from "@/lib/auth";
import { getQuotes } from "@/lib/quotes";

export const metadata: Metadata = {
  title: "Quotes | ReactNext Tutorial",
  description: "Server and client data fetching in Next.js",
};

export default async function QuotesPage() {
  const [quotes, user] = await Promise.all([getQuotes(), getSessionUser()]);

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col gap-12 px-6 py-12">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">Quotes</h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Phases 4–12 — fetch data, database, validation, Server Actions, and auth.
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Phase 12: Authentication</p>
        <p className="mt-1 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Register or sign in to add quotes. You can only delete quotes you own. Roadmap:{" "}
          <strong>/learn</strong>.
        </p>
      </div>

      <AddQuoteForm isLoggedIn={Boolean(user)} />

      <section className="space-y-4">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          All quotes — click to open
        </p>
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Seed quotes have no owner. Quotes you create after signing in show a delete button for you only.
        </p>
        <QuoteList quotes={quotes} currentUserId={user?.id ?? null} />
      </section>

      <section className="space-y-4">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Exercise 4: Server fetch
        </p>
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          The list above is rendered on the server via{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-900">getQuotes()</code> before
          the page reaches your browser.
        </p>
      </section>

      <ClientQuoteList />
    </main>
  );
}
