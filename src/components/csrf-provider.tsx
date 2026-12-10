"use client";

import { createContext, useContext, type ReactNode } from "react";

const CsrfContext = createContext<string>("");

export function CsrfProvider({
  token,
  children,
}: {
  token: string;
  children: ReactNode;
}) {
  return (
    <CsrfContext.Provider value={token}>{children}</CsrfContext.Provider>
  );
}

export function useCsrfToken(): string {
  const token = useContext(CsrfContext);
  if (!token) {
    throw new Error("CSRF token missing");
  }
  return token;
}