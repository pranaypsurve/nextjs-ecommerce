"use client";

import { Info } from "lucide-react";
import { useEffect, useId, useState } from "react";

type AdminInfoHintProps = {
  /** Short phrase for the info button (e.g. “About product badges”). */
  label: string;
  children: React.ReactNode;
};

export function AdminInfoHint({ label, children }: AdminInfoHintProps) {
  const panelId = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <span className="relative inline-flex align-middle">
      <button
        type="button"
        className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <Info className="size-3.5" aria-hidden />
      </button>
      {open ? (
        <span
          id={panelId}
          role="note"
          className="absolute right-0 top-full z-50 mt-1 w-56 rounded-md border border-border bg-card p-2.5 text-xs leading-relaxed text-muted-foreground shadow-md sm:left-0 sm:w-64"
        >
          {children}
        </span>
      ) : null}
    </span>
  );
}