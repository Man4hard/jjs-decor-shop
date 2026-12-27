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
    if (!p) throw new Error("A product in your cart is no longer available. Please review your cart.");
    if (!p.inStock) throw new Error(`"${p.name}" is out of stock.`);
    return { productId: p.id, name: p.name, price: p.price, quantity: i.quantity };
  });
  const { items: _items, ...customer } = input;
  return { ...customer, number, lines, total: lines.reduce((s, l) => s + l.price * l.quantity, 0) };
}

export function orderMessage(o: Order) {
  return [
    `New order #${o.number}`,
    ...o.lines.map((l) => `• ${l.name} x ${l.quantity} = ${formatRs(l.price * l.quantity)}`),
    `Total: ${formatRs(o.total)} (Cash on Delivery)`,
    "",
    `Name: ${o.name}`,
    `Phone: ${o.phone}`,
    ...(o.email ? [`Email: ${o.email}`] : []),
    `Address: ${o.address}, ${o.city}`,
    ...(o.notes ? [`Instructions: ${o.notes}`] : []),
  ].join("\n");
}
