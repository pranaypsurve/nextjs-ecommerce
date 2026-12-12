"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { Loader2, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCsrfToken } from "@/components/csrf-provider";
import type { UserAddressRecord } from "@/features/account/repositories/addresses";
import {
  placeOrderAction,
  type CheckoutActionState,
} from "@/features/checkout/actions";

type CheckoutFormProps = {
  defaultEmail: string;
  isLoggedIn: boolean;
  savedAddresses: UserAddressRecord[];
};

export function CheckoutForm({
  defaultEmail,
  isLoggedIn,
  savedAddresses,
}: CheckoutFormProps) {
  const csrf = useCsrfToken();
  const defaultSavedId = useMemo(() => {
    const def = savedAddresses.find((a) => a.isDefaultShipping);
    return def?.id ?? savedAddresses[0]?.id ?? "new";
  }, [savedAddresses]);

  const [savedAddressId, setSavedAddressId] = useState(
    savedAddresses.length > 0 ? defaultSavedId : "new",
  );
  const useNewAddress = !isLoggedIn || savedAddressId === "new";

  const [state, formAction, isPending] = useActionState<
    CheckoutActionState,
    FormData
  >(placeOrderAction, {});

  const selectedSaved = savedAddresses.find((a) => a.id === savedAddressId);

  return (
    <form
      action={formAction}
      className="space-y-8 rounded-xl border border-border/70 bg-card p-5 shadow-sm sm:p-6"
    >
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="savedAddressId" value={savedAddressId} />
      {state.error ? (
        <p className="text-sm text-sale" role="alert">
          {state.error}
        </p>
      ) : null}

      {!isLoggedIn ? (
        <p className="rounded-lg border border-border/70 bg-muted/25 px-4 py-3 text-sm text-muted-foreground">
          Checking out as a guest. Your delivery address is saved on the order
          only.{" "}
          <a href="/login?callbackUrl=/checkout" className="font-medium text-accent underline-offset-2 hover:underline">
            Sign in
          </a>{" "}
          to use saved addresses and view orders in your account.
        </p>
      ) : null}

      <div>
        <h2 className="mb-4 flex items-center gap-2.5 text-lg font-semibold">
          <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
            1
          </span>
          Contact
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={defaultEmail}
              required
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              required={useNewAddress}
              disabled={!useNewAddress}
              defaultValue={selectedSaved?.phone ?? ""}
            />
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-4 flex items-center gap-2.5 text-lg font-semibold">
          <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
            2
          </span>
          Delivery address
        </h2>

        {isLoggedIn && savedAddresses.length > 0 ? (
          <fieldset className="mb-4 space-y-2">
            <legend className="sr-only">Choose a saved address</legend>
            {savedAddresses.map((addr) => (
              <label
                key={addr.id}
                className="flex cursor-pointer gap-3 rounded-lg border border-border/70 p-3 has-[:checked]:border-accent/50 has-[:checked]:bg-accent/5"
              >
                <input
                  type="radio"
                  name="addressChoice"
                  className="mt-1"
                  checked={savedAddressId === addr.id}
                  onChange={() => setSavedAddressId(addr.id)}
                />
                <span className="text-sm">
                  <span className="font-medium">
                    {addr.label ??
                      `${addr.firstName} ${addr.lastName}`}
                    {addr.isDefaultShipping ? (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        Default
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block text-muted-foreground">
                    {addr.addressLine1}, {addr.city}, {addr.postalCode}
                  </span>
                </span>
              </label>
            ))}
            <label className="flex cursor-pointer gap-3 rounded-lg border border-border/70 p-3 has-[:checked]:border-accent/50 has-[:checked]:bg-accent/5">
              <input
                type="radio"
                name="addressChoice"
                className="mt-1"
                checked={savedAddressId === "new"}
                onChange={() => setSavedAddressId("new")}
              />
              <span className="text-sm font-medium">Use a new address</span>
            </label>
          </fieldset>
        ) : null}

        {useNewAddress ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First name</Label>
                <Input id="firstName" name="firstName" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last name</Label>
                <Input id="lastName" name="lastName" required />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="addressLine1">Address</Label>
                <Input id="addressLine1" name="addressLine1" required />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="addressLine2">
                  Apartment, suite, etc. (optional)
                </Label>
                <Input id="addressLine2" name="addressLine2" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" name="city" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State / Region</Label>
                <Input id="state" name="state" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal code</Label>
                <Input id="postalCode" name="postalCode" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  name="country"
                  defaultValue="India"
                  required
                />
              </div>
            </div>
            {isLoggedIn ? (
              <div className="mt-4 space-y-3 rounded-lg border border-dashed border-border/80 bg-muted/20 p-4">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="saveAddress" className="size-4 rounded" />
                  Save to my address book for next time
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="setDefaultShipping"
                    className="size-4 rounded"
                  />
                  Set as default shipping address
                </label>
                <div className="space-y-1.5">
                  <Label htmlFor="addressLabel" className="text-xs text-muted-foreground">
                    Label (optional)
                  </Label>
                  <Input
                    id="addressLabel"
                    name="addressLabel"
                    placeholder="Home, office…"
                    className="h-9"
                  />
                </div>
              </div>
            ) : null}
          </>
        ) : selectedSaved ? (
          <p className="text-sm text-muted-foreground">
            Shipping to the saved address above. Phone and lines are taken from
            your address book.
          </p>
        ) : null}
      </div>

      <div>
        <h2 className="mb-4 flex items-center gap-2.5 text-lg font-semibold">
          <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
            3
          </span>
          Payment
        </h2>
        <fieldset className="space-y-3">
          <legend className="sr-only">Payment method</legend>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/70 p-4 has-checked:border-primary has-checked:bg-secondary/30">
            <input
              type="radio"
              name="paymentMethod"
              value="ONLINE_DEMO"
              defaultChecked
              className="mt-1 size-4"
            />
            <span>
              <span className="block text-sm font-medium">Pay online (demo)</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Marked as paid at checkout — connect Razorpay or UPI when you go live.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/70 p-4 has-checked:border-primary has-checked:bg-secondary/30">
            <input type="radio" name="paymentMethod" value="COD" className="mt-1 size-4" />
            <span>
              <span className="block text-sm font-medium">Cash on delivery (COD)</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Order stays pending until you confirm payment on delivery.
              </span>
            </span>
          </label>
        </fieldset>
      </div>

      <div className="space-y-3">
        <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Placing order…
            </>
          ) : (
            <>
              <Lock className="size-4" aria-hidden />
              Place order
            </>
          )}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          By placing your order you agree to our{" "}
          <Link href="/policies/terms-of-use" className="underline underline-offset-2">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/policies/privacy-policy" className="underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}