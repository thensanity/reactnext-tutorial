"use client";

import Link from "next/link";
import { useState } from "react";
import type { ApiQuote } from "@/lib/api";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

type QuoteListProps = {
  quotes: ApiQuote[];
  linkToDetail?: boolean;
  onChanged?: () => void;
};

export default function QuoteList({
  quotes,
  linkToDetail = true,
  onChanged,
}: QuoteListProps) {
  const { user, token } = useAuth();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete(id: number) {
    if (!token) return;
    setDeletingId(id);
    setError(null);

    try {
      await api.deleteQuote(id, token);
      onChanged?.();
      window.dispatchEvent(new Event("quotes-updated"));
    } catch {
      setError("Could not delete quote.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <ul className="space-y-4">
        {quotes.map((quote) => {
          const isOwner =
            user != null && quote.userId != null && quote.userId === user.id;

          return (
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

              {isOwner && (
                <div className="mt-4 flex flex-wrap gap-4">
                  <Link
                    href={`/quotes/${quote.id}/edit`}
                    className="text-sm font-medium text-zinc-700 transition hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    disabled={deletingId === quote.id}
                    onClick={() => handleDelete(quote.id)}
                    className="text-sm font-medium text-red-600 transition hover:text-red-500 disabled:opacity-50"
                  >
                    {deletingId === quote.id ? "Removing..." : "Remove"}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
