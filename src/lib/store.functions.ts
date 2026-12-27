import { createServerFn } from "@tanstack/react-start";
import { countedCategories, readStore } from "./catalog.server";
import { buildOrder, orderMessage, type OrderInput } from "./orders";
import { saveOrderToFile } from "./orders.server";
import type { Category, Product, ProductQuery } from "./store-types";

export const getCategories = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ categories: Category[] }> => ({ categories: countedCategories(await readStore()) }),
);

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => ({ whatsappNumber: (await readStore()).whatsappNumber }));

export const getProducts = createServerFn({ method: "GET" })
  .inputValidator((q: ProductQuery) => ({
    category: typeof q.category === "string" ? q.category.slice(0, 100) : undefined,
    search: typeof q.search === "string" ? q.search.slice(0, 100) : undefined,
    featured: q.featured === true,
    sort: q.sort ?? "default",
    perPage: Math.min(Math.max(Number(q.perPage) || 24, 1), 100),
  }))
  .handler(async ({ data }): Promise<{ products: Product[] }> => {
    const { products } = await readStore();
    const search = data.search?.toLowerCase();
    let list = products.filter(
      (p) =>
        (!data.category || p.categories.some((c) => c.slug === data.category)) &&
        (!search || p.name.toLowerCase().includes(search)),
    );
    if (data.featured && list.some((p) => p.featured)) list = list.filter((p) => p.featured);
    if (data.sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (data.sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (data.sort === "newest") list = [...list].sort((a, b) => b.id - a.id);
    return { products: list.slice(0, data.perPage) };
  });

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => ({ slug: String(d.slug).slice(0, 200) }))
  .handler(async ({ data }): Promise<Product | null> => (await readStore()).products.find((p) => p.slug === data.slug) ?? null);

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d: OrderInput) => {
    const s = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
    const out = {
      name: s(d.name, 100), phone: s(d.phone, 30), email: s(d.email, 120),
      address: s(d.address, 300), city: s(d.city, 80), notes: s(d.notes, 500),
      items: (Array.isArray(d.items) ? d.items : []).slice(0, 50).map((i) => ({
        productId: Math.trunc(Number(i.productId)),
        quantity: Math.min(Math.max(Math.trunc(Number(i.quantity)) || 1, 1), 99),
      })).filter((i) => i.productId > 0),
    };
    if (!out.name || !out.phone || !out.address || !out.city) throw new Error("Name, phone, address and city are required.");
    if (out.items.length === 0) throw new Error("Your cart is empty.");
    return out;
  })
  .handler(async ({ data }) => {
    const number = `JJS-${Date.now().toString(36).toUpperCase()}`;
    const { products } = await readStore();
    const order = buildOrder(data, products, number);
    await saveOrderToFile(order);
    return { number: order.number, total: order.total, message: orderMessage(order) };
  });
