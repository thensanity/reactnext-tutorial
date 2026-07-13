export default function QuoteListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <ul className="space-y-4" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <li
          key={index}
          className="animate-pulse rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="h-5 w-11/12 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-3 h-5 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-4 h-4 w-1/3 rounded bg-zinc-100 dark:bg-zinc-800" />
        </li>
      ))}
    </ul>
  );
}
