import Link from "next/link";
import AuthNav from "@/components/AuthNav";
import NavLinks from "@/components/NavLinks";

export default function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <nav className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
          >
            ReactNext Tutorial
          </Link>
          <NavLinks />
        </div>
        <AuthNav />
      </nav>
    </header>
  );
}
