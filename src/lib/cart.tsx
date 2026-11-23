import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Product } from "./store-types";

export type CartItem = { productId: number; slug: string; name: string; price: number; image: string; quantity: number };
type Cart = {
  items: CartItem[]; count: number; total: number;
  add: (p: Product, qty?: number) => void; setQty: (id: number, qty: number) => void;
  remove: (id: number) => void; clear: () => void;
};
const Ctx = createContext<Cart | null>(null);
const KEY = "jjs-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* ignore */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(items)); }, [items, ready]);

  const value: Cart = {
    items,
    count: items.reduce((s, i) => s + i.quantity, 0),
    total: items.reduce((s, i) => s + i.quantity * i.price, 0),
    add: (p, qty = 1) => setItems((cur) => {
      const ex = cur.find((i) => i.productId === p.id);
      if (ex) return cur.map((i) => (i.productId === p.id ? { ...i, quantity: i.quantity + qty } : i));
      return [...cur, { productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0]?.src ?? "", quantity: qty }];
    }),
    setQty: (id, qty) => setItems((cur) => cur.map((i) => (i.productId === id ? { ...i, quantity: Math.max(1, qty) } : i))),
    remove: (id) => setItems((cur) => cur.filter((i) => i.productId !== id)),
    clear: () => setItems([]),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
