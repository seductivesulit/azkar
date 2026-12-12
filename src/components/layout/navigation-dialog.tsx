"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { visibleNavGroups, visibleFooter } from "@/config/navigation";
export function NavigationDialog({
  open,
  onClose,
  role,
}: {
  open: boolean;
  onClose: () => void;
  role: string;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null),
    [query, setQuery] = useState("");
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      input.current?.focus();
    } else if (!open && dialog.open) dialog.close();
  }, [open]);
  const q = query.trim().toLowerCase(),
    groups = [...visibleNavGroups(role), { title: "Support", items: visibleFooter(role) }]
      .map((g) => ({
        ...g,
        items: g.items.filter((i) =>
          (i.label + " " + i.href + " " + g.title).toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.items.length);
  return (
    <dialog
      ref={ref}
      aria-label="Navigate AZKAR"
      className="azkar-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Navigate workspace</h2>
          <button
            aria-label="Close navigation"
            onClick={onClose}
            className="rounded-lg border border-tq-ln p-2"
          >
            <X size={18} />
          </button>
        </div>
        <label className="flex items-center gap-2 rounded-xl border border-tq-ln p-3">
          <Search size={18} />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a module…"
            aria-label="Search modules"
            className="w-full bg-transparent outline-none"
          />
        </label>
        <div className="max-h-[60dvh] overflow-auto space-y-4">
          {groups.map((g) => (
            <section key={g.title}>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-tq-mut">
                {g.title}
              </h3>
              {g.items.map((i) => (
                <Link
                  key={i.href}
                  href={i.href}
                  onClick={() => {
                    setQuery("");
                    onClose();
                  }}
                  className="block rounded-lg px-3 py-2.5 text-sm hover:bg-tq-fill focus-visible:bg-tq-fill"
                >
                  {i.label}
                </Link>
              ))}
            </section>
          ))}
          {!groups.length && <p className="p-4 text-sm text-tq-mut">No matching modules.</p>}
        </div>
      </div>
    </dialog>
  );
}
