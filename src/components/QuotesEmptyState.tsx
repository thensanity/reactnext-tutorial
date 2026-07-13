import Link from "next/link";
import type { ReactNode } from "react";

type QuotesEmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export default function QuotesEmptyState({
  title,
  description,
  action,
}: QuotesEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-10 text-center dark:border-zinc-700 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-zinc-600 dark:text-zinc-400">
        {description}
      </p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

export function QuotesEmptyActions({
  showClearSearch,
  onClearSearch,
  showSignIn,
}: {
  showClearSearch?: boolean;
  onClearSearch?: () => void;
  showSignIn?: boolean;
}) {
  return (
    <>
      {showClearSearch && onClearSearch && (
        <button
          type="button"
          onClick={onClearSearch}
          className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-white dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Clear search
        </button>
      )}
      {showSignIn && (
        <Link
          href="/login"
          className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
        >
          Sign in
        </Link>
      )}
    </>
  );
}
