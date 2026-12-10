import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  storeBody,
  storeContainer,
  storeTitle,
} from "@/components/store/store-chrome";

export const metadata: Metadata = {
  title: "Access denied",
  robots: { index: false, follow: false },
};

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <div className={storeContainer}>
        <h1 className={storeTitle}>Access denied</h1>
        <p className={`${storeBody} mt-3 max-w-md`}>
          You don&apos;t have permission to view this area. Admin access is
          required for the dashboard.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/">Back to store</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/account">Your account</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}