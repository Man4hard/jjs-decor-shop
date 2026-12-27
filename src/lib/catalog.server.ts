import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { categories, products } from "./catalog";
import { WHATSAPP_NUMBER, type Category, type Product } from "./store-types";
import type { ProductEdit } from "./admin-schema";

export type StoreData = { revision: number; products: Product[]; categories: Category[]; whatsappNumber: string };
const MAX_BYTES = 4 * 1024 * 1024;
export function dataDirectory() {
  return process.env["JJS_DATA_DIR"] || (import.meta.env.PROD ? path.join(process.cwd(), "data") : "/tmp/jjsconnect-admin-d10018ee");
}
export function initialStore(): StoreData {
  return { revision: 0, products: structuredClone(products), categories: structuredClone(categories), whatsappNumber: WHATSAPP_NUMBER };
}
export async function readStore(): Promise<StoreData> {
  const file = path.join(dataDirectory(), "store.json");
  try {
    const stat = await fs.stat(file);
    if (stat.size > MAX_BYTES) throw new Error("Catalog bohat bara hai.");
    const data: StoreData = JSON.parse(await fs.readFile(file, "utf8"));
    if (!Array.isArray(data.products) || !Array.isArray(data.categories) || data.products.length > 500 || !Number.isInteger(data.revision) || !/^[1-9]\d{7,14}$/.test(data.whatsappNumber)) throw new Error("Catalog file durust nahi hai.");
    return data;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return initialStore();
    throw err;
  }
}
export async function updateStore(revision: number, change: (store: StoreData) => void) {
  const dir = dataDirectory();
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  const lockPath = path.join(dir, "store.lock");
  let lock;
  try { lock = await fs.open(lockPath, "wx", 0o600); }
  catch { throw new Error("Ek tabdeeli save ho rahi hai. Dobara koshish karein."); }
  const temp = path.join(dir, `store-${randomUUID()}.tmp`);
  try {
    const store = await readStore();
    if (store.revision !== revision) throw new Error("Catalog badal chuka hai. Page refresh karke dobara save karein.");
    change(store);
    if (store.products.length > 500 || store.categories.length > 100) throw new Error("Had: 500 products aur 100 categories.");
    store.revision++;
    const contents = JSON.stringify(store);
    if (Buffer.byteLength(contents) > MAX_BYTES) throw new Error("Catalog bohat bara hai.");
    await fs.writeFile(temp, contents, { mode: 0o600 });
    await fs.rename(temp, path.join(dir, "store.json"));
    return { ok: true as const };
  } finally {
    await fs.rm(temp, { force: true });
    await lock.close();
    await fs.rm(lockPath, { force: true });
  }
}
export function countedCategories(store: StoreData) {
  return store.categories.map((c) => ({ ...c, count: store.products.filter((p) => p.categories.some((pc) => pc.id === c.id)).length }));
}
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
export function applyProduct(store: StoreData, input: ProductEdit) {
  const category = store.categories.find((c) => c.id === input.categoryId);
  if (!category) throw new Error("Category nahi mili.");
  if (store.products.some((p) => p.slug === input.slug && p.id !== input.id)) throw new Error("Yeh product link pehle se istemal ho raha hai.");
  const index = input.id === undefined ? -1 : store.products.findIndex((p) => p.id === input.id);
  if (input.id !== undefined && index < 0) throw new Error("Product nahi mila.");
  const description = `<p>${escape(input.description).replace(/\n/g, "<br />")}</p>`;
  const product: Product = {
    id: input.id ?? Date.now(), name: input.name, slug: input.slug,
    price: input.price, regularPrice: input.regularPrice, onSale: input.price < input.regularPrice,
    featured: input.featured, inStock: input.inStock,
    images: [{ src: input.image, alt: input.name }],
    categories: [{ id: category.id, name: category.name, slug: category.slug }],
    shortDescription: description, description,
  };
  if (index >= 0) store.products[index] = product;
  else store.products.push(product);
}