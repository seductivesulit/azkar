"use client";

import { useEffect, useState } from "react";
import { BrandMark, BrandLockup } from "./brand";
import { NavigationDialog } from "./navigation-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Brain,
  ChartLine,
  GraduationCap,
  Library,
  ShieldCheck,
  BadgeCheck,
  Bell,
  Building2,
  CalendarDays,
  CircleHelp,
  ClipboardCheck,
  Factory,
  FileText,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  Package,
  PackageSearch,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  ScrollText,
  Search,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { visibleFooter, visibleNavGroups, type NavItem } from "@/config/navigation";

const ICONS: Record<string, LucideIcon> = {
  BookOpen,
  Brain,
  ChartLine,
  GraduationCap,
  Library,
  ShieldCheck,
  BadgeCheck,
  Bell,
  CalendarDays,
  CircleHelp,
  ClipboardCheck,
  Factory,
  FileText,
  Landmark,
  LayoutDashboard,
  Package,
  PackageSearch,
  Route,
  ScrollText,
  Settings,
  Users,
};

export function organizationInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return initials || "AZ";
}

export function AZKARLogo({ className = "size-7" }: { className?: string }) {
  return <BrandMark className={className} />;
}

function NavLink({
  item,
  active,
  alertCount,
  collapsed,
}: {
  item: NavItem;
  active: boolean;
  alertCount: number;
  collapsed: boolean;
}) {
  const Icon = ICONS[item.icon] ?? CircleHelp;
  const badge = item.badge === "alerts" ? alertCount : 0;

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(
        "relative flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 text-[15px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "bg-tq-fill font-semibold text-tq-ink"
          : "font-medium text-tq-mut hover:bg-tq-fill hover:text-tq-ink",
      )}
    >
      <Icon className="size-[18px] shrink-0" strokeWidth={1.7} aria-hidden />
      {!collapsed ? (
        <>
          <span className="min-w-0 flex-1 py-2 leading-snug">{item.label}</span>
          {badge > 0 ? (
            <span className="shrink-0 rounded-full bg-tq-bad px-1.5 text-[13px] font-semibold leading-[18px] tabular-nums text-white">
              {badge}
            </span>
          ) : null}
        </>
      ) : null}
    </Link>
  );
}

export function Sidebar({
  organizationName,
  alertCount,
  role,
}: {
  organizationName: string;
  alertCount: number;
  role: string;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <aside
      className={cn(
        "relative z-20 hidden h-screen shrink-0 flex-col gap-3 border-r border-tq-ln bg-tq-sub px-3 pb-3 pt-3.5 transition-[width] duration-300 md:flex",
        collapsed ? "w-16" : "w-[272px]",
      )}
      aria-label="Main navigation"
    >
      <Link
        href="/dashboard"
        aria-label="AZKAR"
        className="flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-tq-ink outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {collapsed ? <BrandMark className="size-8" /> : <BrandLockup />}
      </Link>

      {!collapsed ? (
        <>
          <div className="flex min-h-11 w-full items-center gap-2.5 rounded-lg border border-tq-ln bg-white px-3 text-left text-[15px] text-tq-ink dark:bg-transparent">
            <Building2 className="size-4 shrink-0 text-tq-mut" strokeWidth={1.8} aria-hidden />
            <span className="min-w-0 flex-1 truncate font-medium">{organizationName}</span>
          </div>

          <button
            type="button"
            className="flex min-h-11 w-full items-center gap-2.5 rounded-lg border border-tq-ctl bg-tq-bg px-3 text-left text-[15px] text-tq-mut transition-colors hover:text-tq-ink outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Search Ctrl K"
            onClick={() => setSearchOpen(true)}
          >
            <Search className="size-[17px] shrink-0" strokeWidth={1.8} aria-hidden />
            <span className="flex-1">Search</span>
            <kbd className="rounded-md border border-tq-ln px-1.5 py-0.5 text-[13px]">Ctrl K</kbd>
          </button>
        </>
      ) : null}

      <nav className="tq-scroll -mx-1 flex-1 overflow-x-hidden overflow-y-auto px-1">
        <div className="flex flex-col gap-3.5 pt-1.5">
          {visibleNavGroups(role).map((group) => (
            <div key={group.title} className="relative flex flex-col gap-0.5">
              {!collapsed ? (
                <p className="px-2.5 pb-1 text-[13px] text-tq-mut">{group.title}</p>
              ) : null}
              {group.items.map((item) => (
                <NavLink
                  key={item.href}
                  item={item}
                  active={pathname === item.href || pathname.startsWith(`${item.href}/`)}
                  alertCount={alertCount}
                  collapsed={collapsed}
                />
              ))}
            </div>
          ))}
        </div>
      </nav>

      <div className="flex flex-col gap-0.5 border-t border-tq-ln pt-2.5">
        {visibleFooter(role).map((item) => {
          if (collapsed) {
            const Icon = ICONS[item.icon] ?? CircleHelp;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                className="flex min-h-11 w-full items-center justify-center rounded-lg px-2.5 text-tq-mut transition-colors hover:bg-tq-fill hover:text-tq-ink"
              >
                <Icon className="size-[18px] shrink-0" strokeWidth={1.7} aria-hidden />
              </Link>
            );
          }

          if (item.label === "Help Center") {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 text-[15px] font-medium text-tq-mut transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring hover:bg-tq-fill hover:text-tq-ink"
              >
                <span className="relative shrink-0">
                  <LifeBuoy className="size-[18px] shrink-0" strokeWidth={1.7} aria-hidden />
                  <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-tq-bad-dot ring-2 ring-tq-sub" />
                </span>
                <span className="min-w-0 flex-1 py-2 leading-snug">{item.label}</span>
              </Link>
            );
          }

          return (
            <NavLink
              key={item.href}
              item={item}
              active={pathname === item.href || pathname.startsWith(`${item.href}/`)}
              alertCount={alertCount}
              collapsed={collapsed}
            />
          );
        })}

        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className="relative flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 text-[15px] font-medium text-tq-mut transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring hover:bg-tq-fill hover:text-tq-ink"
        >
          {collapsed ? (
            <PanelLeftOpen className="size-[18px] shrink-0" strokeWidth={1.7} aria-hidden />
          ) : (
            <PanelLeftClose className="size-[18px] shrink-0" strokeWidth={1.7} aria-hidden />
          )}
          {!collapsed ? (
            <span className="min-w-0 flex-1 py-2 text-left leading-snug">Collapse sidebar</span>
          ) : null}
        </button>
      </div>
      <NavigationDialog role={role} open={searchOpen} onClose={() => setSearchOpen(false)} />
    </aside>
  );
}
