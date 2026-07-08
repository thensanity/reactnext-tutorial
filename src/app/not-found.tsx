import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col items-start justify-center gap-6 px-6 py-12">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">404</p>
      <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">Page not found</h1>
      <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
        That route does not exist. Try visiting a page from the navbar, or head back home.
      </p>
      <Link
        href="/"
        className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        Back to home
      </Link>
    </main>
  );
}
