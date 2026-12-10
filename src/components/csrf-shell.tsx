import type { ReactNode } from "react";
import { connection } from "next/server";

import { Providers } from "@/components/providers";
import { getCsrfToken } from "@/lib/csrf";

export async function CsrfShell({ children }: { children: ReactNode }) {
  await connection();
  const csrfToken = await getCsrfToken();

  return <Providers csrfToken={csrfToken}>{children}</Providers>;
}