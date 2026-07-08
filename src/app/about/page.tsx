import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | ReactNext Tutorial",
  description: "Learn how Next.js file-based routing works",
};

export default function AboutPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col justify-center gap-6 px-6 py-12">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
        Exercise 3: Routing
      </p>
      <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">About this tutorial</h1>
      <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
        You are on <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-900">/about</code>.
        In Next.js, each folder inside{" "}
        <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-900">app/</code> becomes a URL route.
      </p>
      <ul className="space-y-3 text-zinc-700 dark:text-zinc-300">
        <li>
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-900">app/page.tsx</code>{" "}
          → <strong>/</strong>
        </li>
        <li>
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-900">app/about/page.tsx</code>{" "}
          → <strong>/about</strong>
        </li>
        <li>
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-900">app/contact/page.tsx</code>{" "}
          → <strong>/contact</strong>
        </li>
        <li>
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-900">app/quotes/[id]/page.tsx</code>{" "}
          → <strong>/quotes/1</strong>, <strong>/quotes/2</strong>, etc.
        </li>
        <li>
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-900">app/layout.tsx</code>{" "}
          wraps every page (navbar, fonts, etc.)
        </li>
        <li>
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-900">app/not-found.tsx</code>{" "}
          → custom 404 page
        </li>
      </ul>
    </main>
  );
}
