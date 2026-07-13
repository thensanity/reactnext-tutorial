"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import EditQuoteForm from "@/components/EditQuoteForm";
import { api, type ApiQuote } from "@/lib/api";

export default function EditQuotePage() {
  const params = useParams<{ id: string }>();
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
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col gap-8 px-6 py-12">
      <div className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Phase 15 · Edit
        </p>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Edit quote</h1>
      </div>

      {loading && <p className="text-sm text-zinc-500">Loading quote...</p>}
      {error && !loading && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
      {quote && !loading && <EditQuoteForm quote={quote} />}

      <Link
        href="/quotes"
        className="w-fit text-sm font-medium text-zinc-600 underline dark:text-zinc-400"
      >
        ← Back to all quotes
      </Link>
    </main>
  );
}
