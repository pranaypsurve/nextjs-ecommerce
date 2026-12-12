import { connection } from "next/server";
import { KeyRound, MapPin, ShieldCheck, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AccountPageHeader } from "@/features/account/components/account-page-header";
import { AccountSection } from "@/features/account/components/account-section";
import { ChangePasswordForm } from "@/features/account/components/change-password-form";
import { UpdateProfileForm } from "@/features/account/components/update-profile-form";
import { listUserAddresses } from "@/features/account/repositories/addresses";
import { getCurrentUser } from "@/lib/auth/session";
import {
  formatUserFullName,
  userInitials,
} from "@/lib/auth/user-display";
import { formatAddressMultiline } from "@/lib/addresses/types";
import { prisma } from "@/lib/db/prisma";
import { formatStoreDate } from "@/lib/format-date";

export async function ProfilePageContent() {
  await connection();
  const sessionUser = await getCurrentUser();
  if (!sessionUser) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      createdAt: true,
    },
  });
  if (!user) {
    return null;
  }

  const displayName = formatUserFullName(user);
  const initials = userInitials({ ...user, email: user.email });
  const memberSince = formatStoreDate(user.createdAt);
  const addresses = await listUserAddresses(sessionUser.id);

  return (
    <div className="space-y-8">
      <AccountPageHeader
        title="Your account"
        description="Profile, security, and saved details for Prasiddhi Collections."
      />

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-br from-card via-card to-secondary/35 p-6 shadow-sm sm:flex sm:items-center sm:gap-6 sm:p-8">
        <div
          className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-accent/30 bg-background text-lg font-semibold tracking-wide text-accent shadow-sm"
          aria-hidden
        >
          {initials}
        </div>
        <div className="mt-4 min-w-0 sm:mt-0">
          <p className="text-sm text-muted-foreground">Signed in as</p>
          <p className="mt-0.5 truncate text-xl font-semibold tracking-tight">
            {displayName}
          </p>
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {user.email}
            {user.phone ? ` · ${user.phone}` : ""}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Member since {memberSince}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AccountSection
          title="Personal information"
          description="First name, last name, and mobile for orders and delivery."
          icon={<UserRound className="size-5" aria-hidden />}
        >
          <UpdateProfileForm
            defaultFirstName={user.firstName ?? ""}
            defaultLastName={user.lastName ?? ""}
            defaultPhone={user.phone ?? ""}
            email={user.email}
          />
        </AccountSection>

        <AccountSection
          title="Saved addresses"
          description="Medusa-style address book — used at checkout."
          icon={<MapPin className="size-5" aria-hidden />}
        >
          {addresses.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border/80 bg-muted/20 px-4 py-8 text-center">
              <p className="text-sm font-medium">No saved addresses</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Place an order and check &quot;Save to my address book&quot; at
                checkout, or pick a saved address on your next purchase.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {addresses.map((addr) => (
                <li
                  key={addr.id}
                  className="rounded-lg border border-border/70 bg-muted/15 px-4 py-3 text-sm"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">
                      {addr.label ??
                        `${addr.firstName} ${addr.lastName}`}
                    </p>
                    {addr.isDefaultShipping ? (
                      <Badge variant="secondary" className="text-[10px]">
                        Default shipping
                      </Badge>
                    ) : null}
                  </div>
                  <address className="mt-2 not-italic leading-relaxed text-muted-foreground">
                    {formatAddressMultiline(addr)
                      .slice(1)
                      .map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                  </address>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            Add or update addresses at checkout with &quot;Save to my address
            book&quot;.
          </p>
        </AccountSection>
      </div>

      <AccountSection
        title="Login & security"
        description="Password and verification for your Prasiddhi Collections account."
        icon={<ShieldCheck className="size-5" aria-hidden />}
      >
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="size-4 text-accent" aria-hidden />
              <p className="text-sm font-medium">Change password</p>
            </div>
            <p className="text-sm text-muted-foreground">
              Use a strong password you do not reuse on other sites.
            </p>
            <ChangePasswordForm />
          </div>

          <div className="space-y-4 lg:border-l lg:border-border/60 lg:pl-10">
            <p className="text-sm font-medium">Verification &amp; 2FA</p>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/70 bg-muted/20 px-4 py-3">
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
                <Badge variant="secondary">Primary sign-in</Badge>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/70 bg-muted/20 px-4 py-3">
                <div>
                  <p className="text-sm font-medium">Two-factor authentication</p>
                  <p className="text-xs text-muted-foreground">
                    Extra protection for sign-in
                  </p>
                </div>
                <Badge variant="secondary">Coming soon</Badge>
              </div>
            </div>
            <Separator className="lg:hidden" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Email verification and 2FA are not enabled for this store yet.
            </p>
          </div>
        </div>
      </AccountSection>
    </div>
  );
}