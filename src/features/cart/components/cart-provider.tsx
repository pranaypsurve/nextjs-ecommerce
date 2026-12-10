"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { useCsrfToken } from "@/components/csrf-provider";
import {
  addToCartAction,
  fetchCartAction,
  removeFromCartAction,
  updateCartQuantityAction,
} from "@/features/cart/actions";
import type { CartLineItem } from "@/features/cart/types";

type AddItemOptions = {
  openDrawer?: boolean;
};

type CartContextValue = {
  items: CartLineItem[];
  itemCount: number;
  subtotalCents: number;
  isLoading: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (
    item: Omit<CartLineItem, "id">,
    options?: AddItemOptions,
  ) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const csrf = useCsrfToken();
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [, startTransition] = useTransition();

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const refresh = useCallback(async () => {
    const next = await fetchCartAction();
    setItems(next);
  }, []);

  useEffect(() => {
    let active = true;
    fetchCartAction().then((next) => {
      if (active) {
        setItems(next);
        setIsLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const addItem = useCallback(
    async (item: Omit<CartLineItem, "id">, options?: AddItemOptions) => {
      const formData = new FormData();
      formData.set("csrf", csrf);
      formData.set("variantId", item.variantId);
      formData.set("quantity", String(item.quantity));
      const result = await addToCartAction(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      await refresh();
      if (options?.openDrawer !== false) {
        setIsDrawerOpen(true);
      }
    },
    [csrf, refresh],
  );

  const updateQuantity = useCallback(
    async (id: string, quantity: number) => {
      const formData = new FormData();
      formData.set("csrf", csrf);
      formData.set("lineItemId", id);
      formData.set("quantity", String(quantity));
      startTransition(async () => {
        const result = await updateCartQuantityAction(formData);
        if (result.error) {
          toast.error(result.error);
          return;
        }
        await refresh();
      });
    },
    [csrf, refresh],
  );

  const removeItem = useCallback(
    async (id: string) => {
      const formData = new FormData();
      formData.set("csrf", csrf);
      formData.set("lineItemId", id);
      startTransition(async () => {
        const result = await removeFromCartAction(formData);
        if (result.error) {
          toast.error(result.error);
          return;
        }
        await refresh();
      });
    },
    [csrf, refresh],
  );

  const itemCount = useMemo(
    () => items.reduce((sum, line) => sum + line.quantity, 0),
    [items],
  );

  const subtotalCents = useMemo(
    () => items.reduce((sum, line) => sum + line.priceCents * line.quantity, 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotalCents,
      isLoading,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      refresh,
    }),
    [
      items,
      itemCount,
      subtotalCents,
      isLoading,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      refresh,
    ],
  );

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}