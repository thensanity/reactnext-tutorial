"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AddQuoteForm() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, author }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to add quote");
      }

      setText("");
      setAuthor("");
      setMessage("Quote added! Click it in the list below to open its page.");
      router.refresh();
      window.dispatchEvent(new Event("quotes-updated"));
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
        Exercise 7: Forms + POST
      </p>
      <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
        Submit a new quote to{" "}
        <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-950">POST /api/quotes</code>.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="quote-text" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Quote
          </label>
          <textarea
            id="quote-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write your quote..."
            rows={3}
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="quote-author" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Author
          </label>
          <input
            id="quote-author"
            type="text"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            placeholder="Who said it?"
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {submitting ? "Submitting..." : "Add quote"}
        </button>
      </form>

      {message && (
        <p className="text-sm text-green-600 dark:text-green-400">{message}</p>
      )}
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </section>
  );
}
