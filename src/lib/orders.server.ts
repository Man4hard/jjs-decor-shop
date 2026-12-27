import type { Order } from "./orders";

/** Backup copy of each order in data/orders.jsonl on the Node.js host. Never blocks an order. */
export async function saveOrderToFile(order: Order) {
  if (!import.meta.env.PROD) return;
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const dir = path.join(process.cwd(), "data");
    await fs.mkdir(dir, { recursive: true });
    await fs.appendFile(path.join(dir, "orders.jsonl"), JSON.stringify({ ...order, at: new Date().toISOString() }) + "\n");
  } catch (err) {
    console.error("Order file save failed:", err);
  }
}
