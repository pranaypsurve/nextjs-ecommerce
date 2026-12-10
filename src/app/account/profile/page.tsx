import type { Metadata } from "next";
import { Suspense } from "react";

import { AccountPageFallback } from "@/features/account/components/account-page-fallback";
import { ProfilePageContent } from "@/features/account/components/profile-page-content";

export const metadata: Metadata = {
  title: "Profile",
};

export default function AccountProfilePage() {
  return (
    <Suspense fallback={<AccountPageFallback />}>
      <ProfilePageContent />
    </Suspense>
  );
}