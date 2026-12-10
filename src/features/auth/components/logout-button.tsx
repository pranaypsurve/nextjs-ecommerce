"use client";

import { LogOut } from "lucide-react";

import { useCsrfToken } from "@/components/csrf-provider";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/features/auth/actions";

import { cn } from "@/lib/utils";

type LogoutButtonProps = {
  className?: string;
};

export function LogoutButton({ className }: LogoutButtonProps) {
  const csrf = useCsrfToken();

  return (
    <form action={logoutAction} className={cn(className)}>
      <input type="hidden" name="csrf" value={csrf} />
      <Button type="submit" variant="outline" size="sm" className={className}>
        <LogOut className="size-4" />
        Sign out
      </Button>
    </form>
  );
}