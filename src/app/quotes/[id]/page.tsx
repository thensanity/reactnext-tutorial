import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getQuoteById } from "@/lib/quotes";

type QuotePageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: QuotePageProps): Promise<Metadata> {
  const { id } = await params;
  const quote = await getQuoteById(Number(id));

  if (!quote) {
    return { title: "Quote not found | ReactNext Tutorial" };
  }

  return {
    title: `${quote.author} | ReactNext Tutorial`,
    description: quote.text,
  };
}

export default async function QuotePage({ params }: QuotePageProps) {
  const { id } = await params;
  const quote = await getQuoteById(Number(id));

  if (!quote) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col justify-center gap-8 px-6 py-12">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
        Exercise 6: Dynamic route
      </p>

      <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-2xl leading-10 text-zinc-900 dark:text-zinc-50">
          &ldquo;{quote.text}&rdquo;
        </p>
        <p className="text-sm font-medium text-zinc-500">— {quote.author}</p>
      </div>

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        URL param:{" "}
        <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-900">id = {id}</code>
      </p>

      <Link
        href="/quotes"
        className="w-fit rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        ← Back to all quotes
      </Link>
    </main>
  );
}
