"use client";

import type { ReactNode } from "react";

import { CsrfProvider } from "@/components/csrf-provider";
import { CartProvider } from "@/features/cart/components/cart-provider";

export function Providers({
  csrfToken,
  children,
}: {
  csrfToken: string;
  children: ReactNode;
}) {
  return (
    <CsrfProvider token={csrfToken}>
      <CartProvider>{children}</CartProvider>
    </CsrfProvider>
  );
}