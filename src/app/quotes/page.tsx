import type { Metadata } from "next";
import AddQuoteForm from "@/components/AddQuoteForm";
import ClientQuoteList from "@/components/ClientQuoteList";
import QuoteList from "@/components/QuoteList";
import { getQuotes } from "@/lib/quotes";

export const metadata: Metadata = {
  title: "Quotes | ReactNext Tutorial",
  description: "Server and client data fetching in Next.js",
};

export default async function QuotesPage() {
  const quotes = await getQuotes();

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col gap-12 px-6 py-12">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">Quotes</h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Exercises 4–7 — fetch data, dynamic routes, and form submissions.
        </p>
      </div>

      <AddQuoteForm />

      <section className="space-y-4">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          All quotes — click to open
        </p>
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Exercise 6: each quote opens its own page at{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-900">/quotes/[id]</code>.
          New quotes you add appear here too.
        </p>
        <QuoteList quotes={quotes} />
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
