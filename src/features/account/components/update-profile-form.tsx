"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCsrfToken } from "@/components/csrf-provider";
import {
  updateProfileAction,
  type AccountActionState,
} from "@/features/account/actions";

type UpdateProfileFormProps = {
  defaultFirstName: string;
  defaultLastName: string;
  defaultPhone: string;
  email: string;
};

export function UpdateProfileForm({
  defaultFirstName,
  defaultLastName,
  defaultPhone,
  email,
}: UpdateProfileFormProps) {
  const csrf = useCsrfToken();
  const [state, formAction, isPending] = useActionState<
    AccountActionState,
    FormData
  >(updateProfileAction, {});

  return (
    <form action={formAction} className="mx-auto max-w-md space-y-4 lg:mx-0">
      <input type="hidden" name="csrf" value={csrf} />
      {state.error ? (
        <p className="text-sm text-sale" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="text-sm text-success" role="status">
          {state.success}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName">First name</Label>
          <Input
            id="firstName"
            name="firstName"
            autoComplete="given-name"
            defaultValue={defaultFirstName}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Last name</Label>
          <Input
            id="lastName"
            name="lastName"
            autoComplete="family-name"
            defaultValue={defaultLastName}
            required
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Mobile number</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="e.g. 9876543210"
          defaultValue={defaultPhone}
        />
        <p className="text-xs text-muted-foreground">
          Used for delivery updates and order SMS when enabled.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" value={email} readOnly disabled />
        <p className="text-xs text-muted-foreground">
          Email is tied to sign-in and cannot be changed here yet.
        </p>
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : null}
        Save changes
      </Button>
    </form>
  );
}