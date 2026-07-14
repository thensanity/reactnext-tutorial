"use client";

import Link from "next/link";
import { FormEvent, useEffect, useEffectEvent, useRef, useState } from "react";
import AddQuoteForm from "@/components/AddQuoteForm";
import QuoteList from "@/components/QuoteList";
import QuoteListSkeleton from "@/components/QuoteListSkeleton";
import QuotesEmptyState, { QuotesEmptyActions } from "@/components/QuotesEmptyState";
import { useAuth } from "@/components/AuthProvider";
import {
  api,
  QUOTE_SORT_OPTIONS,
  type ApiQuote,
  type QuoteSort,
} from "@/lib/api";

const PAGE_SIZE = 5;
const DEFAULT_SORT: QuoteSort = "id_asc";

type QuotesLoad = {
  quotes: ApiQuote[];
  page: number;
  pages: number;
  total: number;
  backendOk: boolean;
};

async function fetchQuotesData(
  page: number,
  q: string,
  mine: boolean,
  sort: QuoteSort,
  token: string | null,
): Promise<QuotesLoad> {
  const [quotesPage, health] = await Promise.all([
    api.listQuotes({ page, limit: PAGE_SIZE, q, mine, sort }, token),
    api.health().then(() => true).catch(() => false),
  ]);

  return {
    quotes: quotesPage.items,
    page: quotesPage.page,
    pages: quotesPage.pages,
    total: quotesPage.total,
    backendOk: health,
  };
}

