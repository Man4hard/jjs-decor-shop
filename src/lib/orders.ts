import { formatRs, type Product } from "./store-types";

export type OrderInput = {
  name: string; phone: string; email: string; address: string; city: string; notes: string;
  items: { productId: number; quantity: number }[];
};
export type OrderLine = { productId: number; name: string; price: number; quantity: number };
export type Order = Omit<OrderInput, "items"> & { number: string; total: number; lines: OrderLine[] };

/** Prices come from the catalog by product id, never from the browser. */
export function buildOrder(input: OrderInput, catalog: Product[], number: string): Order {
  const lines = input.items.map((i): OrderLine => {
    const p = catalog.find((x) => x.id === i.productId);
    if (!p) throw new Error("Cart mein ek product ab dastiyab nahi hai. Cart dobara dekhein.");
    if (!p.inStock) throw new Error(`"${p.name}" ka stock khatam ho gaya hai.`);
    return { productId: p.id, name: p.name, price: p.price, quantity: i.quantity };
  });
  const { items: _items, ...customer } = input;
  return { ...customer, number, lines, total: lines.reduce((s, l) => s + l.price * l.quantity, 0) };
}

export function orderMessage(o: Order) {
  return [
    `Naya order #${o.number}`,
    ...o.lines.map((l) => `• ${l.name} x ${l.quantity} = ${formatRs(l.price * l.quantity)}`),
    `Kul: ${formatRs(o.total)} (Cash on Delivery)`,
    "",
    `Naam: ${o.name}`,
    `Phone: ${o.phone}`,
    ...(o.email ? [`Email: ${o.email}`] : []),
    `Address: ${o.address}, ${o.city}`,
    ...(o.notes ? [`Hidayat: ${o.notes}`] : []),
  ].join("\n");
}
