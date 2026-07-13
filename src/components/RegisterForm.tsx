"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export default function RegisterForm() {
  const router = useRouter();
  const { register } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    try {
      await register(name, email, password);
      router.push("/quotes");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fields);
      } else {
        setError("Could not reach the Python API. Is FastAPI running on :8000?");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          className={`w-full rounded-lg border bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:bg-zinc-950 dark:text-zinc-50 ${
            fieldErrors.name ? "border-red-500" : "border-zinc-300 dark:border-zinc-700"
          }`}
        />
        {fieldErrors.name && (
          <p className="text-sm text-red-600 dark:text-red-400">{fieldErrors.name}</p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className={`w-full rounded-lg border bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:bg-zinc-950 dark:text-zinc-50 ${
            fieldErrors.email ? "border-red-500" : "border-zinc-300 dark:border-zinc-700"
          }`}
        />
        {fieldErrors.email && (
          <p className="text-sm text-red-600 dark:text-red-400">{fieldErrors.email}</p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          className={`w-full rounded-lg border bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:bg-zinc-950 dark:text-zinc-50 ${
            fieldErrors.password ? "border-red-500" : "border-zinc-300 dark:border-zinc-700"
          }`}
        />
        {fieldErrors.password && (
          <p className="text-sm text-red-600 dark:text-red-400">{fieldErrors.password}</p>
        )}
      </div>

      {error && !Object.keys(fieldErrors).length && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {pending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-zinc-900 underline dark:text-zinc-100">
          Sign in
        </Link>
      </p>
    </form>
  );
}
