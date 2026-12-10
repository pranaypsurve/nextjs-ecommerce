"use client";

/** Renders the current calendar year on the client (safe for static prerender). */
export function CopyrightYear() {
  return (
    <span suppressHydrationWarning>{new Date().getFullYear()}</span>
  );
}