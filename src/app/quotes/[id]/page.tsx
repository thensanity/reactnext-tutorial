"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { api, type ApiQuote } from "@/lib/api";

export default function QuoteDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const [quote, setQuote] = useState<ApiQuote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const id = Number(params.id);

    async function load() {
      if (!Number.isInteger(id)) {
        setError("Invalid quote id");
        setLoading(false);
        return;
      }

      try {
        const data = await api.getQuote(id);
        if (!cancelled) setQuote(data);
      } catch {
        if (!cancelled) setError("Quote not found (or FastAPI is not running).");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col justify-center gap-8 px-6 py-12">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
        Dynamic route + FastAPI
      </p>

      {loading && <p className="text-sm text-zinc-500">Loading quote...</p>}
      {error && !loading && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      {quote && !loading && (
        <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-2xl leading-10 text-zinc-900 dark:text-zinc-50">
            &ldquo;{quote.text}&rdquo;
          </p>
          <p className="text-sm font-medium text-zinc-500">— {quote.author}</p>
          {user != null && quote.userId === user.id && (
            <Link
              href={`/quotes/${quote.id}/edit`}
              className="inline-block text-sm font-medium text-zinc-700 underline dark:text-zinc-300"
            >
              Edit this quote
            </Link>
          )}
        </div>
      )}

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        URL param:{" "}
        <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-900">
          id = {params.id}
        </code>
      </p>

      <Link
        href="/quotes"
        className="w-fit rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
      >
        ← Back to all quotes
      </Link>
    </main>
  );
}
