"use client";

import { useCallback, useEffect, useState } from "react";
import type { Quote } from "@/lib/quotes";
import QuoteList from "@/components/QuoteList";

async function fetchQuotes(): Promise<Quote[]> {
  const response = await fetch("/api/quotes");

  if (!response.ok) {
    throw new Error("Request failed");
  }

  return response.json();
}

export default function ClientQuoteList() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadQuotes = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchQuotes();
      setQuotes(data);
    } catch {
      setError("Could not load quotes. Try again.");
      setQuotes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialQuotes() {
      try {
        const data = await fetchQuotes();

        if (!cancelled) {
          setQuotes(data);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load quotes. Try again.");
          setQuotes([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitialQuotes();

    function handleQuotesUpdated() {
      void loadInitialQuotes();
    }

    window.addEventListener("quotes-updated", handleQuotesUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener("quotes-updated", handleQuotesUpdated);
    };
  }, []);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Exercise 5: Client fetch
        </p>
        <button
          type="button"
          onClick={loadQuotes}
          disabled={loading}
          className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {loading && (
        <p className="rounded-2xl border border-dashed border-zinc-300 px-6 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
          Loading quotes from <code>/api/quotes</code>...
        </p>
      )}

      {error && !loading && (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}

      {!loading && !error && quotes.length > 0 && <QuoteList quotes={quotes} />}
    </section>
  );
}
