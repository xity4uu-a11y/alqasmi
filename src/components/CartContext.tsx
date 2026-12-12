"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { trackMetaEvent } from "./MetaPixel";

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  image: string;
  pricePkr: number;
  size: string;
  color: string;
  qty: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  promoCode: string;
  itemCount: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  removeItem: (productId: number, size: string, color: string) => void;
  updateQty: (productId: number, size: string, color: string, qty: number) => void;
  clearCart: () => void;
  setPromoCode: (code: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "alqasmi_cart_v1";
const PROMO_KEY = "alqasmi_promo_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [promoCode, setPromoCodeState] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved));
      const savedPromo = localStorage.getItem(PROMO_KEY);
      if (savedPromo) setPromoCodeState(savedPromo);
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  const setPromoCode = (code: string) => {
    setPromoCodeState(code);
    try {
      if (code) localStorage.setItem(PROMO_KEY, code);
      else localStorage.removeItem(PROMO_KEY);
    } catch {
      // ignore
    }
  };

  const addItem = (incoming: Omit<CartItem, "qty">, qty = 1) => {
    trackMetaEvent("AddToCart", {
      content_name: incoming.name,
      content_type: "product",
      value: incoming.pricePkr * qty,
      currency: "PKR",
    });
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === incoming.productId &&
          i.size === incoming.size &&
          i.color === incoming.color
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: Math.min(10, next[idx].qty + qty) };
        return next;
      }
      return [...prev, { ...incoming, qty }];
    });
    setIsOpen(true);
  };

  const removeItem = (productId: number, size: string, color: string) => {
    setItems((prev) =>
      prev.filter(
        (i) => !(i.productId === productId && i.size === size && i.color === color)
      )
    );
  };

  const updateQty = (productId: number, size: string, color: string, qty: number) => {
    if (qty <= 0) {
      removeItem(productId, size, color);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.size === size && i.color === color
          ? { ...i, qty: Math.min(10, qty) }
          : i
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    setPromoCode("");
  };

  const itemCount = useMemo(
    () => items.reduce((acc, item) => acc + item.qty, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.pricePkr * item.qty, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      promoCode,
      itemCount,
      subtotal,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      removeItem,
      updateQty,
      clearCart,
      setPromoCode,
    }),
    [items, isOpen, promoCode, itemCount, subtotal]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
