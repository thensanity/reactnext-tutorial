"use client";

import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex flex-col items-center gap-6 rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
        Exercise 1: Counter
      </p>
      <p className="text-6xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
        {count}
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setCount(count - 1)}
          className="rounded-full bg-zinc-900 px-6 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          − Decrease
        </button>
        <button
          type="button"
          onClick={() => setCount(count + 1)}
          className="rounded-full bg-zinc-900 px-6 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          + Increase
        </button>
        <button
          type="button"
          onClick={() => setCount(0)}
          className="rounded-full bg-zinc-900 px-6 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={() => setCount(10)}
          className="rounded-full bg-zinc-900 px-6 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Back to 10
        </button>
      </div>
    </div>
  );
}
