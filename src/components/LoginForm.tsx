"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/app/auth/actions";
import { initialAuthFormState } from "@/app/auth/auth-form-state";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialAuthFormState,
  );
  const fieldErrors = state?.fields ?? {};

  return (
    <form action={formAction} className="space-y-4" noValidate>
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
            fieldErrors.email
              ? "border-red-500"
              : "border-zinc-300 dark:border-zinc-700"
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
          autoComplete="current-password"
          className={`w-full rounded-lg border bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:bg-zinc-950 dark:text-zinc-50 ${
            fieldErrors.password
              ? "border-red-500"
              : "border-zinc-300 dark:border-zinc-700"
          }`}
        />
        {fieldErrors.password && (
          <p className="text-sm text-red-600 dark:text-red-400">{fieldErrors.password}</p>
        )}
      </div>

      {state?.error && !Object.keys(fieldErrors).length && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>

      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        No account?{" "}
        <Link href="/register" className="font-medium text-zinc-900 underline dark:text-zinc-100">
          Register
        </Link>
      </p>
    </form>
  );
}
