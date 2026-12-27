import { describe, expect, it } from "vitest";
import { products } from "@/lib/catalog";
import { buildOrder } from "@/lib/orders";

const customer = { name: "Ali", phone: "0300", email: "", address: "Street 1", city: "Lahore", notes: "" };

describe("order total", () => {
  it("uses catalog prices by product id, ignoring anything the browser sends", () => {
    const items = [{ productId: 101, quantity: 2, price: 1 }, { productId: 102, quantity: 1, price: 1 }];
    const order = buildOrder({ ...customer, items }, products, "T1");
    expect(order.total).toBe(10900 * 2 + 3800);
  });

  it("rejects a product that is not in the catalog", () => {
    expect(() => buildOrder({ ...customer, items: [{ productId: 999, quantity: 1 }] }, products, "T2")).toThrow();
  });
});
