// contexts/CartContext.tsx
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { limitNote, type LimitRow } from "@/lib/order-limit";

export interface CartItem {
  id: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  /** most boxes for one delivery (missing in bags saved before limits existed) */
  limit?: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: any, quantity: number) => void;
  /** add several at once with one message (Order again) */
  addMany: (lines: { product: { id: string; name: string; image: string; sellPrice: number; orderLimit?: number }; quantity: number }[]) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  /** the limits the server gave: saved on the bag's items */
  setLimits: (rows: LimitRow[]) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
};

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("cart");
    if (stored) {
      try {
        setItems(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse cart", e);
      }
    }
  }, []);

  // Save to localStorage whenever items change
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  const addItem = (product: any, quantity: number) => {
    // Determine price: prefer sellPrice (from product API), fallback to price (from favourites)
    const price = product.sellPrice !== undefined ? product.sellPrice : product.price;
    const inBag = items.find(item => item.id === product.id);
    const limit: number | undefined = product.orderLimit ?? inBag?.limit;
    const had = inBag?.quantity ?? 0;
    if (limit && had + quantity > limit) {
      quantity = limit - had;
      if (quantity <= 0) {
        toast.error(`${product.name}: ${limitNote(limit)}. You already have ${had} in your bag.`);
        return;
      }
      toast(`${product.name}: ${limitNote(limit)}, so ${quantity} added.`);
    } else toast.success("Added to cart");
    setItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, limit, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prev, {
          id: product.id,
          name: product.name,
          image: product.image,
          price,
          quantity,
          limit,
        }];
      }
    });
  };

  const addMany = (lines: { product: { id: string; name: string; image: string; sellPrice: number; orderLimit?: number }; quantity: number }[]) => {
    const valid = lines.filter((l) => l.quantity > 0);
    if (!valid.length) return;
    // never above a product's limit (an old order can hold more than what is allowed now)
    const capped = (l: (typeof valid)[number], had: number) =>
      l.product.orderLimit ? Math.max(had, Math.min(had + l.quantity, l.product.orderLimit)) : had + l.quantity;
    const reduced = valid.filter((l) => {
      const had = items.find((x) => x.id === l.product.id)?.quantity ?? 0;
      return capped(l, had) < had + l.quantity;
    }).length;
    setItems((prev) => {
      const next = [...prev];
      for (const l of valid) {
        const { product } = l;
        const limit = product.orderLimit;
        const i = next.findIndex((x) => x.id === product.id);
        // today's price, so the order page does not see an old one
        if (i >= 0) next[i] = { ...next[i], price: product.sellPrice, limit, quantity: capped(l, next[i].quantity) };
        else next.push({ id: product.id, name: product.name, image: product.image, price: product.sellPrice, limit, quantity: capped(l, 0) });
      }
      return next;
    });
    toast.success(`${valid.length} item${valid.length > 1 ? "s" : ""} added to bag`);
    if (reduced) toast(`${reduced} item${reduced > 1 ? "s" : ""} lowered to the maximum per delivery`);
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    toast.success("Removed from cart");
  };

  const updateQuantity = (id: string, quantity: number) => {
    setItems(prev =>
      prev.map(item =>
        // more only up to the limit; less is always possible
        item.id === id && (quantity <= item.quantity || !item.limit || quantity <= item.limit) ? { ...item, quantity } : item
      )
    );
  };

  const setLimits = (rows: LimitRow[]) => {
    if (!rows.length) return;
    const byId = new Map(rows.map(r => [r.productId, r.limit]));
    setItems(prev =>
      prev.some(item => byId.has(item.id) && byId.get(item.id) !== item.limit)
        ? prev.map(item => ({ ...item, limit: byId.get(item.id) ?? item.limit }))
        : prev
    );
  };

  const clearCart = () => {
    setItems([]);
    toast.success("Order placed! Cart cleared.");
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, addMany, removeItem, updateQuantity, setLimits, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};
