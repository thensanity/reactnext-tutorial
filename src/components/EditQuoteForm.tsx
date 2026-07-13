"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, type ApiQuote } from "@/lib/api";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { createQuoteSchema, formatZodErrors } from "@/lib/validations/quote";

type EditQuoteFormProps = {
  quote: ApiQuote;
};

export default function EditQuoteForm({ quote }: EditQuoteFormProps) {
  const router = useRouter();
  const { user, token } = useAuth();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const canEdit = user != null && quote.userId != null && quote.userId === user.id;

  if (!user || !token) {
    return (
      <section className="space-y-3 rounded-2xl border border-dashed border-zinc-300 bg-white p-8 dark:border-zinc-700 dark:bg-zinc-900">
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Sign in to edit quotes you own.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
        >
          Sign in
        </Link>
      </section>
    );
  }

  if (!canEdit) {
    return (
      <p className="text-sm text-red-600 dark:text-red-400">
        You can only edit quotes you created.
      </p>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    setError(null);
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);
    const text = String(formData.get("text") ?? "");
    const author = String(formData.get("author") ?? "");
    const parsed = createQuoteSchema.safeParse({ text, author });

    if (!parsed.success) {
      setFieldErrors(formatZodErrors(parsed.error));
      setPending(false);
      return;
    }

    try {
      await api.updateQuote(quote.id, parsed.data, token!);
      setMessage("Quote updated via FastAPI!");
      window.dispatchEvent(new Event("quotes-updated"));
      router.push(`/quotes/${quote.id}`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fields);
      } else {
        setError("Could not reach FastAPI. Start the backend on port 8000.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
        Phase 15: PATCH quote
      </p>
      <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
        This form sends{" "}
        <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-950">
          PATCH /api/quotes/{quote.id}
        </code>{" "}
        with your JWT. Only the owner can update.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <label htmlFor="edit-quote-text" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Quote
          </label>
          <textarea
            id="edit-quote-text"
            name="text"
            defaultValue={quote.text}
            rows={3}
            className={`w-full rounded-lg border bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:bg-zinc-950 dark:text-zinc-50 ${
              fieldErrors.text
                ? "border-red-500 dark:border-red-500"
                : "border-zinc-300 dark:border-zinc-700"
            }`}
          />
          {fieldErrors.text && (
            <p className="text-sm text-red-600 dark:text-red-400">{fieldErrors.text}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="edit-quote-author" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Author
          </label>
          <input
            id="edit-quote-author"
            name="author"
            type="text"
            defaultValue={quote.author}
            className={`w-full rounded-lg border bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:bg-zinc-950 dark:text-zinc-50 ${
              fieldErrors.author
                ? "border-red-500 dark:border-red-500"
                : "border-zinc-300 dark:border-zinc-700"
            }`}
          />
          {fieldErrors.author && (
            <p className="text-sm text-red-600 dark:text-red-400">{fieldErrors.author}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {pending ? "Saving..." : "Save changes"}
          </button>
          <Link
            href={`/quotes/${quote.id}`}
            className="rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
          >
            Cancel
          </Link>
        </div>
      </form>

      {message && <p className="text-sm text-green-600 dark:text-green-400">{message}</p>}
      {error && !Object.keys(fieldErrors).length && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </section>
  );
}
