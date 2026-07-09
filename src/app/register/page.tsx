import type { Metadata } from "next";
import RegisterForm from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Register | ReactNext Tutorial",
  description: "Create an account to add quotes",
};

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-md flex-col justify-center gap-6 px-6 py-12">
      <div className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Phase 12: Authentication
        </p>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Create account</h1>
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Password is hashed with bcrypt before it is stored in the database.
        </p>
      </div>
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <RegisterForm />
      </div>
    </main>
  );
}
