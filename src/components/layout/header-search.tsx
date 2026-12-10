"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { storeContainer } from "@/components/store/store-chrome";
import { cn } from "@/lib/utils";

type HeaderSearchProps = {
  open: boolean;
  onClose: () => void;
};

/** Native GET form → /products?q= (works without JS, crawlable by SearchAction). */
export function HeaderSearch({ open, onClose }: HeaderSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      role="search"
      hidden={!open}
      className={cn("border-b border-border/70 bg-background", !open && "hidden")}
    >
      <form
        action="/products"
        method="get"
        className={cn(storeContainer, "flex items-center gap-2 py-3")}
      >
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <label htmlFor="header-search" className="sr-only">
          Search products
        </label>
        <input
          ref={inputRef}
          id="header-search"
          name="q"
          type="search"
          autoComplete="off"
          placeholder="Search for products, categories…"
          className="h-10 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        <Button type="submit" size="sm">
          Search
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Close search"
          onClick={onClose}
        >
          <X className="size-5" />
        </Button>
      </form>
    </div>
  );
}
