import Link from "next/link";
import { logoutAction } from "@/app/auth/actions";
import type { SessionUser } from "@/lib/auth";

type AuthNavProps = {
  user: SessionUser | null;
};

export default function AuthNav({ user }: AuthNavProps) {
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-full px-4 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Register
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-sm text-zinc-600 sm:inline dark:text-zinc-400">
        Hi, {user.name}
      </span>
      <form action={logoutAction}>
        <button
          type="submit"
          className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Logout
        </button>
      </form>
    </div>
  );
}