export default function QuotesPageClient() {
  const { user, token } = useAuth();
  const [quotes, setQuotes] = useState<ApiQuote[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [q, setQ] = useState("");
  const [mine, setMine] = useState(false);
  const [sort, setSort] = useState<QuoteSort>(DEFAULT_SORT);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backendOk, setBackendOk] = useState(false);
  const hasLoadedOnce = useRef(false);

  async function loadPage(
    nextPage: number,
    search = q,
    onlyMine = mine,
    nextSort = sort,
  ) {
    if (onlyMine && !token) {
      setError("Sign in to view your quotes.");
      setQuotes([]);
      setPages(0);
      setTotal(0);
      setInitialLoading(false);
      setRefreshing(false);
      return;
    }

    if (hasLoadedOnce.current) {
      setRefreshing(true);
    } else {
      setInitialLoading(true);
    }
    setError(null);

    try {
      const data = await fetchQuotesData(nextPage, search, onlyMine, nextSort, token);
      setQuotes(data.quotes);
      setPage(data.page);
      setPages(data.pages);
      setTotal(data.total);
      setBackendOk(data.backendOk);
      setQ(search);
      setMine(onlyMine);
      setSort(nextSort);
      hasLoadedOnce.current = true;
    } catch {
      setError("Could not load quotes from FastAPI. Start the backend on port 8000.");
      setQuotes([]);
      setPages(0);
      setTotal(0);
      setBackendOk(false);
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }

  const onQuotesUpdated = useEffectEvent((isCancelled: () => boolean) => {
    setRefreshing(true);
    void fetchQuotesData(1, q, mine, sort, token)
      .then((data) => {
        if (isCancelled()) return;
        setQuotes(data.quotes);
        setPage(data.page);
        setPages(data.pages);
        setTotal(data.total);
        setBackendOk(data.backendOk);
        setError(null);
      })
      .catch(() => {
        if (isCancelled()) return;
        setError("Could not load quotes from FastAPI. Start the backend on port 8000.");
        setQuotes([]);
        setPages(0);
        setTotal(0);
        setBackendOk(false);
      })
      .finally(() => {
        if (!isCancelled()) setRefreshing(false);
      });
  });

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      try {
        const data = await fetchQuotesData(1, "", false, DEFAULT_SORT, null);
        if (!cancelled) {
          setQuotes(data.quotes);
          setPage(data.page);
          setPages(data.pages);
          setTotal(data.total);
          setBackendOk(data.backendOk);
          setQ("");
          setMine(false);
          setSort(DEFAULT_SORT);
          setError(null);
          hasLoadedOnce.current = true;
        }
      } catch {
        if (!cancelled) {
          setError("Could not load quotes from FastAPI. Start the backend on port 8000.");
          setQuotes([]);
          setPages(0);
          setTotal(0);
          setBackendOk(false);
        }
      } finally {
        if (!cancelled) setInitialLoading(false);
      }
    }

    void loadInitial();

    function handleQuotesUpdated() {
      onQuotesUpdated(() => cancelled);
    }

    window.addEventListener("quotes-updated", handleQuotesUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener("quotes-updated", handleQuotesUpdated);
    };
  }, []);

  // Re-fetch when auth appears/disappears so can_edit stays accurate
  useEffect(() => {
    if (!hasLoadedOnce.current) return;
    void loadPage(page, q, mine, sort);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to auth changes
  }, [token]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadPage(1, searchInput.trim(), mine, sort);
  }

  function handleClearSearch() {
    setSearchInput("");
    void loadPage(1, "", mine, sort);
  }

  function handleMineToggle() {
    if (!user || !token) return;
    void loadPage(1, q, !mine, sort);
  }

  function handleSortChange(nextSort: QuoteSort) {
    void loadPage(1, q, mine, nextSort);
  }

  const busy = initialLoading || refreshing;

  const countLabel = (() => {
    const scope = mine ? "yours" : "total";
    if (q) {
      return `${total} ${total === 1 ? "match" : "matches"} for “${q}”${mine ? " (yours)" : ""}`;
    }
    return `${total} ${scope}`;
  })();

  const emptyState = (() => {
    if (mine && q) {
      return {
        title: "No matches in your quotes",
        description: `Nothing you created matches “${q}”. Try another term or clear the search.`,
        action: (
          <QuotesEmptyActions showClearSearch onClearSearch={handleClearSearch} />
        ),
      };
    }
    if (mine) {
      return {
        title: "You have no quotes yet",
        description: "Add a quote above — then use My quotes to see only yours.",
      };
    }
    if (q) {
      return {
        title: "No matching quotes",
        description: `Nothing matched “${q}”. Try a shorter term or clear the filter.`,
        action: (
          <QuotesEmptyActions showClearSearch onClearSearch={handleClearSearch} />
        ),
      };
    }
    return {
      title: "No quotes yet",
      description: backendOk
        ? "The API is up, but the list is empty. Add the first quote to get started."
        : "Start FastAPI on port 8000, then refresh.",
      action: !backendOk ? (
        <button
          type="button"
          onClick={() => void loadPage(1, "", false, DEFAULT_SORT)}
          className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
        >
          Retry
        </button>
      ) : undefined,
    };
  })();

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col gap-12 px-6 py-12">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">Quotes</h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Next.js frontend + Python FastAPI backend — full-stack learning.
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
          Phase 29: Quality tests
        </p>
        <p className="mt-1 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Run{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-900">
            npm test
          </code>{" "}
          and{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-900">
            npm run test:e2e
          </code>
          . Backend status:{" "}
          <strong>{backendOk ? "connected" : "not connected"}</strong>.
        </p>
      </div>

      <AddQuoteForm onCreated={() => void loadPage(1, q, mine, sort)} />

      <section className="space-y-4" aria-busy={busy}>
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search quote or author..."
            className="min-w-[12rem] flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <label className="sr-only" htmlFor="quote-sort">
            Sort
          </label>
          <select
            id="quote-sort"
            value={sort}
            disabled={busy}
            onChange={(event) => handleSortChange(event.target.value as QuoteSort)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
          >
            {QUOTE_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Search
          </button>
          {q && (
            <button
              type="button"
              onClick={handleClearSearch}
              disabled={busy}
              className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Clear
            </button>
          )}
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
            Quotes from Python API
            {!initialLoading && (
              <span className="ml-2 normal-case tracking-normal text-zinc-400">
                ({countLabel})
              </span>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {user && token ? (
              <button
                type="button"
                onClick={handleMineToggle}
                disabled={busy}
                className={`rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${
                  mine
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "border border-zinc-300 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
                }`}
              >
                {mine ? "Showing mine" : "My quotes"}
              </button>
            ) : (
              <Link
                href="/login"
                className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
              >
                Sign in for mine
              </Link>
            )}
            <button
              type="button"
              onClick={() => void loadPage(page, q, mine, sort)}
              disabled={busy}
              className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        <div className="sr-only" aria-live="polite">
          {initialLoading && "Loading quotes"}
          {refreshing && "Refreshing quotes"}
          {!busy && error && error}
          {!busy && !error && quotes.length === 0 && emptyState.title}
        </div>

        {initialLoading && <QuoteListSkeleton />}

        {error && !initialLoading && (
          <QuotesEmptyState
            title="Could not load quotes"
            description={error}
            action={
              <button
                type="button"
                onClick={() => void loadPage(page, q, mine, sort)}
                className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
              >
                Try again
              </button>
            }
          />
        )}

        {!initialLoading && !error && quotes.length > 0 && (
          <div className={refreshing ? "opacity-60 transition-opacity" : undefined}>
            <QuoteList quotes={quotes} onChanged={() => void loadPage(page, q, mine, sort)} />
          </div>
        )}

        {!initialLoading && !error && quotes.length === 0 && (
          <QuotesEmptyState
            title={emptyState.title}
            description={emptyState.description}
            action={emptyState.action}
          />
        )}

        {!initialLoading && !error && pages > 1 && (
          <div className="flex items-center justify-between gap-4 pt-2">
            <button
              type="button"
              disabled={page <= 1 || busy}
              onClick={() => void loadPage(page - 1, q, mine, sort)}
              className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              ← Previous
            </button>
            <p className="text-sm text-zinc-500">
              Page {page} of {pages}
            </p>
            <button
              type="button"
              disabled={page >= pages || busy}
              onClick={() => void loadPage(page + 1, q, mine, sort)}
              className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Next →
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
