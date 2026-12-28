"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { limitNote } from "@/lib/order-limit";
import { releaseQuantityKeyboard } from "@/lib/quantity-keyboard";

interface Product {
  id: string;
  name: string;
  image: string;
  sellPrice: number;
  /** most boxes for one delivery */
  orderLimit?: number;
}

interface AddToCartButtonProps {
  product: Product;
  sticky?: boolean;
  /** focus + select the quantity box and open the number keypad (used when coming from an "Add to Cart" button) */
  autoFocusQuantity?: boolean;
}

export default function AddToCartButton({ product, sticky = false, autoFocusQuantity = false }: AddToCartButtonProps) {
  // kept as text so the customer can clear the box and type a new number
  const [qtyText, setQtyText] = useState("1");
  const inputRef = useRef<HTMLInputElement>(null);
  const { addItem } = useCart();

  const limit = product.orderLimit ?? Infinity;
  const quantity = Math.min(limit, Math.max(1, Math.floor(Number(qtyText)) || 1));

  useEffect(() => {
    if (!autoFocusQuantity) return;
    const el = inputRef.current;
    if (!el || el.offsetParent === null) return; // this copy is hidden (desktop vs mobile layout)
    el.focus({ preventScroll: false });
    el.select();
    releaseQuantityKeyboard();
  }, [autoFocusQuantity]);

  const handleChange = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 5);
    // more than the limit becomes the limit (the note next to the box says why)
    setQtyText(Number(digits) > limit ? String(limit) : digits);
  };

  const increment = () => setQtyText(String(Math.min(quantity + 1, limit)));
  const decrement = () => setQtyText(String(Math.max(quantity - 1, 1)));

  const handleAdd = () => {
    addItem(product, quantity);
    setQtyText("1");
    inputRef.current?.blur();
  };

  const quantityInput = (
    <div className="flex items-center">
      <button
        type="button"
        onClick={decrement}
        disabled={quantity <= 1}
        className="px-2 py-2 text-gray-600 hover:text-[#0F9D8F] disabled:opacity-50"
      >
        <Minus size={20} />
      </button>
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        enterKeyHint="done"
        aria-label="Quantity"
        value={qtyText}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={() => { if (!qtyText || Number(qtyText) < 1) setQtyText("1"); }}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAdd(); } }}
        className="w-14 text-center border-0 bg-transparent text-black font-medium text-lg outline-none focus:bg-[#0F9D8F]/10 rounded"
      />
      <button
        type="button"
        onClick={increment}
        disabled={quantity >= limit}
        className="px-2 py-2 text-gray-600 hover:text-[#0F9D8F] disabled:opacity-50"
      >
        <Plus size={20} />
      </button>
    </div>
  );

  const note = product.orderLimit ? <p className="mb-2 text-sm text-gray-500">{limitNote(product.orderLimit)}</p> : null;

  if (sticky) {
    return (
      <>
      {note}
      <div className="flex items-center gap-3 w-full">
        <div className="flex items-center border border-gray-300 rounded-lg bg-white">
          {quantityInput}
        </div>
        <button
          onClick={handleAdd}
          className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white py-3 px-6 rounded-lg hover:opacity-90 font-medium"
        >
          <ShoppingCart size={20} />
          Add to Cart
        </button>
      </div>
      </>
    );
  }

  return (
    <>
    {note}
    <div className="flex items-center gap-4">
      <div className="flex items-center border border-gray-300 rounded-lg">
        {quantityInput}
      </div>
      <button
        onClick={handleAdd}
        className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white py-2 px-6 rounded-lg hover:opacity-90"
      >
        <ShoppingCart size={20} />
        Add to Cart
      </button>
    </div>
    </>
  );
}
