"use client";

import { LifeBuoy, MessageSquarePlus } from "lucide-react";

/**
 * Floating utility buttons reproduced from the captured production markup:
 * the `Feedback Center` widget with its hover tooltip, the `Help` buoy button
 * and the polite live region that announces notifications.
 */
export function FloatingActions() {
  return (
    <>
      <div id="taqyid-feedback-widget" className="group fixed bottom-6 right-6 z-40 hidden md:block">
        <div className="pointer-events-none absolute right-14 top-2.5 hidden whitespace-nowrap rounded-md bg-tq-ink px-2.5 py-1.5 text-[13px] font-medium text-tq-bg opacity-0 transition-opacity group-hover:opacity-100 md:block">
          Feedback? A bug?
        </div>
        <div className="relative flex cursor-pointer items-center justify-center">
          <button
            type="button"
            aria-label="Feedback Center"
            className="flex size-12 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-lg transition-colors hover:bg-tq-fill outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <MessageSquarePlus className="size-[22px]" strokeWidth={1.8} aria-hidden />
          </button>
        </div>
      </div>

      <button
        type="button"
        aria-label="Help"
        className="fixed bottom-[5.5rem] right-6 z-40 hidden size-12 items-center justify-center rounded-full border border-accent-primary bg-accent-primary text-tq-ink shadow-lg transition-[filter] hover:brightness-95 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:flex"
      >
        <LifeBuoy className="size-[22px]" strokeWidth={1.8} aria-hidden />
      </button>

      <section
        aria-label="Notifications alt+T"
        tabIndex={-1}
        aria-live="polite"
        aria-relevant="additions text"
        aria-atomic="false"
      />
    </>
  );
}
