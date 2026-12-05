import Link from "next/link";

/**
 * The public group deliberately declares no `title`, so the root layout's
 * `%s · AZKAR` template applies to every public page exactly once.
 */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-tq-bg">
      <header className="border-b border-tq-ln">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-tq-ink">
            <span className="flex size-8 items-center justify-center rounded-md bg-accent-primary text-xs font-bold text-tq-ink">
              TQ
            </span>
            AZKAR
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/help" className="px-3 py-2 text-sm text-tq-mut hover:text-tq-ink">
              Help Center
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-12">{children}</main>

      <footer className="border-t border-tq-ln">
        <div className="mx-auto max-w-5xl px-6 py-6 text-xs text-tq-mut">
          AZKAR — reconstruction edition 3.0.
        </div>
      </footer>
    </div>
  );
}
