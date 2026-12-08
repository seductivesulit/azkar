import Link from "next/link";
import { BrandLockup, COPYRIGHT } from "@/components/layout/brand";
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-tq-bg">
      <header className="azkar-brand-header">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" aria-label="AZKAR home">
            <BrandLockup />
          </Link>
          <Link href="/help" className="text-sm">
            Help centre
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-12">{children}</main>
      <footer className="border-t border-tq-ln px-5 py-6 text-center text-xs text-tq-mut">
        {COPYRIGHT}
      </footer>
    </div>
  );
}
