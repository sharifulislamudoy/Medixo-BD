// contexts/CartContext.tsx
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";

export interface CartItem {
  id: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: any, quantity: number) => void;
  /** add several at once with one message (Buy again / Order again) */
  addMany: (lines: { product: { id: string; name: string; image: string; sellPrice: number }; quantity: number }[]) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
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
    setItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prev, {
          id: product.id,
          name: product.name,
          image: product.image,
          price,
          quantity,
        }];
      }
    });
    toast.success("Added to cart");
  };

  const addMany = (lines: { product: { id: string; name: string; image: string; sellPrice: number }; quantity: number }[]) => {
    const valid = lines.filter((l) => l.quantity > 0);
    if (!valid.length) return;
    setItems((prev) => {
      const next = [...prev];
      for (const { product, quantity } of valid) {
        const i = next.findIndex((x) => x.id === product.id);
        // today's price, so the order page does not see an old one
        if (i >= 0) next[i] = { ...next[i], price: product.sellPrice, quantity: next[i].quantity + quantity };
        else next.push({ id: product.id, name: product.name, image: product.image, price: product.sellPrice, quantity });
      }
      return next;
    });
    toast.success(`${valid.length} item${valid.length > 1 ? "s" : ""} added to bag`);
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    toast.success("Removed from cart");
  };

  const updateQuantity = (id: string, quantity: number) => {
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    toast.success("Order placed! Cart cleared.");
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, addMany, removeItem, updateQuantity, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};
