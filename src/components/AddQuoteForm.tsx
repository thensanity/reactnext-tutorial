"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { createQuoteAction } from "@/app/quotes/actions";
import { initialCreateQuoteState } from "@/app/quotes/quote-form-state";

type AddQuoteFormProps = {
  isLoggedIn: boolean;
};

export default function AddQuoteForm({ isLoggedIn }: AddQuoteFormProps) {
  const [state, formAction, pending] = useActionState(
    createQuoteAction,
    initialCreateQuoteState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const message = state?.message ?? null;
  const error = state?.error ?? null;
  const fieldErrors = state?.fields ?? {};

  useEffect(() => {
    if (!message) return;

    formRef.current?.reset();
    window.dispatchEvent(new Event("quotes-updated"));
  }, [message]);

  if (!isLoggedIn) {
    return (
      <section className="space-y-3 rounded-2xl border border-dashed border-zinc-300 bg-white p-8 dark:border-zinc-700 dark:bg-zinc-900">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Phase 12: Authentication
        </p>
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Sign in to add quotes. The Server Action also checks auth — UI alone is not enough.
        </p>
        <div className="flex gap-3">
          <Link
            href="/login"
            className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
          >
            Register
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
        Phase 12: Auth + Server Actions
      </p>
      <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
        Only signed-in users can create quotes. Ownership is stored as{" "}
        <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-950">userId</code>.
      </p>

      <form ref={formRef} action={formAction} className="space-y-4" noValidate>
        <div className="space-y-2">
          <label htmlFor="quote-text" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Quote
          </label>
          <textarea
            id="quote-text"
            name="text"
            placeholder="Write your quote..."
            rows={3}
            aria-invalid={Boolean(fieldErrors.text)}
            aria-describedby={fieldErrors.text ? "quote-text-error" : undefined}
            className={`w-full rounded-lg border bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:bg-zinc-950 dark:text-zinc-50 ${
              fieldErrors.text
                ? "border-red-500 dark:border-red-500"
                : "border-zinc-300 dark:border-zinc-700"
            }`}
          />
          {fieldErrors.text && (
            <p id="quote-text-error" className="text-sm text-red-600 dark:text-red-400">
              {fieldErrors.text}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="quote-author" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Author
          </label>
          <input
            id="quote-author"
            name="author"
            type="text"
            placeholder="Who said it?"
            aria-invalid={Boolean(fieldErrors.author)}
            aria-describedby={fieldErrors.author ? "quote-author-error" : undefined}
            className={`w-full rounded-lg border bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:bg-zinc-950 dark:text-zinc-50 ${
              fieldErrors.author
                ? "border-red-500 dark:border-red-500"
                : "border-zinc-300 dark:border-zinc-700"
            }`}
          />
          {fieldErrors.author && (
            <p id="quote-author-error" className="text-sm text-red-600 dark:text-red-400">
              {fieldErrors.author}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {pending ? "Submitting..." : "Add quote"}
        </button>
      </form>

      {message && (
        <p className="text-sm text-green-600 dark:text-green-400">{message}</p>
      )}
      {error && !Object.keys(fieldErrors).length && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </section>
  );
}
