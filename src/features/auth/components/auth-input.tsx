"use client";

import { useSyncExternalStore, type ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type AuthInputProps = ComponentProps<typeof Input>;

const subscribeNoop = () => () => {};

/**
 * Renders after mount so password managers / temp-mail extensions cannot
 * mutate SSR markup before React hydrates (avoids attribute mismatch warnings).
 */
export function AuthInput({ className, ...props }: AuthInputProps) {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  if (!mounted) {
    return (
      <div
        className={cn(
          "h-9 w-full animate-pulse rounded-md border border-input bg-muted/40",
          className,
        )}
        aria-hidden
      />
    );
  }

  return (
    <Input className={className} suppressHydrationWarning {...props} />
  );
}