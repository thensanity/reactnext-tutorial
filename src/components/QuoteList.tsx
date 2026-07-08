import Link from "next/link";
import type { Quote } from "@/lib/quotes";

type QuoteListProps = {
  quotes: Quote[];
  linkToDetail?: boolean;
};

export default function QuoteList({ quotes, linkToDetail = true }: QuoteListProps) {
  return (
    <ul className="space-y-4">
      {quotes.map((quote) => (
        <li
          key={quote.id}
          className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          {linkToDetail ? (
            <Link
              href={`/quotes/${quote.id}`}
              className="group block cursor-pointer rounded-lg transition hover:bg-zinc-50 dark:hover:bg-zinc-950"
            >
              <p className="text-lg leading-8 text-zinc-900 dark:text-zinc-50">
                &ldquo;{quote.text}&rdquo;
              </p>
              <p className="mt-3 text-sm font-medium text-zinc-500">— {quote.author}</p>
              <p className="mt-3 text-xs font-medium text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300">
                View quote →
              </p>
            </Link>
          ) : (
            <>
              <p className="text-lg leading-8 text-zinc-900 dark:text-zinc-50">
                &ldquo;{quote.text}&rdquo;
              </p>
              <p className="mt-3 text-sm font-medium text-zinc-500">— {quote.author}</p>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
