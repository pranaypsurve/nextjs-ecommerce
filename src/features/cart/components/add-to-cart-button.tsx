"use client";

import { ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AddToCartButtonProps = {
  disabled?: boolean;
  onClick: () => void;
  className?: string;
};

export function AddToCartButton({
  disabled,
  onClick,
  className,
}: AddToCartButtonProps) {
  return (
    <Button
      type="button"
      size="lg"
      disabled={disabled}
      onClick={onClick}
      className={cn("transition-all duration-200", className)}
    >
      <ShoppingBag className="size-4" />
      Add to Bag
    </Button>
  );
}