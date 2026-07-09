import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Login | ReactNext Tutorial",
  description: "Sign in to add and manage quotes",
};

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-md flex-col justify-center gap-6 px-6 py-12">
      <div className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Phase 12: Authentication
        </p>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Sign in</h1>
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Auth is enforced on the server — hiding a button is not enough.
        </p>
      </div>
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <LoginForm />
      </div>
    </main>
  );
}
