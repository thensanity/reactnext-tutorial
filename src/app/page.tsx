import Counter from "@/components/Counter";
import TodoList from "@/components/TodoList";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 bg-zinc-50 px-6 py-12 font-sans dark:bg-black">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          React + Next.js Tutorial
        </h1>
        <p className="max-w-md text-zinc-600 dark:text-zinc-400">
          Exercises 1–3 here. <strong>/quotes</strong> talks to FastAPI. <strong>/learn</strong> for the full FE+BE roadmap.
        </p>
      </div>

      <div className="flex w-full max-w-4xl flex-col items-center gap-10 lg:flex-row lg:items-start lg:justify-center">
        <Counter />
        <TodoList />
      </div>
    </main>
  );
}
