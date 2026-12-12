"use client";

import Link from "next/link";
import { useState } from "react";
import { NavigationDialog } from "./navigation-dialog";
import { can } from "@/lib/domain/rbac";
import { usePathname } from "next/navigation";
import { Bell, FileText, LayoutDashboard, Menu } from "lucide-react";

const ITEM_CLASS =
  "flex min-h-[60px] min-w-0 flex-1 flex-col items-center justify-start gap-[3px] px-0.5 pb-1.5 pt-[9px] text-center text-[13px] leading-tight outline-none focus-visible:bg-tq-fill";
const INACTIVE_CLASS = "font-medium text-tq-mut";
const ACTIVE_CLASS = "font-semibold text-tq-ink";

/**
 * Mobile navigation bar reproduced from the captured production markup:
 * `Dashboard`, `Alerts` (with the unread badge), `Certificates` and the
 * `Menu` trigger that opens the full navigation drawer.
 */
export function MobileNav({ alertCount, role }: { alertCount: number; role: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-tq-ln bg-tq-over px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {can(role, "dashboard:view") && (
        <Link
          href="/dashboard"
          aria-current={isActive("/dashboard") ? "page" : undefined}
          className={`${ITEM_CLASS} ${isActive("/dashboard") ? ACTIVE_CLASS : INACTIVE_CLASS}`}
        >
          <span className="relative flex">
            <LayoutDashboard className="size-[22px]" strokeWidth={1.8} aria-hidden />
          </span>
          Dashboard
        </Link>
      )}

      {can(role, "alerts:view") && (
        <Link
          href="/alerts"
          aria-current={isActive("/alerts") ? "page" : undefined}
          className={`${ITEM_CLASS} ${isActive("/alerts") ? ACTIVE_CLASS : INACTIVE_CLASS}`}
        >
          <span className="relative flex">
            <Bell className="size-[22px]" strokeWidth={1.8} aria-hidden />
            {alertCount > 0 ? (
              <span className="absolute -top-1.5 left-3.5 rounded-full bg-tq-bad px-1.5 text-[13px] font-semibold leading-[18px] tabular-nums text-white">
                {alertCount}
              </span>
            ) : null}
          </span>
          Alerts
        </Link>
      )}

      {can(role, "certificates:view") && (
        <Link
          href="/certificates"
          aria-current={isActive("/certificates") ? "page" : undefined}
          className={`${ITEM_CLASS} ${isActive("/certificates") ? ACTIVE_CLASS : INACTIVE_CLASS}`}
        >
          <span className="relative flex">
            <FileText className="size-[22px]" strokeWidth={1.8} aria-hidden />
          </span>
          Certificates
        </Link>
      )}

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={`${ITEM_CLASS} ${INACTIVE_CLASS}`}
      >
        <Menu className="size-[22px]" strokeWidth={1.8} aria-hidden />
        Menu
      </button>
      <NavigationDialog role={role} open={open} onClose={() => setOpen(false)} />
    </nav>
  );
}
