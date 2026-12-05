"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Check, Languages, LogOut, Moon, RefreshCw, Sun, UserRound } from "lucide-react";
import { Avatar, Button } from "@/components/ui/primitives";
import { LOCALE_LABELS, LOCALES, type Locale } from "@/lib/i18n";
import { crumbsForPath } from "@/config/route-labels";
import { organizationInitials, AZKARLogo } from "@/components/layout/sidebar";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

function useClickOutside(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);
  return ref;
}

/**
 * Theme store. The resolved theme is an external system (localStorage plus the
 * operating-system preference), so it is read through `useSyncExternalStore`
 * rather than mirrored into component state with an effect. That keeps the
 * server render and the first client render identical and avoids a cascading
 * re-render on hydration.
 */
const THEME_EVENT = "taqyid-theme-change";
type Theme = "light" | "dark";

function readStoredTheme(): Theme {
  const stored = window.localStorage.getItem("taqyid-theme");
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribeTheme(onChange: () => void): () => void {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  window.addEventListener("storage", onChange);
  window.addEventListener(THEME_EVENT, onChange);
  media.addEventListener("change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(THEME_EVENT, onChange);
    media.removeEventListener("change", onChange);
  };
}

function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, readStoredTheme, () => "light");
  const dark = theme === "dark";

  /* The class on the document element is the external system being synced. */
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const toggle = () => {
    const next: Theme = dark ? "light" : "dark";
    window.localStorage.setItem("taqyid-theme", next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label="Change theme" title="Change theme">
      {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </Button>
  );
}

function LanguageMenu({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<Locale | null>(null);
  const router = useRouter();
  const ref = useClickOutside(() => setOpen(false));

  /**
   * The locale cookie is a browser-owned resource; writing it from an effect
   * keeps the click handler pure and lets the router refresh once the cookie
   * has been committed.
   */
  useEffect(() => {
    if (!pending || pending === locale) return;
    document.cookie = `taqyid-locale=${pending}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }, [pending, locale, router]);

  const select = (next: Locale) => {
    setPending(next);
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Language : ${LOCALE_LABELS[locale]}`}
      >
        <Languages aria-hidden />
        <span className="uppercase">{locale}</span>
      </Button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-1 w-40 overflow-hidden rounded-lg border border-tq-ln bg-tq-over py-1 shadow-tq-pop"
        >
          {LOCALES.map((entry) => (
            <button
              key={entry}
              type="button"
              role="menuitemradio"
              aria-checked={entry === locale}
              onClick={() => select(entry)}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-tq-ink hover:bg-tq-fill"
            >
              <span className="flex-1">{LOCALE_LABELS[entry]}</span>
              {entry === locale ? <Check className="size-4 text-tq-mut" aria-hidden /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ProfileMenu({ name, email, role }: { name: string; email: string; role: string }) {
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Profile : ${name}`}
        className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-tq-ink hover:bg-tq-fill"
      >
        <Avatar name={name} size="sm" />
        <span className="hidden max-w-40 truncate sm:inline">{name}</span>
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-1 w-64 overflow-hidden rounded-lg border border-tq-ln bg-tq-over shadow-tq-pop"
        >
          <div className="flex items-center gap-3 border-b border-tq-ln px-4 py-3">
            <Avatar name={name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-tq-ink">{name}</p>
              <p className="truncate text-xs text-tq-mut">{email}</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wide text-tq-ctl">{role}</p>
            </div>
          </div>
          <Link
            href="/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-2 text-sm text-tq-ink hover:bg-tq-fill"
          >
            <UserRound className="size-4" aria-hidden />
            Profile settings
          </Link>
          <form action="/api/auth/logout" method="post">
            <button
              type="submit"
              role="menuitem"
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-tq-bad hover:bg-tq-bad-wash"
            >
              <LogOut className="size-4" aria-hidden />
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export function Topbar({
  organizationName,
  name,
  email,
  role,
  locale,
}: {
  organizationName: string;
  name: string;
  email: string;
  role: string;
  locale: Locale;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [refreshing, setRefreshing] = useState(false);
  const crumbs = crumbsForPath(pathname, organizationInitials(organizationName));

  const refresh = () => {
    setRefreshing(true);
    router.refresh();
    window.setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <header className="flex h-14 shrink-0 items-center gap-1 border-b border-tq-ln bg-tq-over px-2 md:h-[60px] md:gap-3 md:px-[clamp(16px,2.5vw,32px)]">
      <div className="flex min-w-0 flex-1 items-center gap-1 md:hidden">
        <Link href="/dashboard" aria-label="Dashboard" className="ml-2 mr-1.5 shrink-0">
          <AZKARLogo className="size-8" />
        </Link>
        <p className="min-w-0 flex-1 truncate text-base font-semibold text-tq-ink">
          {organizationInitials(organizationName)}
        </p>
      </div>

      <nav aria-label="Breadcrumb" className="hidden min-w-0 flex-1 md:block">
        <ol className="flex flex-wrap items-center gap-x-1.5 text-sm text-tq-mut">
          {crumbs.map((crumb, index) => (
            <li key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
              {index > 0 ? (
                <span aria-hidden="true">/</span>
              ) : null}
              {crumb.href ? (
                <Link href={crumb.href} className="truncate hover:text-tq-ink">
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current="page" className="truncate font-medium text-tq-ink">
                  {crumb.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="ml-auto flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={refresh}
          aria-label="Refresh data"
          title="Refresh data"
          className={cn(refreshing && "animate-spin")}
        >
          <RefreshCw aria-hidden />
        </Button>
        <ThemeToggle />
        <LanguageMenu locale={locale} />
        <ProfileMenu name={name} email={email} role={role} />
      </div>
    </header>
  );
}
