import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact | ReactNext Tutorial",
  description: "Contact page for the ReactNext tutorial",
};

export default function ContactPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col justify-center gap-6 px-6 py-12">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
        Exercise 3: Routing
      </p>
      <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">Contact</h1>
      <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
        You built this page yourself — nice work. Each route is just a{" "}
        <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-900">page.tsx</code> file inside a
        folder under <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-900">app/</code>.
      </p>
      <p className="text-zinc-700 dark:text-zinc-300">
        Email: <span className="font-medium">hello@reactnext-tutorial.dev</span>
      </p>
    </main>
  );
}
