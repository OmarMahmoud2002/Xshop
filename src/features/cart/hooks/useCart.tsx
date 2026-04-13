import { createContext, useContext, useMemo, useState, type PropsWithChildren } from "react";
import { clearCartStorage, readCartStorage, writeCartStorage } from "../storage/cartStorage";
import type { AddToCartPayload, CartItem } from "../types";

type CartContextValue = {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  addItem: (payload: AddToCartPayload) => void;
  increase: (id: string, size?: string, color?: string, variantId?: string) => void;
  decrease: (id: string, size?: string, color?: string, variantId?: string) => void;
  removeItem: (id: string, size?: string, color?: string, variantId?: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function itemMatch(item: CartItem, id: string, size?: string, color?: string, variantId?: string) {
  if (variantId || item.variantId) {
    return item.id === id && item.variantId === variantId;
  }

  return item.id === id && item.size === size && item.color === color;
}

export function CartProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<CartItem[]>(() => readCartStorage());

  function setAndPersist(next: CartItem[]) {
    setItems(next);
    writeCartStorage(next);
  }

  function addItem(payload: AddToCartPayload) {
    const requestedQuantity = Math.max(1, Math.floor(payload.quantity ?? 1));
    const existing = items.find((item) => itemMatch(item, payload.id, payload.size, payload.color, payload.variantId));
    if (existing) {
      const next = items.map((item) =>
        itemMatch(item, payload.id, payload.size, payload.color, payload.variantId) ? { ...item, quantity: item.quantity + requestedQuantity } : item,
      );
      setAndPersist(next);
      return;
    }

    const next = [...items, { ...payload, quantity: requestedQuantity }];
    setAndPersist(next);
  }

  function increase(id: string, size?: string, color?: string, variantId?: string) {
    const next = items.map((item) => (itemMatch(item, id, size, color, variantId) ? { ...item, quantity: item.quantity + 1 } : item));
    setAndPersist(next);
  }

  function decrease(id: string, size?: string, color?: string, variantId?: string) {
    const next = items
      .map((item) => (itemMatch(item, id, size, color, variantId) ? { ...item, quantity: item.quantity - 1 } : item))
      .filter((item) => item.quantity > 0);
    setAndPersist(next);
  }

  function removeItem(id: string, size?: string, color?: string, variantId?: string) {
    const next = items.filter((item) => !itemMatch(item, id, size, color, variantId));
    setAndPersist(next);
  }

  function clear() {
    setItems([]);
    clearCartStorage();
  }

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return {
      items,
      totalItems,
      subtotal,
      addItem,
      increase,
      decrease,
      removeItem,
      clear,
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
