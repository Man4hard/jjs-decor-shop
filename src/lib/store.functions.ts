import { createServerFn } from "@tanstack/react-start";
import type { Category, Product, ProductQuery } from "./store-types";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/woocommerce";

function creds() {
  const lovable = process.env["LOVABLE_API_KEY"];
  const woo = process.env["WOOCOMMERCE_API_KEY"];
  return lovable && woo ? { lovable, woo } : null;
}

async function woo<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const c = creds();
  if (!c) throw new Error("Store not connected");
  const res = await fetch(`${GATEWAY_URL}${path}`, {
    method: init?.method ?? "GET",
    headers: {
      Authorization: `Bearer ${c.lovable}`,
      "X-Connection-Api-Key": c.woo,
      "Content-Type": "application/json",
    },
    body: init?.body ? JSON.stringify(init.body) : null,
  });
  if (!res.ok) {
    const t = await res.text();
    console.error(`WooCommerce request failed [${res.status}]: ${t}`);
    throw new Error(`Store request failed [${res.status}]: ${t.slice(0, 300)}`);
  }
  return (await res.json()) as T;
}

type WooProduct = {
  id: number; name: string; slug: string; price: string; regular_price: string; on_sale: boolean;
  images: { src: string; alt: string }[]; categories: { id: number; name: string; slug: string }[];
  short_description: string; description: string; stock_status: string;
};
const num = (s: string) => Number(s) || 0;
function mapProduct(p: WooProduct): Product {
  return {
    id: p.id, name: p.name, slug: p.slug, price: num(p.price),
    regularPrice: num(p.regular_price) || num(p.price), onSale: p.on_sale,
    images: p.images.map((i) => ({ src: i.src, alt: i.alt || p.name })),
    categories: p.categories, shortDescription: p.short_description,
    description: p.description, inStock: p.stock_status !== "outofstock",
  };
}

async function categoryId(slug: string) {
  const cats = await woo<{ id: number }[]>(`/products/categories?slug=${encodeURIComponent(slug)}`);
  return cats[0]?.id;
}

export const getCategories = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ connected: boolean; categories: Category[] }> => {
    if (!creds()) {
      const { demoCategories } = await import("./demo-store");
      return { connected: false, categories: demoCategories };
    }
    const cats = await woo<{ id: number; name: string; slug: string; count: number; image: { src: string } | null; menu_order: number }[]>(
      "/products/categories?per_page=50&hide_empty=true&orderby=include",
    );
    return {
      connected: true,
      categories: cats
        .filter((c) => c.slug !== "uncategorized")
        .sort((a, b) => a.menu_order - b.menu_order)
        .map((c) => ({ id: c.id, name: c.name, slug: c.slug, count: c.count, image: c.image?.src ?? null })),
    };
  },
);

export const getProducts = createServerFn({ method: "GET" })
  .inputValidator((q: ProductQuery) => ({
    category: typeof q.category === "string" ? q.category.slice(0, 100) : undefined,
    search: typeof q.search === "string" ? q.search.slice(0, 100) : undefined,
    featured: q.featured === true,
    sort: q.sort ?? "default",
    perPage: Math.min(Math.max(Number(q.perPage) || 24, 1), 100),
  }))
  .handler(async ({ data }): Promise<{ connected: boolean; products: Product[] }> => {
    if (!creds()) {
      const { demoProducts } = await import("./demo-store");
      let list = demoProducts.filter(
        (p) =>
          (!data.category || p.categories.some((c) => c.slug === data.category)) &&
          (!data.search || p.name.toLowerCase().includes(data.search.toLowerCase())),
      );
      if (data.sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
      if (data.sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
      return { connected: false, products: list.slice(0, data.perPage) };
    }
    const p = new URLSearchParams({ per_page: String(data.perPage), status: "publish" });
    // Default order follows the drag-and-drop "Sorting" screen in WooCommerce.
    const sorts = {
      default: ["menu_order", "asc"], "price-asc": ["price", "asc"],
      "price-desc": ["price", "desc"], newest: ["date", "desc"],
    } as const;
    const [orderby, order] = sorts[data.sort];
    p.set("orderby", orderby); p.set("order", order);
    if (data.featured) p.set("featured", "true");
    if (data.search) p.set("search", data.search);
    if (data.category) {
      const id = await categoryId(data.category);
      if (!id) return { connected: true, products: [] };
      p.set("category", String(id));
    }
    let items = await woo<WooProduct[]>(`/products?${p}`);
    if (data.featured && items.length === 0) {
      p.delete("featured");
      items = await woo<WooProduct[]>(`/products?${p}`);
    }
    return { connected: true, products: items.map(mapProduct) };
  });

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => ({ slug: String(d.slug).slice(0, 200) }))
  .handler(async ({ data }): Promise<Product | null> => {
    if (!creds()) {
      const { demoProducts } = await import("./demo-store");
      return demoProducts.find((p) => p.slug === data.slug) ?? null;
    }
    const items = await woo<WooProduct[]>(`/products?slug=${encodeURIComponent(data.slug)}`);
    return items[0] ? mapProduct(items[0]) : null;
  });

export type OrderInput = {
  name: string; phone: string; email: string; address: string; city: string; notes: string;
  items: { productId: number; quantity: number }[];
};

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d: OrderInput) => {
    const s = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
    const out = {
      name: s(d.name, 100), phone: s(d.phone, 30), email: s(d.email, 120),
      address: s(d.address, 300), city: s(d.city, 80), notes: s(d.notes, 500),
      items: (Array.isArray(d.items) ? d.items : []).slice(0, 50).map((i) => ({
        productId: Math.trunc(Number(i.productId)),
        quantity: Math.min(Math.max(Math.trunc(Number(i.quantity)), 1), 99),
      })).filter((i) => i.productId > 0),
    };
    if (!out.name || !out.phone || !out.address || !out.city) throw new Error("Naam, phone, address aur shehar zaroori hain.");
    if (out.items.length === 0) throw new Error("Cart khali hai.");
    return out;
  })
  .handler(async ({ data }) => {
    if (!creds()) throw new Error("Store abhi juda nahi hai, is liye order nahi lag sakta.");
    const [first, ...rest] = data.name.split(" ");
    const addr = {
      first_name: first ?? data.name, last_name: rest.join(" "), address_1: data.address,
      city: data.city, country: "PK", phone: data.phone, ...(data.email ? { email: data.email } : {}),
    };
    // Prices are set by WooCommerce from product_id, never from the browser.
    const order = await woo<{ id: number; number: string; total: string }>("/orders", {
      method: "POST",
      body: {
        payment_method: "cod", payment_method_title: "Cash on Delivery", set_paid: false,
        status: "processing", billing: addr, shipping: addr, customer_note: data.notes,
        line_items: data.items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
      },
    });
    return { id: order.id, number: order.number, total: num(order.total) };
  });
